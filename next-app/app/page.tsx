"use client";

import React, { useState } from "react";
import { ArrowLeft, Plus } from "lucide-react";
import ComplaintForm from "@/components/complaint/complaint";
import ComplaintSearch from "@/components/search/search";
import styles from "./page.module.css";

export default function HomePage() {
  const [showForm, setShowForm] = useState(false);

  if (showForm) {
    return (
      <main className={styles.formPage}>
        <div className={styles.formShell}>
          <button
            type="button"
            onClick={() => setShowForm(false)}
            className={styles.backBtn}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to search</span>
          </button>
          <ComplaintForm />
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <section className={styles.hero} aria-labelledby="home-heading">
        <span className={styles.badge}>Campus Complaint Portal</span>
        <h1 id="home-heading" className={styles.title}>
          Track or report a campus issue
        </h1>
        <p className={styles.subtitle}>
          Check the status of an existing ticket or log a new one in seconds.
        </p>

        <ComplaintSearch />

        <button
          type="button"
          onClick={() => setShowForm(true)}
          className={styles.createBtn}
        >
          <Plus size={18} aria-hidden="true" />
          <span>Submit new complaint</span>
        </button>
      </section>
    </main>
  );
}
