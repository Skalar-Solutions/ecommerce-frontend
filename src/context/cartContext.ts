import { createContext } from "react";

import type { CartItem } from "../types/cart";

export interface CartContextValue {
  items: CartItem[];
  selectedIds: string[];
  addItem: (item: CartItem) => void;
  updateQty: (productId: string, qty: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  toggleSelected: (productId: string) => void;
  toggleSelectAll: () => void;
  selectOnly: (productId: string) => void;
  totalCount: number;
  totalPrice: number;
  selectedItems: CartItem[];
  selectedTotalPrice: number;
}

export const CartContext = createContext<CartContextValue | undefined>(undefined);
