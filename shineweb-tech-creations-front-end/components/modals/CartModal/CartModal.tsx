
"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  X,
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ArrowRight,
} from "lucide-react";

import { useCart } from "@/components/pages/cart/CartProvider";
import styles from "./CartModal.module.css";

const currency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);

export default function CartModal() {
  const {
    items,
    itemCount,
    subtotal,
    isCartOpen,
    closeCart,
    removeFromCart,
    updateQuantity,
  } = useCart();

  useEffect(() => {
    if (!isCartOpen) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeCart();
    };

    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  return (
    <div
      className={styles.overlay}
      onMouseDown={closeCart}
    >
      <aside
        className={styles.drawer}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className={styles.header}>
          <div>
            <h2 id="cart-title">Your Cart</h2>
            <span>{itemCount} items in your bag</span>
          </div>

          <button
            className={styles.close}
            onClick={closeCart}
            aria-label="Close cart"
          >
            <X size={22} />
          </button>
        </header>

        {items.length === 0 ? (
          <div className={styles.empty}>
            <ShoppingBag size={54} />
            <h3>Your cart is empty</h3>
            <p>
              Discover our products and add something
              to your shopping bag.
            </p>

            <Link
              href="/products"
              className={styles.shopButton}
              onClick={closeCart}
            >
              Explore Products
              <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <>
            <div className={styles.items}>
              {items.map(({ product, quantity }) => (
                <article
                  className={styles.item}
                  key={product._id}
                >
                  <div className={styles.image}>
                    {product.image ? (
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes="100px"
                        style={{ objectFit: "contain" }}
                      />
                    ) : (
                      <ShoppingBag size={30} />
                    )}
                  </div>

                  <div className={styles.details}>
                    <Link
                      href={`/products/${product.slug}`}
                      onClick={closeCart}
                    >
                      {product.name}
                    </Link>

                    {product.sku && (
                      <span>SKU: {product.sku}</span>
                    )}

                    <strong>{currency(product.price)}</strong>

                    <div className={styles.actions}>
                      <div className={styles.quantity}>
                        <button
                          onClick={() =>
                            updateQuantity(
                              product._id,
                              quantity - 1
                            )
                          }
                          disabled={quantity <= 1}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={14} />
                        </button>

                        <span>{quantity}</span>

                        <button
                          onClick={() =>
                            updateQuantity(
                              product._id,
                              quantity + 1
                            )
                          }
                          aria-label="Increase quantity"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <button
                        className={styles.remove}
                        onClick={() =>
                          removeFromCart(product._id)
                        }
                        aria-label={`Remove ${product.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  <strong className={styles.lineTotal}>
                    {currency(product.price * quantity)}
                  </strong>
                </article>
              ))}
            </div>

            <footer className={styles.footer}>
              <div className={styles.subtotal}>
                <span>Subtotal</span>
                <strong>{currency(subtotal)}</strong>
              </div>

              <p>
                Shipping and applicable taxes will be
                calculated at checkout.
              </p>

              <Link
                href="/cart"
                className={styles.cartButton}
                onClick={closeCart}
              >
                View Full Cart
                <ArrowRight size={17} />
              </Link>

              <Link
                href="/products"
                className={styles.continue}
                onClick={closeCart}
              >
                Continue Shopping
              </Link>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
