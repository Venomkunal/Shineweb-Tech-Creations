
"use client";

import type { ReactNode } from "react";
import { CartProvider } from "@/components/pages/cart/CartProvider";
import CartModal from "@/components/modals/CartModal/CartModal";

export default function Providers({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <CartProvider>
      {children}
      <CartModal />
    </CartProvider>
  );
}
