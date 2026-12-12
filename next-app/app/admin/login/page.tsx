"use client";

import React, { Profiler, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  User,
  Shield,
} from "lucide-react";
import styles from "./login.module.css";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const cleanedUsername = username.trim();
    if (!cleanedUsername || !password) {
      setError("Enter both your admin username and password.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: cleanedUsername, password }),
      });

      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(payload?.error || `Sign-in failed (${res.status})`);
      }

      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not sign in. Try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <Link href="/" className={styles.backLink}>
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to portal</span>
        </Link>

        <section className={styles.card} aria-labelledby="admin-login-title">
          <header className={styles.banner}>
            <div className={styles.shieldBadge} aria-hidden="true">
              <Shield size={20} />
            </div>
            <h1 id="admin-login-title" className={styles.title}>
              Admin Sign In
            </h1>
            <p className={styles.subtitle}>
              Review campus complaints and update ticket progress.
            </p>
          </header>

          <form onSubmit={handleSubmit} className={styles.form} noValidate>
            {error && (
              <div className={styles.errorBox} role="alert">
                <AlertCircle size={17} className={styles.errorIcon} />
                <span>{error}</span>
              </div>
            )}

            <div className={styles.field}>
              <label htmlFor="admin-email" className={styles.label}>
                Username
              </label>
              <div className={styles.inputWrap}>
                <User size={16} className={styles.inputIcon} aria-hidden="true" />
                <input
                  id="admin-email"
                  type="text"
                  disabled={isSubmitting}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  className={styles.input}
                  required
                />
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="admin-password" className={styles.label}>
                Password
              </label>
              <div className={styles.inputWrap}>
                <Lock size={16} className={styles.inputIcon} aria-hidden="true" />
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  disabled={isSubmitting}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className={styles.input}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className={styles.toggleBtn}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={styles.submitBtn}
            >
              {isSubmitting && (
                <Loader2 size={16} className={styles.spin} aria-hidden="true" />
              )}
              <span>{isSubmitting ? "Signing in..." : "Sign in"}</span>
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
