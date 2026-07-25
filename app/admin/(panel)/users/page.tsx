import { getCurrentAdmin } from "@/lib/session";
import { getAllUsers } from "@/lib/users";
import AdminUsers, { type AdminUser } from "@/components/AdminUsers";

export default async function AdminUsersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  // The (panel) layout already guarantees an admin session; this is non-null.
  const admin = (await getCurrentAdmin())!;
  const [users, { q }] = await Promise.all([getAllUsers(), searchParams]);

  const initialUsers: AdminUser[] = users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    isBlocked: u.isBlocked,
    createdAt: u.createdAt.toISOString(),
    orderCount: u._count.orders,
  }));

  return <AdminUsers initialUsers={initialUsers} currentUserId={admin.id} initialQuery={q ?? ""} />;
}
