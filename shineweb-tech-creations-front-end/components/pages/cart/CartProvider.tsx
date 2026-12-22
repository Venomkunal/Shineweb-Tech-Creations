
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type {
  CartContextType,
  CartItem,
  CartProduct,
} from "@/types/cart";

const CartContext = createContext<CartContextType | undefined>(
  undefined
);

const STORAGE_KEY = "shineweb-shopping-cart";

function isValidCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;

  const item = value as CartItem;
  const product = item.product;

  return (
    !!product &&
    typeof product._id === "string" &&
    typeof product.name === "string" &&
    typeof product.slug === "string" &&
    typeof product.price === "number" &&
    Number.isFinite(product.price) &&
    product.price >= 0 &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0
  );
}

export function CartProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Restore cart from Local Storage.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed: unknown = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          setItems(parsed.filter(isValidCartItem));
        }
      }
    } catch {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Local Storage may be unavailable.
      }
    } finally {
      setHydrated(true);
    }
  }, []);

  // Save cart after initial restoration.
  useEffect(() => {
    if (!hydrated) return;

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(items)
      );
    } catch {
      // Storage may be full or unavailable.
    }
  }, [items, hydrated]);

  const addToCart = useCallback(
    (product: CartProduct, quantity = 1) => {
      if (
        !product?._id ||
        !Number.isFinite(product.price) ||
        product.price < 0 ||
        !Number.isInteger(quantity) ||
        quantity < 1
      ) {
        return;
      }

      setItems((current) => {
        const existing = current.find(
          (item) => item.product._id === product._id
        );

        if (existing) {
          return current.map((item) =>
            item.product._id === product._id
              ? {
                  ...item,
                  product,
                  quantity: item.quantity + quantity,
                }
              : item
          );
        }

        return [...current, { product, quantity }];
      });

      setIsCartOpen(true);
    },
    []
  );

  const removeFromCart = useCallback(
    (productId: string) => {
      setItems((current) =>
        current.filter(
          (item) => item.product._id !== productId
        )
      );
    },
    []
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number) => {
      if (!Number.isInteger(quantity) || quantity < 1) return;

      setItems((current) =>
        current.map((item) =>
          item.product._id === productId
            ? { ...item, quantity }
            : item
        )
      );
    },
    []
  );

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const openCart = useCallback(() => {
    setIsCartOpen(true);
  }, []);

  const closeCart = useCallback(() => {
    setIsCartOpen(false);
  }, []);

  const itemCount = useMemo(
    () =>
      items.reduce(
        (total, item) => total + item.quantity,
        0
      ),
    [items]
  );

  const subtotal = useMemo(
    () =>
      items.reduce(
        (total, item) =>
          total + item.product.price * item.quantity,
        0
      ),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      itemCount,
      subtotal,
      isCartOpen,
      hydrated,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      openCart,
      closeCart,
    }),
    [
      items,
      itemCount,
      subtotal,
      isCartOpen,
      hydrated,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      openCart,
      closeCart,
    ]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used inside CartProvider"
    );
  }

  return context;
}
