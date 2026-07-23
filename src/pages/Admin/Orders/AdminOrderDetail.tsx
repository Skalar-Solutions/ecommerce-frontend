import { Link, useParams } from "react-router-dom";
import { useState } from "react";

import { adminOrders } from "../../../data/adminOrders";
import type { FulfillmentStatus } from "../../../types/adminOrder";
import { colors, fontFamily, radius, spacing } from "../../../styles/theme";

const STATUS_OPTIONS: { value: FulfillmentStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "diproses", label: "Diproses" },
  { value: "selesai", label: "Selesai" },
];

const STATUS_BADGE_STYLE: Record<FulfillmentStatus, { backgroundColor: string; color: string }> = {
  pending: { backgroundColor: "#FEF3C7", color: "#92400E" },
  diproses: { backgroundColor: colors.infoBg, color: colors.info },
  selesai: { backgroundColor: colors.successBg, color: colors.success },
};

const STATUS_MESSAGE: Record<FulfillmentStatus, string> = {
  pending: "Order is waiting to be processed.",
  diproses: "Order is being packed and prepared for shipment.",
  selesai: "✓ Order completed.",
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

const cardStyle = {
  backgroundColor: colors.card,
  border: `1px solid ${colors.border}`,
  borderRadius: radius.md,
  padding: spacing.lg,
};

const cardLabelStyle = {
  margin: 0,
  fontSize: "12px",
  fontWeight: 700,
  color: colors.textSecondary,
  letterSpacing: "0.5px",
};

function AdminOrderDetail() {
  const { order_id } = useParams<{ order_id: string }>();
  const order = adminOrders.find((o) => o.order_id === order_id);
  const [status, setStatus] = useState<FulfillmentStatus | null>(order?.status ?? null);

  if (!order || !status) {
    return (
      <div>
        <h1>Order Detail</h1>
        <p>Order tidak ditemukan.</p>
        <Link to="/admin/orders">← Kembali ke Orders</Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "900px" }}>
      <h1 style={{ fontFamily: fontFamily.heading, color: colors.textPrimary }}>Order Detail</h1>
      <p style={{ color: colors.textSecondary, marginBottom: spacing.lg }}>
        <Link to="/admin/orders" style={{ color: colors.textSecondary, textDecoration: "none" }}>
          ← Orders
        </Link>{" "}
        &nbsp;›&nbsp; {order.order_id}
      </p>

      <div style={{ display: "flex", gap: spacing.lg, flexWrap: "wrap", marginBottom: spacing.lg }}>
        <div style={{ ...cardStyle, flex: "1 1 260px" }}>
          <p style={cardLabelStyle}>CUSTOMER</p>
          <p style={{ margin: `${spacing.xs} 0 0`, fontWeight: 700, color: colors.textPrimary }}>
            {order.customer_name}
          </p>
          <p style={{ margin: `${spacing.xs} 0 0`, color: colors.textSecondary, fontSize: "14px" }}>
            {order.customer_email}
          </p>
          <p style={{ margin: `${spacing.xs} 0 0`, color: colors.textSecondary, fontSize: "14px" }}>
            {order.customer_phone}
          </p>
        </div>

        <div style={{ ...cardStyle, flex: "1 1 260px" }}>
          <p style={cardLabelStyle}>SHIPPING ADDRESS</p>
          <p style={{ margin: `${spacing.xs} 0 0`, color: colors.textPrimary, fontSize: "14px" }}>
            {order.shipping_address}
          </p>
          <p style={{ margin: 0, color: colors.textPrimary, fontSize: "14px" }}>
            {order.shipping_city}, {order.shipping_postal_code}
          </p>
        </div>
      </div>

      <div style={{ ...cardStyle, marginBottom: spacing.lg }}>
        <p style={cardLabelStyle}>ORDERED PRODUCT</p>
        {order.items.map((item, index) => (
          <div
            key={index}
            style={{ display: "flex", gap: spacing.md, alignItems: "center", marginTop: spacing.md }}
          >
            <img
              src={item.thumbnail_url}
              alt={item.product_name}
              style={{ width: "56px", height: "56px", borderRadius: radius.sm, objectFit: "cover" }}
            />
            <div>
              <p style={{ margin: 0, fontWeight: 700, color: colors.textPrimary }}>
                {item.product_name}
              </p>
              <p style={{ margin: `${spacing.xs} 0`, color: colors.textSecondary, fontSize: "14px" }}>
                Qty: {item.qty} × {formatPrice(item.price)}
              </p>
              <p style={{ margin: 0, fontWeight: 700, color: colors.primary }}>
                Total: {formatPrice(item.price * item.qty)}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div style={cardStyle}>
        <p style={cardLabelStyle}>ORDER STATUS</p>
        <div style={{ display: "flex", alignItems: "center", gap: spacing.md, marginTop: spacing.sm }}>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as FulfillmentStatus)}
            style={{
              padding: "6px 12px",
              borderRadius: radius.pill,
              border: "none",
              fontWeight: 600,
              fontSize: "13px",
              ...STATUS_BADGE_STYLE[status],
            }}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <span style={{ color: STATUS_BADGE_STYLE[status].color, fontWeight: 600, fontSize: "14px" }}>
            {STATUS_MESSAGE[status]}
          </span>
        </div>
      </div>
    </div>
  );
}

export default AdminOrderDetail;