export type FulfillmentStatus = "pending" | "processing" | "completed";

export interface AdminOrderItem {
  product_name: string;
  thumbnail_url: string;
  price: number;
  qty: number;
}

export interface AdminOrder {
  order_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  shipping_city: string;
  shipping_postal_code: string;
  items: AdminOrderItem[];
  total: number;
  status: FulfillmentStatus;
  created_at: string;
}