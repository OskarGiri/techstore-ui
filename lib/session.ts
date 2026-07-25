import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { CART_COOKIE, SESSION_COOKIE, verifySessionToken } from "@/lib/auth";

/**
 * The signed-in user, or null. Blocked users are treated as signed-out so a
 * block takes effect everywhere immediately (existing sessions stop working).
 */
export async function getCurrentUser() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const userId = await verifySessionToken(token);
  if (!userId) return null;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.isBlocked) return null;
  return user;
}

/** The signed-in user if they are an admin, otherwise null. */
export async function getCurrentAdmin() {
  const user = await getCurrentUser();
  return user && user.role === "admin" ? user : null;
}

export async function isAdminSession() {
  return (await getCurrentAdmin()) !== null;
}

/**
 * Guard for admin API route handlers. Returns the admin user, or a NextResponse
 * (401/403) to return directly. Usage:
 *   const admin = await requireAdminApi();
 *   if (admin instanceof NextResponse) return admin;
 */
export async function requireAdminApi() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (user.role !== "admin") return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  return user;
}

/** Read-only cart token lookup for use in Server Components (no cookie writes there). */
export async function readCartToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(CART_COOKIE)?.value ?? null;
}
