export type OrderStatus = "pending" | "paid" | "failed";

export interface OrderItem {
  product_id: string;
  name: string;
  thumbnail_url: string;
  price: number;
  qty: number;
}

export interface ShippingInfo {
  full_name: string;
  phone_number: string;
  shipping_address: string;
  city: string;
  postal_code: string;
}

export interface Order {
  order_id: string;
  status: OrderStatus;
  items: OrderItem[];
  shipping_info: ShippingInfo;
}