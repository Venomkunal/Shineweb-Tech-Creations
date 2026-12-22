
"use client";

import { ShoppingCart } from "lucide-react";
import { useCart } from "@/components/pages/cart/CartProvider";
import styles from "./CartIcon.module.css";

export default function CartIcon() {
  const { itemCount, openCart } = useCart();

  return (
    <button
      className={styles.cart}
      onClick={openCart}
      aria-label={`Open cart, ${itemCount} items`}
    >
      <ShoppingCart size={21} />

      {itemCount > 0 && (
        <span className={styles.badge}>
          {itemCount > 99 ? "99+" : itemCount}
        </span>
      )}
    </button>
  );
}
