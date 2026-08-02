import { Link, useParams } from "react-router-dom";
import { useEffect, useState, type CSSProperties } from "react";
import { ArrowLeft, ChevronRight, CheckCircle2, RefreshCw, Clock } from "lucide-react";

import {
  ApiError,
  getOrder,
  updateOrderFulfillmentStatus,
  type FulfillmentStatus,
  type GetOrderResponse,
} from "../../../lib/api";
import { colors, fontFamily, radius, spacing } from "../../../styles/theme";
import Card from "../../../components/Card";
import StatusDropdown, { type StatusDropdownOption } from "../../../components/StatusDropdown";

const STATUS_OPTIONS: StatusDropdownOption<FulfillmentStatus>[] = [
  { value: "pending", label: "Pending", backgroundColor: colors.warning, color: colors.warningForeground },
  { value: "diproses", label: "Processing", backgroundColor: colors.accent, color: colors.primary },
  { value: "selesai", label: "Completed", backgroundColor: colors.success, color: colors.successForeground },
];

const STATUS_MESSAGE_COLOR: Record<FulfillmentStatus, string> = {
  pending: colors.warningForeground,
  diproses: colors.primary,
  selesai: "#16A34A",
};

const STATUS_MESSAGE: Record<FulfillmentStatus, string> = {
  pending: "Order still pending",
  diproses: "Order still processing",
  selesai: "Order completed",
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
  if (status === "selesai") {
    return <CheckCircle2 size={15} color={color} strokeWidth={1.25} />;
  }
  if (status === "diproses") {
    return <RefreshCw size={15} color={color} strokeWidth={1.25} />;
  }
  return <Clock size={15} color={color} strokeWidth={1.25} />;
}

function AdminOrderDetail() {
  const { order_id } = useParams<{ order_id: string }>();

  const [order, setOrder] = useState<GetOrderResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [statusUpdateError, setStatusUpdateError] = useState<string | null>(null);

  useEffect(() => {
    if (!order_id) return;
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetching order detail on mount, this IS the external sync
    setIsLoading(true);
    setLoadError(null);

    getOrder(order_id)
      .then((data) => {
        if (!cancelled) setOrder(data);
      })
      .catch((error) => {
        if (cancelled) return;
        setLoadError(error instanceof ApiError ? error.message : "Gagal memuat detail order.");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [order_id]);

  const handleStatusChange = async (nextStatus: FulfillmentStatus) => {
    if (!order_id) return;
    setIsUpdatingStatus(true);
    setStatusUpdateError(null);
    try {
      await updateOrderFulfillmentStatus(order_id, nextStatus);
      setOrder((prev) => (prev ? { ...prev, fulfillment_status: nextStatus } : prev));
    } catch (error) {
      setStatusUpdateError(
        error instanceof ApiError ? error.message : "Gagal mengubah status order."
      );
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  if (isLoading) {
    return (
      <p style={{ textAlign: "center", color: colors.mutedForeground, padding: spacing.xl }}>
        Memuat order...
      </p>
    );
  }

  if (loadError || !order) {
    return (
      <div>
        <h1>Order Detail</h1>
        <p>{loadError ?? "Order tidak ditemukan."}</p>
        <Link to="/admin/orders">← Kembali ke Orders</Link>
      </div>
    );
  }

  const status = order.fulfillment_status;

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
              {order.order_summary.shipping_info.full_name}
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
              {order.order_summary.shipping_info.email}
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
              {order.order_summary.shipping_info.phone_number}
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
              {order.order_summary.shipping_info.shipping_address}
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
              {order.order_summary.shipping_info.city}, {order.order_summary.shipping_info.postal_code}
            </p>
          </Card>
        </div>

        <Card style={{ padding: "20px", marginTop: spacing.lg }}>
          <p style={cardLabelStyle}>Ordered Product</p>
          {order.order_summary.items.map((item, index) => (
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
                  alt={item.name}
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
                  {item.name}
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
            <StatusDropdown
              value={status}
              options={STATUS_OPTIONS}
              onChange={handleStatusChange}
              disabled={isUpdatingStatus}
            />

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
          {statusUpdateError && (
            <p style={{ margin: 0, marginTop: spacing.sm, color: colors.dangerForeground, fontSize: "14px" }}>
              {statusUpdateError}
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}

export default AdminOrderDetail;
