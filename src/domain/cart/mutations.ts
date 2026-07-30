import type { CartItem } from "../../types/cart";

export function addItemToCart(items: CartItem[], newItem: CartItem): CartItem[] {
  const existing = items.find((item) => item.product_id === newItem.product_id);
  if (existing) {
    return items.map((item) =>
      item.product_id === newItem.product_id ? { ...item, qty: item.qty + newItem.qty } : item
    );
  }
  return [...items, newItem];
}

export function updateItemQty(items: CartItem[], productId: string, qty: number): CartItem[] {
  return items.map((item) => (item.product_id === productId ? { ...item, qty } : item));
}

export function removeItemFromCart(items: CartItem[], productId: string): CartItem[] {
  return items.filter((item) => item.product_id !== productId);
}
