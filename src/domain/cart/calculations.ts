import type { CartItem } from "../../types/cart";

export function calculateTotalCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.qty, 0);
}

export function calculateTotalPrice(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

export function getSelectedItems(items: CartItem[], selectedIds: string[]): CartItem[] {
  return items.filter((item) => selectedIds.includes(item.product_id));
}
