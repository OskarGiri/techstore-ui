"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  DashboardIcon,
  ProductsIcon,
  OrdersIcon,
  UsersIcon,
  CategoriesIcon,
  PaymentsIcon,
  SettingsIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  LogOutIcon,
} from "./icons";
import Logo from "./Logo";
import styles from "./Admin.module.css";

const LINKS = [
  { href: "/admin", label: "Dashboard", icon: DashboardIcon, exact: true },
  { href: "/admin/products", label: "Products", icon: ProductsIcon },
  { href: "/admin/orders", label: "Orders", icon: OrdersIcon },
  { href: "/admin/users", label: "Users", icon: UsersIcon },
  { href: "/admin/categories", label: "Categories", icon: CategoriesIcon },
  { href: "/admin/payments", label: "Payments", icon: PaymentsIcon },
  { href: "/admin/settings", label: "Settings", icon: SettingsIcon },
];

export default function AdminSidebar({
  collapsed,
  onToggle,
  onLogout,
}: {
  collapsed: boolean;
  onToggle: () => void;
  onLogout: () => void;
}) {
  const pathname = usePathname();

  return (
    <aside className={collapsed ? `${styles.sidebar} ${styles.sidebarCollapsed}` : styles.sidebar}>
      <div className={styles.sidebarHeader}>
        {collapsed ? (
          <Logo variant="icon" size={24} />
        ) : (
          <div className={styles.sidebarLogo}>
            <Logo variant="full" size={22} />
            <span className={styles.sidebarLogoSuffix}>admin</span>
          </div>
        )}
        <button className={styles.collapseBtn} onClick={onToggle} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
          {collapsed ? <ChevronRightIcon size={16} /> : <ChevronLeftIcon size={16} />}
        </button>
      </div>

      <nav className={styles.sidebarNav}>
        {LINKS.map((link) => {
          const active = link.exact ? pathname === link.href : pathname?.startsWith(link.href);
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={active ? `${styles.sidebarLink} ${styles.sidebarLinkActive}` : styles.sidebarLink}
              title={collapsed ? link.label : undefined}
            >
              <Icon size={18} />
              <span className={styles.sidebarLinkLabel}>{link.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className={styles.sidebarFooter}>
        <button className={styles.sidebarLogout} onClick={onLogout} title={collapsed ? "Log out" : undefined}>
          <LogOutIcon size={16} />
          <span className={styles.sidebarLogoutLabel}>Log out</span>
        </button>
      </div>
    </aside>
  );
}
