import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/session";
import AdminShell from "@/components/AdminShell";

/**
 * Guarded shell for the admin panel. Admins sign in through the same /login
 * page as shoppers — their account's role just routes them here afterward.
 */
export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/login?next=/admin");

  return <AdminShell admin={{ name: admin.name, email: admin.email }}>{children}</AdminShell>;
}
