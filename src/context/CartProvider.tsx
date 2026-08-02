import { useEffect, useState, type ReactNode } from "react";

import type { CartItem } from "../types/cart";
import { CartContext } from "./cartContext";
import { calculateTotalCount, calculateTotalPrice, getSelectedItems } from "../domain/cart/calculations";
import { addItemToCart, removeItemFromCart, updateItemQty as updateItemQtyInCart } from "../domain/cart/mutations";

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
    setItems((prev) => addItemToCart(prev, newItem));
    setSelectedIds((prev) =>
      prev.includes(newItem.product_id) ? prev : [...prev, newItem.product_id]
    );
  };

  const updateQty = (productId: string, qty: number) => {
    setItems((prev) => updateItemQtyInCart(prev, productId, qty));
  };

  const removeItem = (productId: string) => {
    setItems((prev) => removeItemFromCart(prev, productId));
    setSelectedIds((prev) => prev.filter((id) => id !== productId));
  };

  const clearCart = () => {
    setItems([]);
    setSelectedIds([]);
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

  const selectOnly = (productId: string) => {
    setSelectedIds([productId]);
  };

  const totalCount = calculateTotalCount(items);
  const totalPrice = calculateTotalPrice(items);
  const selectedItems = getSelectedItems(items, selectedIds);
  const selectedTotalPrice = calculateTotalPrice(selectedItems);

  return (
    <CartContext.Provider
      value={{
        items,
        selectedIds,
        addItem,
        updateQty,
        removeItem,
        clearCart,
        toggleSelected,
        toggleSelectAll,
        selectOnly,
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
