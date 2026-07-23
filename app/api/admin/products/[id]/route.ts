import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/session";
import { CATEGORIES } from "@/lib/categories";
import {
  deleteProduct,
  getProductByIdAdmin,
  productHasOrders,
  updateProduct,
  validateVariants,
} from "@/lib/products-admin";

const CATEGORY_SLUGS = new Set(CATEGORIES.map((c) => c.slug));

/** PATCH /api/admin/products/[id] — partial update; include `variants` to replace price tiers. */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminApi();
  if (admin instanceof NextResponse) return admin;

  const { id } = await params;
  const existing = await getProductByIdAdmin(id);
  if (!existing) return NextResponse.json({ error: "Product not found." }, { status: 404 });

  const body = await request.json().catch(() => ({}));

  if (body.category !== undefined && !CATEGORY_SLUGS.has(body.category)) {
    return NextResponse.json({ error: "Invalid category." }, { status: 400 });
  }
  if (body.variants !== undefined && !validateVariants(body.variants)) {
    return NextResponse.json(
      { error: "At least one valid price tier (condition, price, stock, warranty) is required." },
      { status: 400 },
    );
  }

  const product = await updateProduct(id, {
    name: typeof body.name === "string" ? body.name.trim() : undefined,
    slug: typeof body.slug === "string" ? body.slug.trim() : undefined,
    sku: typeof body.sku === "string" ? body.sku.trim() : undefined,
    category: typeof body.category === "string" ? body.category : undefined,
    imageLabel: typeof body.imageLabel === "string" ? body.imageLabel.trim() : undefined,
    imageUrl: typeof body.imageUrl === "string" ? body.imageUrl.trim() : undefined,
    tagline: typeof body.tagline === "string" ? body.tagline.trim() : undefined,
    capacity: typeof body.capacity === "string" ? body.capacity.trim() : undefined,
    voltage: typeof body.voltage === "string" ? body.voltage.trim() : undefined,
    replaces: typeof body.replaces === "string" ? body.replaces.trim() : undefined,
    alsoFits: typeof body.alsoFits === "string" ? body.alsoFits.trim() : undefined,
    includes: typeof body.includes === "string" ? body.includes.trim() : undefined,
    isActive: typeof body.isActive === "boolean" ? body.isActive : undefined,
    variants: body.variants,
  });

  return NextResponse.json({ product });
}

/** DELETE /api/admin/products/[id] — refuses to hard-delete a product with order history. */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminApi();
  if (admin instanceof NextResponse) return admin;

  const { id } = await params;
  const existing = await getProductByIdAdmin(id);
  if (!existing) return NextResponse.json({ error: "Product not found." }, { status: 404 });

  if (await productHasOrders(id)) {
    return NextResponse.json(
      { error: "This product has orders. Deactivate it instead to preserve order history." },
      { status: 409 },
    );
  }

  await deleteProduct(id);
  return NextResponse.json({ ok: true });
}
