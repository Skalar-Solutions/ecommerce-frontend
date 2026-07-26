import { useEffect, useState, type ReactNode } from "react";

import type { CartItem } from "../types/cart";
import { CartContext } from "./cartContext";

const STORAGE_KEY = "satuklik_cart";

function readStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(readStoredCart);
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    readStoredCart().map((item) => item.product_id)
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (newItem: CartItem) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.product_id === newItem.product_id);
      if (existing) {
        return prev.map((item) =>
          item.product_id === newItem.product_id
            ? { ...item, qty: item.qty + newItem.qty }
            : item
        );
      }
      return [...prev, newItem];
    });
    setSelectedIds((prev) =>
      prev.includes(newItem.product_id) ? prev : [...prev, newItem.product_id]
    );
  };

  const updateQty = (productId: string, qty: number) => {
    setItems((prev) =>
      prev.map((item) => (item.product_id === productId ? { ...item, qty } : item))
    );
  };

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((item) => item.product_id !== productId));
    setSelectedIds((prev) => prev.filter((id) => id !== productId));
  };

  const toggleSelected = (productId: string) => {
    setSelectedIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const toggleSelectAll = () => {
    setSelectedIds((prev) =>
      prev.length === items.length ? [] : items.map((item) => item.product_id)
    );
  };

  const totalCount = items.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const selectedItems = items.filter((item) => selectedIds.includes(item.product_id));
  const selectedTotalPrice = selectedItems.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        selectedIds,
        addItem,
        updateQty,
        removeItem,
        toggleSelected,
        toggleSelectAll,
        totalCount,
        totalPrice,
        selectedItems,
        selectedTotalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}