"use client";

import React, { useState } from "react";
import { AlertCircle, FileQuestion, Loader2, Search } from "lucide-react";
import styles from "./search.module.css";

const SEARCH_ENDPOINT = "/api/complaint";

type ComplaintRecord = {
  "comp-code": string;
  catagory: string;
  description: string;
  status: string;
};

type LookupState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "found"; complaint: ComplaintRecord }
  | { kind: "not-found"; code: string }
  | { kind: "error"; message: string };

export default function ComplaintSearch() {
  const [uuid, setUuid] = useState("");
  const [lookup, setLookup] = useState<LookupState>({ kind: "idle" });

  const handleSearch = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const code = uuid.trim();

    if (!code) {
      setLookup({ kind: "error", message: "Enter your complaint UUID first." });
      return;
    }

    setLookup({ kind: "loading" });

    try {
      const res = await fetch(
        `${SEARCH_ENDPOINT}?comp-code=${encodeURIComponent(code)}`
      );

      if (res.status === 404) {
        setLookup({ kind: "not-found", code });
        return;
      }

      const payload = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(
          payload?.error || `Request failed with status ${res.status}`
        );
      }

      const record: ComplaintRecord | undefined = payload?.complaint ?? payload;
      if (!record || !record["comp-code"]) {
        setLookup({ kind: "not-found", code });
        return;
      }

      setLookup({ kind: "found", complaint: record });
    } catch (err) {
      setLookup({
        kind: "error",
        message:
          err instanceof Error
            ? err.message
            : "Could not search right now. Try again.",
      });
    }
  };

  return (
    <div className={styles.wrapper}>
      <form onSubmit={handleSearch} className={styles.searchForm} noValidate>
        <label htmlFor="complaint-uuid" className={styles.srOnly}>
          Search your complaint via UUID
        </label>
        <div className={styles.searchBox}>
          <Search size={18} className={styles.searchIcon} aria-hidden="true" />
          <input
            id="complaint-uuid"
            type="text"
            value={uuid}
            onChange={(e) => {
              setUuid(e.target.value);
              if (lookup.kind === "error") setLookup({ kind: "idle" });
            }}
            placeholder="Search your complaint via UUID"
            autoComplete="off"
            spellCheck={false}
            className={styles.searchInput}
          />
          <button
            type="submit"
            disabled={lookup.kind === "loading"}
            className={styles.searchBtn}
          >
            {lookup.kind === "loading" ? (
              <Loader2 size={16} className={styles.spin} aria-hidden="true" />
            ) : (
              "Search"
            )}
          </button>
        </div>
      </form>

      {lookup.kind === "error" && (
        <p className={styles.errorText} role="alert">
          <AlertCircle size={15} aria-hidden="true" />
          <span>{lookup.message}</span>
        </p>
      )}

      {lookup.kind === "not-found" && (
        <section className={styles.notFoundCard} role="status" aria-live="polite">
          <div className={styles.notFoundIcon}>
            <FileQuestion size={26} aria-hidden="true" />
          </div>
          <p className={styles.notFoundCode}>404</p>
          <h2 className={styles.notFoundTitle}>No complaint found</h2>
          <p className={styles.notFoundText}>
            Nothing matches <code>{lookup.code}</code>. Double-check the UUID
            and try again.
          </p>
        </section>
      )}

      {lookup.kind === "found" && (
        <section className={styles.resultCard} aria-live="polite">
          <div className={styles.resultTop}>
            <div>
              <span className={styles.metaLabel}>Complaint UUID</span>
              <div className={styles.codeValue}>
                {lookup.complaint["comp-code"]}
              </div>
            </div>
            <span className={styles.statusBadge}>
              {lookup.complaint.status}
            </span>
          </div>

          <div className={styles.resultBlock}>
            <span className={styles.metaLabel}>Category</span>
            <p className={styles.categoryValue}>{lookup.complaint.catagory}</p>
          </div>

          <div className={styles.resultBlock}>
            <span className={styles.metaLabel}>Description</span>
            <p className={styles.descValue}>{lookup.complaint.description}</p>
          </div>
        </section>
      )}
    </div>
  );
}
