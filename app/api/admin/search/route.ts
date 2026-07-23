import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/session";

/** GET /api/admin/search?q= — quick global search across products, orders, and users. */
export async function GET(request: Request) {
  const admin = await requireAdminApi();
  if (admin instanceof NextResponse) return admin;

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim();
  if (q.length < 2) return NextResponse.json({ products: [], orders: [], users: [] });

  const [products, orders, users] = await Promise.all([
    prisma.product.findMany({
      where: { OR: [{ name: { contains: q } }, { sku: { contains: q } }] },
      take: 5,
      select: { id: true, slug: true, name: true, sku: true, imageUrl: true },
    }),
    prisma.order.findMany({
      where: { OR: [{ orderNumber: { contains: q } }, { email: { contains: q } }] },
      take: 5,
      select: { id: true, orderNumber: true, email: true, total: true, status: true },
    }),
    prisma.user.findMany({
      where: { OR: [{ name: { contains: q } }, { email: { contains: q } }] },
      take: 5,
      select: { id: true, name: true, email: true, role: true },
    }),
  ]);

  return NextResponse.json({ products, orders, users });
}
