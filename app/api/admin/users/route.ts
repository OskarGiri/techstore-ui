import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/session";
import { getAllUsers } from "@/lib/users";

/** GET /api/admin/users — all users with order counts. */
export async function GET() {
  const admin = await requireAdminApi();
  if (admin instanceof NextResponse) return admin;

  const users = await getAllUsers();
  return NextResponse.json({ users });
}
