"use client";

import React, { useState } from "react";
import {
    AlertCircle,
    BookOpen,
    Building2,
    CheckCircle2,
    Copy,
    Check,
    HelpCircle,
    Send,
    Wifi,
    Wrench,
} from "lucide-react";
import styles from "./complaint.module.css";

const API_ENDPOINT = "/api/complaint";

type CategoryOption = {
    label: string;
    desc: string;
    icon: React.ReactNode;
};

const CATEGORIES: CategoryOption[] = [
    {
        label: "IT & Wi-Fi",
        desc: "Network, portals, lab PCs",
        icon: <Wifi size={18} />,
    },
    {
        label: "Facilities & Maintenance",
        desc: "AC, lights, plumbing, desks",
        icon: <Wrench size={18} />,
    },
    {
        label: "Academic & Exams",
        desc: "Grading, schedules, library",
        icon: <BookOpen size={18} />,
    },
    {
        label: "Hostel & Cafeteria",
        desc: "Rooms, hygiene, dining",
        icon: <Building2 size={18} />,
    },
    {
        label: "Security & Other",
        desc: "Lost items, safety, general",
        icon: <HelpCircle size={18} />,
    },
];

type SuccessPayload = {
    message: string;
    compCode: string;
    status: string;
};

function PenWritingLoader() {
    return (
        <div
            className={styles.loadingOverlay}
            role="status"
            aria-live="polite"
            aria-label="Submitting complaint"
        >
            <div className={styles.loadingCard}>
                <svg
                    className={styles.scene}
                    viewBox="0 0 220 150"
                    fill="none"
                    xmlns="http://w3.org"
                    aria-hidden="true"
                >
                    {/* Paper shadow */}
                    <rect x="44" y="22" width="124" height="114" rx="10" fill="#cbd5e1" />
                    {/* Paper sheet */}
                    <rect
                        x="38"
                        y="16"
                        width="124"
                        height="114"
                        rx="10"
                        fill="#fffdf8"
                        stroke="#e2e8f0"
                        strokeWidth="2"
                    />
                    {/* Header bar on paper */}
                    <rect x="54" y="32" width="52" height="6" rx="3" fill="#c7d2fe" />

                    {/* Ruled guide lines */}
                    <line x1="54" y1="54" x2="146" y2="54" stroke="#e2e8f0" strokeWidth="2" />
                    <line x1="54" y1="74" x2="146" y2="74" stroke="#e2e8f0" strokeWidth="2" />
                    <line x1="54" y1="94" x2="146" y2="94" stroke="#e2e8f0" strokeWidth="2" />
                    <line x1="54" y1="114" x2="122" y2="114" stroke="#e2e8f0" strokeWidth="2" />

                    {/* Animated ink lines */}
                    <line
                        x1="54"
                        y1="54"
                        x2="144"
                        y2="54"
                        stroke="#334155"
                        strokeWidth="3"
                        strokeLinecap="round"
                        className={`${styles.inkLine} ${styles.ink1}`}
                    />
                    <line
                        x1="54"
                        y1="74"
                        x2="140"
                        y2="74"
                        stroke="#334155"
                        strokeWidth="3"
                        strokeLinecap="round"
                        className={`${styles.inkLine} ${styles.ink2}`}
                    />
                    <line
                        x1="54"
                        y1="94"
                        x2="128"
                        y2="94"
                        stroke="#4f46e5"
                        strokeWidth="3"
                        strokeLinecap="round"
                        className={`${styles.inkLine} ${styles.ink3}`}
                    />

                    {/* Moving pen (nib sits near x=54, y=54 at start) */}
                    <g className={styles.penGroup}>
                        <g transform="translate(54, 54) rotate(-38)">
                            {/* Nib */}
                            <polygon points="0,0 12,-5 12,5" fill="#e2e8f0" stroke="#475569" strokeWidth="1.2" />
                            <circle cx="7" cy="0" r="1.2" fill="#334155" />
                            {/* Grip collar */}
                            <rect x="12" y="-5.5" width="8" height="11" rx="1.5" fill="#334155" />
                            {/* Barrel */}
                            <rect x="20" y="-6" width="52" height="12" rx="3" fill="#4f46e5" />
                            {/* Clip */}
                            <rect x="44" y="-8.5" width="22" height="2.5" rx="1.2" fill="#c7d2fe" />
                            {/* End cap */}
                            <rect x="72" y="-5.5" width="10" height="11" rx="3" fill="#312e81" />
                        </g>
                    </g>
                </svg>

                <h2 className={styles.loadingTitle}>Logging your complaint…</h2>
                <p className={styles.loadingSub}>
                    Writing it into the campus register and generating your code.
                </p>
            </div>
        </div>
    );
}

