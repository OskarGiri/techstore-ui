"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "./AdminSidebar";
import AdminTopbar from "./AdminTopbar";
import { ToastProvider } from "./Toast";
import styles from "./Admin.module.css";

const COLLAPSE_KEY = "admin_sidebar_collapsed";

export default function AdminShell({
  admin,
  children,
}: {
  admin: { name: string; email: string };
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    // Reads localStorage (unavailable during SSR), so this can't be a lazy useState
    // initializer without a hydration mismatch — the effect is the correct tool here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1");
  }, []);

  const toggle = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem(COLLAPSE_KEY, next ? "1" : "0");
      return next;
    });
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }, [router]);

  return (
    <ToastProvider>
      <div className={styles.shell}>
        <AdminSidebar collapsed={collapsed} onToggle={toggle} onLogout={logout} />
        <div className={styles.main}>
          <AdminTopbar admin={admin} onLogout={logout} />
          <div className={styles.content}>{children}</div>
        </div>
      </div>
    </ToastProvider>
  );
}
