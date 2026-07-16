import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/session";
import { getAdminNotifications } from "@/lib/admin";

/** GET /api/admin/notifications — real, derived counts (pending orders, low-stock variants). */
export async function GET() {
  const admin = await requireAdminApi();
  if (admin instanceof NextResponse) return admin;

  const notifications = await getAdminNotifications();
  return NextResponse.json(notifications);
}
