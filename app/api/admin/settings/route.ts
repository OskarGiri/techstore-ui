import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/session";
import { hashPassword, verifyPassword } from "@/lib/auth";

/**
 * PATCH /api/admin/settings — update the signed-in admin's own name and/or password.
 * Body: { name?: string, currentPassword?: string, newPassword?: string }.
 * Changing the password requires the correct current password.
 */
export async function PATCH(request: Request) {
  const admin = await requireAdminApi();
  if (admin instanceof NextResponse) return admin;

  const body = await request.json().catch(() => ({}));
  const data: Record<string, unknown> = {};

  if (typeof body.name === "string") {
    const name = body.name.trim();
    if (!name) return NextResponse.json({ error: "Name cannot be empty." }, { status: 400 });
    data.name = name;
  }

  if (typeof body.newPassword === "string" && body.newPassword) {
    const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
    if (!currentPassword) {
      return NextResponse.json({ error: "Current password is required to set a new one." }, { status: 400 });
    }
    if (body.newPassword.length < 6) {
      return NextResponse.json({ error: "New password must be at least 6 characters." }, { status: 400 });
    }
    const fresh = await prisma.user.findUnique({ where: { id: admin.id } });
    if (!fresh || !(await verifyPassword(currentPassword, fresh.passwordHash))) {
      return NextResponse.json({ error: "Current password is incorrect." }, { status: 401 });
    }
    data.passwordHash = await hashPassword(body.newPassword);
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
  }

  const updated = await prisma.user.update({
    where: { id: admin.id },
    data,
    select: { id: true, name: true, email: true },
  });

  return NextResponse.json({ user: updated });
}
