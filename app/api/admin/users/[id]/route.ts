import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/session";
import {
  countAdmins,
  countUserOrders,
  deleteUser,
  isUserRole,
  setUserBlocked,
  updateUserRole,
} from "@/lib/users";

/**
 * PATCH /api/admin/users/[id] — update role and/or blocked flag.
 * Body: { role?: "user"|"admin", isBlocked?: boolean }.
 * Guards against self-lockout and demoting/removing the last admin.
 */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminApi();
  if (admin instanceof NextResponse) return admin;

  const { id } = await params;
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) return NextResponse.json({ error: "User not found." }, { status: 404 });

  const body = await request.json().catch(() => ({}));

  // --- Role change ---
  if (body.role !== undefined) {
    if (!isUserRole(body.role)) {
      return NextResponse.json({ error: "Invalid role." }, { status: 400 });
    }
    // Don't allow removing the final admin (would lock everyone out).
    if (target.role === "admin" && body.role !== "admin" && (await countAdmins()) <= 1) {
      return NextResponse.json({ error: "Cannot demote the last admin." }, { status: 409 });
    }
    await updateUserRole(id, body.role);
  }

  // --- Block / unblock ---
  if (body.isBlocked !== undefined) {
    if (typeof body.isBlocked !== "boolean") {
      return NextResponse.json({ error: "Invalid isBlocked value." }, { status: 400 });
    }
    if (target.id === admin.id && body.isBlocked) {
      return NextResponse.json({ error: "You cannot block your own account." }, { status: 409 });
    }
    await setUserBlocked(id, body.isBlocked);
  }

  const updated = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, role: true, isBlocked: true },
  });
  return NextResponse.json({ user: updated });
}

/**
 * DELETE /api/admin/users/[id] — remove a user.
 * Refuses to delete yourself, the last admin, or anyone with order history
 * (orders are kept for financial records; block them instead).
 */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminApi();
  if (admin instanceof NextResponse) return admin;

  const { id } = await params;
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) return NextResponse.json({ error: "User not found." }, { status: 404 });

  if (target.id === admin.id) {
    return NextResponse.json({ error: "You cannot delete your own account." }, { status: 409 });
  }
  if (target.role === "admin" && (await countAdmins()) <= 1) {
    return NextResponse.json({ error: "Cannot delete the last admin." }, { status: 409 });
  }
  if ((await countUserOrders(id)) > 0) {
    return NextResponse.json(
      { error: "This user has orders. Block them instead to preserve order history." },
      { status: 409 },
    );
  }

  // Clean up any dangling cart rows tied to this user's sessions is not needed —
  // carts are keyed by cart_session token, not userId.
  await deleteUser(id);
  return NextResponse.json({ ok: true });
}
