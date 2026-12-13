"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RefreshCw,
} from "lucide-react";
import styles from "./admin.module.css";

type ComplaintStatus = "pending" | "in progress" | "complete";

type ComplaintRecord = {
  "comp-code": string;
  catagory: string;
  description: string;
  status: ComplaintStatus;
  created_at: string;
};

type PaginationMeta = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

const STATUS_OPTIONS: { value: ComplaintStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "in progress", label: "In Progress" },
  { value: "complete", label: "Complete" },
];

function badgeClass(status: ComplaintStatus): string {
  if (status === "complete") return styles.badgeComplete;
  if (status === "in progress") return styles.badgeProgress;
  return styles.badgePending;
}

export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<"all" | ComplaintStatus>(
    "all"
  );
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 1,
    hasNext: false,
    hasPrev: false,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingCode, setSavingCode] = useState<string | null>(null);

  const loadComplaints = useCallback(
    async (targetPage: number, filter: "all" | ComplaintStatus) => {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({ page: String(targetPage) });
        if (filter !== "all") params.set("status", filter);

        const res = await fetch(`/api/admin/complaint?${params.toString()}`);
        const payload = await res.json().catch(() => null);

        if (!res.ok) {
          throw new Error(
            payload?.error || `Failed to load complaints (${res.status})`
          );
        }

        setComplaints(payload.complaints ?? []);
        if (payload.pagination) {
          setPagination(payload.pagination);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load complaints."
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    loadComplaints(page, statusFilter);
  }, [page, statusFilter, loadComplaints]);

  const handleStatusChange = async (
    compCode: string,
    nextStatus: ComplaintStatus
  ) => {
    const previous = complaints;
    setError(null);
    setSavingCode(compCode);

    setComplaints((curr) =>
      curr.map((item) =>
        item["comp-code"] === compCode ? { ...item, status: nextStatus } : item
      )
    );

    try {
      const res = await fetch(
        `/api/admin/complaint/${encodeURIComponent(compCode)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatus }),
        }
      );

      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          payload?.error || `Status update failed (${res.status})`
        );
      }

      if (statusFilter !== "all" && nextStatus !== statusFilter) {
        setComplaints((curr) =>
          curr.filter((item) => item["comp-code"] !== compCode)
        );
      }
    } catch (err) {
      setComplaints(previous);
      setError(
        err instanceof Error ? err.message : "Could not update status."
      );
    } finally {
      setSavingCode(null);
    }
  };

  const handleFilterClick = (next: "all" | ComplaintStatus) => {
    setPage(1);
    setStatusFilter(next);
  };

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div>
            <span className={styles.eyebrow}>Admin Console</span>
            <h1 className={styles.title}>Campus Complaints</h1>
            <p className={styles.subtitle}>
              Showing up to 10 complaints per page ({pagination.total} total).
            </p>
          </div>

          <button
            type="button"
            onClick={() => loadComplaints(page, statusFilter)}
            disabled={loading}
            className={styles.refreshBtn}
          >
            <RefreshCw
              size={15}
              className={loading ? styles.spin : ""}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>
        </header>

        <div className={styles.filters} role="tablist" aria-label="Filter status">
          {(
            [
              { value: "all", label: "All" },
              { value: "pending", label: "Pending" },
              { value: "in progress", label: "In Progress" },
              { value: "complete", label: "Complete" },
            ] as const
          ).map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleFilterClick(tab.value)}
                className={`${styles.filterTab} ${
                  active ? styles.filterTabActive : ""
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {error && (
          <div className={styles.errorBox} role="alert">
            <AlertCircle size={17} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <section className={styles.panel}>
          {loading ? (
            <div className={styles.stateBox} role="status" aria-live="polite">
              <Loader2 size={24} className={styles.spin} aria-hidden="true" />
              <span>Loading complaints…</span>
            </div>
          ) : complaints.length === 0 ? (
            <div className={styles.stateBox}>
              <span>No complaints found for this view.</span>
            </div>
          ) : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>UUID</th>
                    <th>Category</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Update</th>
                  </tr>
                </thead>
                <tbody>
                  {complaints.map((item) => {
                    const code = item["comp-code"];
                    const isSaving = savingCode === code;

                    return (
                      <tr key={code}>
                        <td className={styles.codeCell}>{code}</td>
                        <td className={styles.categoryCell}>{item.catagory}</td>
                        <td className={styles.descCell}>{item.description}</td>
                        <td>
                          <span
                            className={`${styles.badge} ${badgeClass(
                              item.status
                            )}`}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td>{item.created_at.split('T')[0]}</td>
                        <td>
                          <div className={styles.actionCell}>
                            <select
                              aria-label={`Change status for ${code}`}
                              value={item.status}
                              disabled={isSaving}
                              onChange={(e) =>
                                handleStatusChange(
                                  code,
                                  e.target.value as ComplaintStatus
                                )
                              }
                              className={styles.select}
                            >
                              {STATUS_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                            {isSaving && (
                              <Loader2
                                size={15}
                                className={styles.spin}
                                aria-hidden="true"
                              />
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <footer className={styles.pagination}>
            <span className={styles.pageInfo}>
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <div className={styles.pageButtons}>
              <button
                type="button"
                disabled={loading || !pagination.hasPrev}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className={styles.pageBtn}
              >
                <ChevronLeft size={16} aria-hidden="true" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                disabled={loading || !pagination.hasNext}
                onClick={() => setPage((p) => p + 1)}
                className={styles.pageBtn}
              >
                <span>Next 10</span>
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
          </footer>
        </section>
      </div>
    </main>
  );
}
