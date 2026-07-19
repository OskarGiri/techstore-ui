import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/session";
import { CATEGORIES } from "@/lib/categories";
import { createProduct, getAllProductsAdmin, validateVariants } from "@/lib/products-admin";

const CATEGORY_SLUGS = new Set(CATEGORIES.map((c) => c.slug));

/** GET /api/admin/products — all products with variants (client filters/paginates). */
export async function GET() {
  const admin = await requireAdminApi();
  if (admin instanceof NextResponse) return admin;

  const products = await getAllProductsAdmin();
  return NextResponse.json({ products });
}

/** POST /api/admin/products — create a product with its price-tier variants. */
export async function POST(request: Request) {
  const admin = await requireAdminApi();
  if (admin instanceof NextResponse) return admin;

  const body = await request.json().catch(() => ({}));
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const sku = typeof body.sku === "string" ? body.sku.trim() : "";
  const category = typeof body.category === "string" ? body.category : "";
  const imageLabel = typeof body.imageLabel === "string" ? body.imageLabel.trim() : "";
  const tagline = typeof body.tagline === "string" ? body.tagline.trim() : "";

  if (!name || !sku || !tagline || !imageLabel) {
    return NextResponse.json({ error: "Name, SKU, image label, and tagline are required." }, { status: 400 });
  }
  if (!CATEGORY_SLUGS.has(category)) {
    return NextResponse.json({ error: "Invalid category." }, { status: 400 });
  }
  if (!validateVariants(body.variants)) {
    return NextResponse.json(
      { error: "At least one valid price tier (condition, price, stock, warranty) is required." },
      { status: 400 },
    );
  }

  const product = await createProduct({
    name,
    slug: typeof body.slug === "string" ? body.slug.trim() : undefined,
    sku,
    category,
    imageLabel,
    imageUrl: typeof body.imageUrl === "string" ? body.imageUrl.trim() : undefined,
    tagline,
    capacity: typeof body.capacity === "string" ? body.capacity.trim() : undefined,
    voltage: typeof body.voltage === "string" ? body.voltage.trim() : undefined,
    replaces: typeof body.replaces === "string" ? body.replaces.trim() : undefined,
    alsoFits: typeof body.alsoFits === "string" ? body.alsoFits.trim() : undefined,
    includes: typeof body.includes === "string" ? body.includes.trim() : undefined,
    isActive: typeof body.isActive === "boolean" ? body.isActive : true,
    variants: body.variants,
  });

  return NextResponse.json({ product }, { status: 201 });
}
