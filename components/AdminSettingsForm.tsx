"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SpinnerIcon, AlertTriangleIcon } from "./icons";
import { useToast } from "./Toast";
import styles from "./Admin.module.css";
import buttonStyles from "./Buttons.module.css";

export default function AdminSettingsForm({ admin }: { admin: { name: string; email: string } }) {
  const router = useRouter();
  const toast = useToast();

  const [name, setName] = useState(admin.name);
  const [nameSubmitting, setNameSubmitting] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    setNameError(null);
    setNameSubmitting(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNameError(data.error ?? "Update failed.");
        return;
      }
      toast.success("Profile updated.");
      router.refresh();
    } finally {
      setNameSubmitting(false);
    }
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError(null);
    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation don't match.");
      return;
    }
    setPasswordSubmitting(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPasswordError(data.error ?? "Update failed.");
        return;
      }
      toast.success("Password changed.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } finally {
      setPasswordSubmitting(false);
    }
  }

  return (
    <>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Settings</h1>
          <div className={styles.pageSubtitle}>Manage your admin account.</div>
        </div>
      </div>

      <div className={styles.panelCard} style={{ maxWidth: 480 }}>
        <div className={styles.sectionTitle} style={{ marginBottom: 4 }}>
          Profile
        </div>
        <div className={styles.pageSubtitle} style={{ marginBottom: 16 }}>
          {admin.email}
        </div>
        <form onSubmit={saveName}>
          {nameError && (
            <div className={styles.error} style={{ marginBottom: 12 }}>
              <AlertTriangleIcon size={15} />
              {nameError}
            </div>
          )}
          <div className={styles.formGroup} style={{ marginBottom: 14 }}>
            <label className={styles.label}>Name</label>
            <input className={styles.input} value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <button type="submit" className={buttonStyles.primary} disabled={nameSubmitting}>
            {nameSubmitting && <SpinnerIcon size={14} />}
            {nameSubmitting ? "Saving…" : "Save profile"}
          </button>
        </form>
      </div>

      <div className={styles.panelCard} style={{ maxWidth: 480 }}>
        <div className={styles.sectionTitle} style={{ marginBottom: 16 }}>
          Change password
        </div>
        <form onSubmit={savePassword}>
          {passwordError && (
            <div className={styles.error} style={{ marginBottom: 12 }}>
              <AlertTriangleIcon size={15} />
              {passwordError}
            </div>
          )}
          <div className={styles.formGroup} style={{ marginBottom: 12 }}>
            <label className={styles.label}>Current password</label>
            <input
              className={styles.input}
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>
          <div className={styles.formGroup} style={{ marginBottom: 12 }}>
            <label className={styles.label}>New password</label>
            <input
              className={styles.input}
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>
          <div className={styles.formGroup} style={{ marginBottom: 14 }}>
            <label className={styles.label}>Confirm new password</label>
            <input
              className={styles.input}
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>
          <button type="submit" className={buttonStyles.primary} disabled={passwordSubmitting}>
            {passwordSubmitting && <SpinnerIcon size={14} />}
            {passwordSubmitting ? "Saving…" : "Change password"}
          </button>
        </form>
      </div>
    </>
  );
}
