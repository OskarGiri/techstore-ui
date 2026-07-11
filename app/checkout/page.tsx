import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import CheckoutForm from "@/components/CheckoutForm";
import { CART_COOKIE } from "@/lib/auth";
import { getCartItems, computeTotals } from "@/lib/cart";
import styles from "@/components/Checkout.module.css";

export default async function CheckoutPage() {
  const store = await cookies();
  const token = store.get(CART_COOKIE)?.value ?? null;
  const items = await getCartItems(token);

  if (items.length === 0) redirect("/cart");

  const lines = items.map((it) => ({
    id: it.id,
    name: it.product.name,
    condition: it.variant.condition,
    price: it.variant.price,
  }));
  const { shipping, total } = computeTotals(items);

  return (
    <main className={styles.main}>
      <h1 className={styles.title}>Checkout</h1>
      <CheckoutForm items={lines} shipping={shipping} total={total} />
    </main>
  );
}
