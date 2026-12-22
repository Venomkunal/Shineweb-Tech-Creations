
"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  ShieldCheck,
  Truck,
} from "lucide-react";

import { useCart } from "@/components/pages/cart/CartProvider";
import styles from "./page.module.css";

const currency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);

export default function CartPage() {
  const {
    items,
    itemCount,
    subtotal,
    updateQuantity,
    removeFromCart,
    clearCart,
    hydrated,
  } = useCart();

if (!hydrated) {
  return (
    <main className={styles.page}>
      <div className={styles.empty}>
        <p>Loading your cart...</p>
      </div>
    </main>
  );
}
  if (items.length === 0) {
    return (
      <main className={styles.page}>
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>
            <ShoppingBag size={48} />
          </div>

          <h1>Your Cart is Empty</h1>

          <p>
            You haven't added any products yet.
            Explore our collection and find what
            you need.
          </p>

          <Link href="/products" className={styles.primaryButton}>
            Explore Products <ArrowRight size={18} />
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <div className={styles.breadcrumb}>
          <Link href="/">Home</Link>
          <span>/</span>
          <span>Shopping Cart</span>
        </div>

        <div className={styles.heading}>
          <div>
            <span className={styles.eyebrow}>
              YOUR SHOPPING BAG
            </span>
            <h1>Shopping Cart</h1>
            <p>
              Review your selected products before
              proceeding.
            </p>
          </div>

          <span className={styles.count}>
            {itemCount} Items
          </span>
        </div>

        <div className={styles.layout}>
          <section className={styles.cartSection}>
            <div className={styles.sectionHeader}>
              <h2>Cart Items</h2>

              <button
                className={styles.clearButton}
                onClick={clearCart}
              >
                <Trash2 size={15} />
                Clear Cart
              </button>
            </div>

            <div className={styles.productList}>
              {items.map(({ product, quantity }) => (
                <article
                  key={product._id}
                  className={styles.product}
                >
                  <div className={styles.image}>
                    {product.image ? (
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes="140px"
                        style={{ objectFit: "contain" }}
                      />
                    ) : (
                      <ShoppingBag size={35} />
                    )}
                  </div>

                  <div className={styles.productInfo}>
                    <Link
                      href={`/products/${product.slug}`}
                      className={styles.productName}
                    >
                      {product.name}
                    </Link>

                    {product.sku && (
                      <span>SKU: {product.sku}</span>
                    )}

                    <strong>
                      {currency(product.price)}
                    </strong>

                    <button
                      className={styles.remove}
                      onClick={() =>
                        removeFromCart(product._id)
                      }
                    >
                      <Trash2 size={15} />
                      Remove
                    </button>
                  </div>

                  <div className={styles.productRight}>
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

                    <strong>
                      {currency(product.price * quantity)}
                    </strong>
                  </div>
                </article>
              ))}
            </div>

            <Link
              href="/products"
              className={styles.backLink}
            >
              <ArrowLeft size={17} />
              Continue Shopping
            </Link>
          </section>

          <aside className={styles.summary}>
            <h2>Order Summary</h2>

            <div className={styles.summaryRow}>
              <span>Items ({itemCount})</span>
              <strong>{currency(subtotal)}</strong>
            </div>

            <div className={styles.summaryRow}>
              <span>Shipping</span>
              <span className={styles.pending}>
                Calculated at checkout
              </span>
            </div>

            <div className={styles.summaryRow}>
              <span>Taxes</span>
              <span className={styles.pending}>
                As applicable
              </span>
            </div>

            <div className={styles.total}>
              <span>Subtotal</span>
              <strong>{currency(subtotal)}</strong>
            </div>

            <p className={styles.disclaimer}>
              Final payable amount will be calculated
              after shipping and applicable taxes.
            </p>

            <button
              className={styles.checkoutButton}
              onClick={() => {
                window.location.href = "/checkout";
              }}
            >
              Proceed to Checkout
              <ArrowRight size={18} />
            </button>

            <div className={styles.benefits}>
              <div>
                <ShieldCheck size={20} />
                <span>Secure Shopping</span>
              </div>

              <div>
                <Truck size={20} />
                <span>Reliable Delivery</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
