import { getCurrentAdmin } from "@/lib/session";
import AdminSettingsForm from "@/components/AdminSettingsForm";

export default async function AdminSettingsPage() {
  // The (panel) layout already guarantees an admin session; this is non-null.
  const admin = (await getCurrentAdmin())!;
  return <AdminSettingsForm admin={{ name: admin.name, email: admin.email }} />;
}
