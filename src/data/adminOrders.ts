import type { AdminOrder } from "../types/adminOrder";

export const adminOrders: AdminOrder[] = [
  {
    order_id: "ORD-20260701-001",
    customer_name: "Budi Santoso",
    total: 178000,
    status: "selesai",
    created_at: "2026-07-01",
  },
  {
    order_id: "ORD-20260705-002",
    customer_name: "Siti Aminah",
    total: 275000,
    status: "diproses",
    created_at: "2026-07-05",
  },
  {
    order_id: "ORD-20260710-003",
    customer_name: "Andi Wijaya",
    total: 459000,
    status: "pending",
    created_at: "2026-07-10",
  },
  {
    order_id: "ORD-20260715-004",
    customer_name: "Rina Kusuma",
    total: 349000,
    status: "pending",
    created_at: "2026-07-15",
  },
  {
    order_id: "ORD-20260720-005",
    customer_name: "Dewi Lestari",
    total: 129000,
    status: "diproses",
    created_at: "2026-07-20",
  },
];