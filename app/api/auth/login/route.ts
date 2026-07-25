import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { verifyPassword, signSessionToken, authCookieOptions, SESSION_COOKIE } from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const body = await request.json();
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  const { allowed, retryAfterSeconds } = rateLimit(`login:${clientIp(request)}`, 10, 5 * 60 * 1000);
  if (!allowed) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(retryAfterSeconds) } },
    );
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }
  if (user.isBlocked) {
    return NextResponse.json({ error: "This account has been suspended." }, { status: 403 });
  }

  const token = await signSessionToken(user.id);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, authCookieOptions(60 * 60 * 24 * 30));

  return NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
}
