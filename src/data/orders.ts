import type { Order } from "../types/order";

// Mock data buat validasi 3 kondisi tampilan (belum ada endpoint order dari BE).
// Order beneran nanti dibuat pas checkout live tersambung (Sprint 2).
export const orders: Order[] = [
  {
    order_id: "ORD-DEMO-PENDING",
    status: "pending",
    items: [
      {
        product_id: "1",
        name: "Kaos Polos Katun",
        thumbnail_url: "https://picsum.photos/seed/1/400/400",
        price: 89000,
        qty: 2,
      },
    ],
    shipping_info: {
      full_name: "Budi Santoso",
      phone_number: "081234567890",
      shipping_address: "Jl. Merdeka No. 10",
      city: "Bandung",
      postal_code: "40115",
    },
  },
  {
    order_id: "ORD-DEMO-PAID",
    status: "paid",
    items: [
      {
        product_id: "4",
        name: "Tas Ransel Kanvas",
        thumbnail_url: "https://picsum.photos/seed/4/400/400",
        price: 275000,
        qty: 1,
      },
    ],
    shipping_info: {
      full_name: "Siti Aminah",
      phone_number: "082198765432",
      shipping_address: "Jl. Sudirman No. 25",
      city: "Jakarta",
      postal_code: "10220",
    },
  },
  {
    order_id: "ORD-DEMO-FAILED",
    status: "failed",
    items: [
      {
        product_id: "9",
        name: "Jam Tangan Analog",
        thumbnail_url: "https://picsum.photos/seed/9/400/400",
        price: 459000,
        qty: 1,
      },
    ],
    shipping_info: {
      full_name: "Andi Wijaya",
      phone_number: "085611223344",
      shipping_address: "Jl. Diponegoro No. 5",
      city: "Surabaya",
      postal_code: "60241",
    },
  },
];

export function getOrderById(orderId: string): Order | undefined {
  return orders.find((order) => order.order_id === orderId);
}