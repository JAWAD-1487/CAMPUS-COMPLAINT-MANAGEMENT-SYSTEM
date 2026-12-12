import Link from "next/link";
import { ArrowLeft, Lock, ShieldAlert } from "lucide-react";
import styles from "./admin.module.css";

export default function AdminAccessErrorPage() {
  return (
    <main className={styles.page}>
      <section className={styles.card} aria-labelledby="admin-error-title">
        <div className={styles.iconWrap} aria-hidden="true">
          <ShieldAlert size={30} />
        </div>
        <p className={styles.code}>403 Forbidden</p>
        <h1 id="admin-error-title" className={styles.title}>
          Admin access required
        </h1>
        <p className={styles.text}>
          You don&apos;t have an active admin session for this route. Sign in as
          an administrator or return to the complaint portal.
        </p>

        <div className={styles.actions}>
          <Link href="/admin/login" className={styles.primaryBtn}>
            <Lock size={16} aria-hidden="true" />
            <span>Admin sign in</span>
          </Link>
          <Link href="/" className={styles.secondaryBtn}>
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to home</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
