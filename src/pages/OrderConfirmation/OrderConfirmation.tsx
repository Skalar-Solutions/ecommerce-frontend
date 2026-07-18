import { Link, useParams } from "react-router-dom";

import { getOrderById } from "../../data/orders";
import type { Order, OrderStatus } from "../../types/order";

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; color: string; background: string; message: string }
> = {
  pending: {
    label: "Menunggu Pembayaran",
    color: "#8a6100",
    background: "#fff4e0",
    message:
      "Pesanan kamu sedang menunggu konfirmasi pembayaran. Halaman ini akan otomatis update begitu pembayaran diterima.",
  },
  paid: {
    label: "Pembayaran Berhasil",
    color: "#1a7d3a",
    background: "#e6f6ea",
    message: "Terima kasih! Pembayaran kamu sudah kami terima dan pesanan sedang diproses.",
  },
  failed: {
    label: "Pembayaran Gagal",
    color: "#b3261e",
    background: "#fdecea",
    message: "Pembayaran untuk pesanan ini tidak berhasil atau kedaluwarsa. Silakan buat pesanan baru.",
  },
};

function OrderConfirmation() {
  const { order_id } = useParams<{ order_id: string }>();
  const order: Order | undefined = order_id ? getOrderById(order_id) : undefined;

  if (!order) {
    return (
      <div>
        <h1>Order Confirmation</h1>
        <p>Pesanan tidak ditemukan.</p>
        <Link to="/">Kembali ke Beranda</Link>
      </div>
    );
  }

  const statusInfo = STATUS_CONFIG[order.status];
  const total = order.items.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <div style={{ maxWidth: "480px" }}>
      <h1>Konfirmasi Pesanan</h1>
      <p style={{ color: "#555" }}>Order ID: {order.order_id}</p>

      <div
        style={{
          padding: "12px 16px",
          borderRadius: "8px",
          backgroundColor: statusInfo.background,
          color: statusInfo.color,
          fontWeight: 600,
          marginBottom: "8px",
        }}
      >
        {statusInfo.label}
      </div>
      <p style={{ color: "#555", marginBottom: "24px" }}>{statusInfo.message}</p>

      <section style={{ marginBottom: "24px" }}>
        <h2>Ringkasan Produk</h2>
        {order.items.map((item) => (
          <div
            key={item.product_id}
            style={{ display: "flex", gap: "16px", alignItems: "center", marginBottom: "8px" }}
          >
            <img
              src={item.thumbnail_url}
              alt={item.name}
              style={{ width: "56px", height: "56px", borderRadius: "8px", objectFit: "cover" }}
            />
            <div>
              <p style={{ margin: 0, fontWeight: 600 }}>{item.name}</p>
              <p style={{ margin: "4px 0 0", color: "#555" }}>
                {item.qty} x {formatPrice(item.price)}
              </p>
            </div>
            <div style={{ marginLeft: "auto", fontWeight: 600 }}>
              {formatPrice(item.price * item.qty)}
            </div>
          </div>
        ))}
        <div style={{ textAlign: "right", fontWeight: 700, marginTop: "8px" }}>
          Total: {formatPrice(total)}
        </div>
      </section>

      <section>
        <h2>Data Pengiriman</h2>
        <p style={{ margin: "4px 0" }}>{order.shipping_info.full_name}</p>
        <p style={{ margin: "4px 0" }}>{order.shipping_info.phone_number}</p>
        <p style={{ margin: "4px 0" }}>
          {order.shipping_info.shipping_address}, {order.shipping_info.city}{" "}
          {order.shipping_info.postal_code}
        </p>
      </section>
    </div>
  );
}

export default OrderConfirmation;