export default function ComplaintForm() {
    const [catagory, setCatagory] = useState<string>(CATEGORIES[1].label);
    const [description, setDescription] = useState<string>("");
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<SuccessPayload | null>(null);
    const [copied, setCopied] = useState<boolean>(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);

        const trimmedDesc = description.trim();
        if (!catagory || !trimmedDesc) {
            setError("Please choose a category and describe your complaint.");
            return;
        }

        setIsSubmitting(true);

        try {
            const response = await fetch(API_ENDPOINT, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    complaint: {
                        catagory,
                        description: trimmedDesc,
                    },
                }),
            });

            const payload = await response.json().catch(() => null);

            if (!response.ok) {
                throw new Error(
                    payload?.error || `Request failed with status ${response.status}`
                );
            }

            setResult({
                message: payload.message ?? "Complaint submitted successfully",
                compCode: String(payload.compCode),
                status: payload.status ?? "pending",
            });
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to submit complaint. Please try again."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCopyCode = async () => {
        if (!result) return;
        try {
            await navigator.clipboard.writeText(result.compCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    };

    const resetForm = () => {
        setDescription("");
        setError(null);
        setResult(null);
        setCopied(false);
    };

    if (result) {
        return (
            <section className={styles.successCard} aria-live="polite">
                <div className={styles.successIcon}>
                    <CheckCircle2 size={34} />
                </div>
                <h2 className={styles.successTitle}>{result.message}</h2>
                <p className={styles.successText}>
                    Filed under <strong>{catagory}</strong>. Save your code to check progress.
                </p>

                <div className={styles.codeBox}>
                    <div>
                        <span className={styles.codeLabel}>Complaint Code</span>
                        <div className={styles.codeValue}>{result.compCode}</div>
                    </div>
                    <button
                        type="button"
                        onClick={handleCopyCode}
                        className={styles.copyBtn}
                    >
                        {copied ? <Check size={16} /> : <Copy size={16} />}
                        <span>{copied ? "Copied" : "Copy"}</span>
                    </button>
                </div>

                <div className={styles.statusRow}>
                    <span>Current status</span>
                    <span className={styles.statusBadge}>{result.status}</span>
                </div>

                <button
                    type="button"
                    onClick={resetForm}
                    className={styles.primaryBtn}
                >
                    Submit Another Complaint
                </button>
            </section>
        );
    }

      return (
    <section className={styles.card}>
      {isSubmitting && <PenWritingLoader />}

      <header className={styles.banner}>
        <h1 className={styles.bannerTitle}>Submit a Campus Complaint</h1>
        <p className={styles.bannerSub}>
          Pick a category and include exact room, block, or timing details.
        </p>
      </header>

      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        {error && (
          <div className={styles.errorBox} role="alert">
            <AlertCircle size={18} className={styles.errorIcon} />
            <span>{error}</span>
          </div>
        )}

        <fieldset className={styles.fieldset} disabled={isSubmitting}>
          <legend className={styles.label}>1. Category</legend>
          <div className={styles.categoryGrid}>
            {CATEGORIES.map((item) => {
              const active = catagory === item.label;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setCatagory(item.label)}
                  aria-pressed={active}
                  className={`${styles.categoryBtn} ${
                    active ? styles.categoryBtnActive : ""
                  }`}
                >
                  <span
                    className={`${styles.categoryIcon} ${
                      active ? styles.categoryIconActive : ""
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span className={styles.categoryText}>
                    <span className={styles.categoryName}>{item.label}</span>
                    <span className={styles.categoryDesc}>{item.desc}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className={styles.fieldGroup}>
          <div className={styles.labelRow}>
            <label htmlFor="complaint-description" className={styles.label}>
              2. Description <span className={styles.required}>*</span>
            </label>
            <span className={styles.charCount}>{description.length} chars</span>
          </div>
          <textarea
            id="complaint-description"
            rows={5}
            disabled={isSubmitting}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Example: AC in CS Block, Room 204 has been blowing warm air since 9 AM."
            className={styles.textarea}
            required
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className={styles.primaryBtn}
        >
          <Send size={16} />
          <span>{isSubmitting ? "Submitting..." : "Submit Complaint"}</span>
        </button>
      </form>
    </section>
  );

}