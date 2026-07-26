import { Link, useParams } from "react-router-dom";
import { useState, type CSSProperties } from "react";
import { ArrowLeft, ChevronRight, CheckCircle2, RefreshCw, Clock } from "lucide-react";

import { adminOrders } from "../../../data/adminOrders";
import type { FulfillmentStatus } from "../../../types/adminOrder";
import { colors, fontFamily, radius, spacing } from "../../../styles/theme";
import Card from "../../../components/Card";
import StatusDropdown, { type StatusDropdownOption } from "../../../components/StatusDropdown";

const STATUS_OPTIONS: StatusDropdownOption<FulfillmentStatus>[] = [
  { value: "pending", label: "Pending", backgroundColor: colors.warning, color: colors.warningForeground },
  { value: "processing", label: "Processing", backgroundColor: colors.accent, color: colors.primary },
  { value: "completed", label: "Completed", backgroundColor: colors.success, color: colors.successForeground },
];

const STATUS_MESSAGE_COLOR: Record<FulfillmentStatus, string> = {
  pending: colors.warningForeground,
  processing: colors.primary,
  completed: "#16A34A",
};

const STATUS_MESSAGE: Record<FulfillmentStatus, string> = {
  pending: "Order is waiting to be processed.",
  processing: "Order is being packed and prepared for shipment.",
  completed: "Order completed.",
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

const cardLabelStyle: CSSProperties = {
  margin: 0,
  fontFamily: fontFamily.heading,
  fontSize: "14px",
  fontWeight: 600,
  letterSpacing: "0.35px",
  textTransform: "uppercase",
  color: colors.foreground,
};

function StatusIcon({ status }: { status: FulfillmentStatus }) {
  const color = STATUS_MESSAGE_COLOR[status];
  if (status === "completed") {
    return <CheckCircle2 size={15} color={color} strokeWidth={1.25} />;
  }
  if (status === "processing") {
    return <RefreshCw size={15} color={color} strokeWidth={1.25} />;
  }
  return <Clock size={15} color={color} strokeWidth={1.25} />;
}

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
    <div>
      <h1
        style={{
          fontFamily: fontFamily.heading,
          fontWeight: 700,
          fontSize: "24px",
          color: colors.foreground,
          margin: 0,
        }}
      >
        Order Detail
      </h1>

      <div style={{ maxWidth: "768px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginTop: spacing.lg }}>
          <Link
            to="/admin/orders"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              textDecoration: "none",
              fontFamily: fontFamily.heading,
              fontWeight: 500,
              fontSize: "14px",
              color: colors.mutedForeground,
            }}
          >
            <ArrowLeft size={15} color={colors.mutedForeground} />
            Orders
          </Link>
          <ChevronRight size={14} color={colors.inputForeground} />
          <span style={{ fontFamily: "'Consolas', monospace", fontSize: "14px", color: colors.foreground }}>
            {order.order_id}
          </span>
        </div>

        <div style={{ display: "flex", gap: "16px", marginTop: spacing.lg }}>
          <Card style={{ padding: "20px", flex: 1 }}>
            <p style={cardLabelStyle}>Customer</p>
            <p
              style={{
                margin: 0,
                marginTop: "12px",
                fontFamily: fontFamily.heading,
                fontWeight: 500,
                fontSize: "16px",
                color: colors.foreground,
              }}
            >
              {order.customer_name}
            </p>
            <p
              style={{
                margin: 0,
                marginTop: "2px",
                fontFamily: fontFamily.heading,
                fontWeight: 400,
                fontSize: "14px",
                color: colors.mutedForeground,
              }}
            >
              {order.customer_email}
            </p>
            <p
              style={{
                margin: 0,
                fontFamily: fontFamily.heading,
                fontWeight: 400,
                fontSize: "14px",
                color: colors.mutedForeground,
              }}
            >
              {order.customer_phone}
            </p>
          </Card>

          <Card style={{ padding: "20px", flex: 1 }}>
            <p style={cardLabelStyle}>Shipping Address</p>
            <p
              style={{
                margin: 0,
                marginTop: "12px",
                fontFamily: fontFamily.heading,
                fontWeight: 400,
                fontSize: "14px",
                color: colors.iconDefault,
              }}
            >
              {order.shipping_address}
            </p>
            <p
              style={{
                margin: 0,
                fontFamily: fontFamily.heading,
                fontWeight: 400,
                fontSize: "14px",
                color: colors.iconDefault,
              }}
            >
              {order.shipping_city}, {order.shipping_postal_code}
            </p>
          </Card>
        </div>

        <Card style={{ padding: "20px", marginTop: spacing.lg }}>
          <p style={cardLabelStyle}>Ordered Product</p>
          {order.items.map((item, index) => (
            <div
              key={index}
              style={{ display: "flex", gap: "16px", alignItems: "flex-start", marginTop: "16px" }}
            >
              <div
                style={{
                  width: "64px",
                  height: "64px",
                  borderRadius: radius.md,
                  backgroundColor: colors.muted,
                  overflow: "hidden",
                  flexShrink: 0,
                }}
              >
                <img
                  src={item.thumbnail_url}
                  alt={item.product_name}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
              <div>
                <p
                  style={{
                    margin: 0,
                    fontFamily: fontFamily.heading,
                    fontWeight: 600,
                    fontSize: "16px",
                    color: colors.foreground,
                  }}
                >
                  {item.product_name}
                </p>
                <p
                  style={{
                    margin: 0,
                    marginTop: "2px",
                    fontFamily: fontFamily.heading,
                    fontWeight: 400,
                    fontSize: "14px",
                    color: colors.mutedForeground,
                  }}
                >
                  Qty: {item.qty} × {formatPrice(item.price)}
                </p>
                <p
                  style={{
                    margin: 0,
                    marginTop: "4px",
                    fontFamily: fontFamily.heading,
                    fontWeight: 700,
                    fontSize: "14px",
                    color: colors.primary,
                  }}
                >
                  Total: {formatPrice(item.price * item.qty)}
                </p>
              </div>
            </div>
          ))}
        </Card>

        <Card style={{ padding: "20px", marginTop: spacing.lg }}>
          <p style={cardLabelStyle}>Order Status</p>
          <div style={{ display: "flex", alignItems: "center", gap: "16px", marginTop: "16px" }}>
            <StatusDropdown value={status} options={STATUS_OPTIONS} onChange={setStatus} />

            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <StatusIcon status={status} />
              <span
                style={{
                  fontFamily: fontFamily.heading,
                  fontWeight: 500,
                  fontSize: "14px",
                  color: STATUS_MESSAGE_COLOR[status],
                }}
              >
                {STATUS_MESSAGE[status]}
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default AdminOrderDetail;
