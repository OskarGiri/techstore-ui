import Link from "next/link";
import { getDashboardStats, getSalesSeries } from "@/lib/admin";
import { formatNPR } from "@/lib/currency";
import StatusBadge from "@/components/StatusBadge";
import SalesChart from "@/components/SalesChart";
import { PaymentsIcon, OrdersIcon, UsersIcon, ProductsIcon } from "@/components/icons";
import styles from "@/components/Admin.module.css";

function formatDate(date: Date) {
  return new Date(date).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export default async function AdminDashboardPage() {
  const [stats, series] = await Promise.all([getDashboardStats(), getSalesSeries(14)]);

  const cards = [
    { label: "Revenue", value: formatNPR(stats.revenue), icon: PaymentsIcon, tone: "statIconPrimary" },
    { label: "Orders", value: String(stats.orderCount), icon: OrdersIcon, tone: "statIconSuccess" },
    { label: "Users", value: String(stats.userCount), icon: UsersIcon, tone: "statIconInfo" },
    { label: "Products", value: String(stats.productCount), icon: ProductsIcon, tone: "statIconWarning" },
  ] as const;

  return (
    <>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Dashboard</h1>
          <div className={styles.pageSubtitle}>Overview of store performance</div>
        </div>
      </div>

      <div className={styles.statGrid}>
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className={styles.statCard}>
              <div>
                <span className={styles.statLabel}>{c.label}</span>
                <div className={styles.statValue}>{c.value}</div>
              </div>
              <span className={`${styles.statIcon} ${styles[c.tone]}`}>
                <Icon size={20} />
              </span>
            </div>
          );
        })}
      </div>

      <div className={styles.panelCard}>
        <SalesChart data={series} />
      </div>

      <div className={styles.panelHeader}>
        <h2 className={styles.sectionTitle}>Recent orders</h2>
        <Link href="/admin/orders" className={styles.linkButton}>
          View all →
        </Link>
      </div>

      <div className={styles.tableCard}>
        <div className={styles.tableScroll}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className={styles.empty}>
                    No orders yet.
                  </td>
                </tr>
              ) : (
                stats.recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td className={styles.cellPrimaryText}>#{order.orderNumber}</td>
                    <td>{order.user?.name ?? order.email}</td>
                    <td>{formatNPR(order.total)}</td>
                    <td>
                      <StatusBadge status={order.status} />
                    </td>
                    <td className={styles.cellMuted}>{formatDate(order.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
