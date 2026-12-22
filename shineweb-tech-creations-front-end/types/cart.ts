export interface CartProduct {
  _id: string;
  name: string;
  slug: string;
  price: number;
  image?: string;
  sku?: string;
}

export interface CartItem {
  product: CartProduct;
  quantity: number;
}

export interface CartContextType {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  isCartOpen: boolean;
  hydrated: boolean;

  addToCart: (
    product: CartProduct,
    quantity?: number
  ) => void;

  removeFromCart: (productId: string) => void;

  updateQuantity: (
    productId: string,
    quantity: number
  ) => void;

  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
}