import { cookies } from "next/headers";
import CartView from "@/components/CartView";
import { CART_COOKIE } from "@/lib/auth";
import { getCartItems } from "@/lib/cart";
import styles from "@/components/Cart.module.css";

export default async function CartPage() {
  const store = await cookies();
  const token = store.get(CART_COOKIE)?.value ?? null;
  const model = store.get("model")?.value || null;
  const items = await getCartItems(token);

  const lines = items.map((it) => ({
    id: it.id,
    name: it.product.name,
    imageLabel: it.product.imageLabel,
    imageUrl: it.product.imageUrl,
    condition: it.variant.condition,
    price: it.variant.price,
  }));

  return (
    <main className={styles.main}>
      <h1 className={styles.title}>Your cart</h1>
      <CartView initialItems={lines} model={model} />
    </main>
  );
}
