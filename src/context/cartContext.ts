import { createContext } from "react";

import type { CartItem } from "../types/cart";

export interface CartContextValue {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  updateQty: (productId: string, qty: number) => void;
  removeItem: (productId: string) => void;
  totalCount: number;
  totalPrice: number;
}

export const CartContext = createContext<CartContextValue | undefined>(undefined);