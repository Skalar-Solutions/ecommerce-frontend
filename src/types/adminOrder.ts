export type FulfillmentStatus = "pending" | "diproses" | "selesai";

export interface AdminOrder {
  order_id: string;
  customer_name: string;
  total: number;
  status: FulfillmentStatus;
  created_at: string;
}