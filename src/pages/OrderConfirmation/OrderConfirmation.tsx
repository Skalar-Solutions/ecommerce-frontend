import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";

import { getOrder, ApiError } from "../../lib/api";
import type { GetOrderResponse } from "../../lib/api";
import type { OrderStatus } from "../../types/order";
import { colors, fontFamily, radius, spacing } from "../../styles/theme";

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

const STATUS_CONFIG: Record<
  OrderStatus,
  { badgeLabel: string; badgeColor: string; badgeBg: string; subtitle: (name: string) => string }
> = {
  pending: {
    badgeLabel: "Pending",
    badgeColor: "#92400E",
    badgeBg: "#FEF3C7",
    subtitle: (name) => `Thank you, ${name}. We're waiting for your payment confirmation.`,
  },
  paid: {
    badgeLabel: "Success",
    badgeColor: colors.successForeground,
    badgeBg: colors.success,
    subtitle: (name) => `Thank you for your purchase, ${name}.`,
  },
  failed: {
    badgeLabel: "Failed",
    badgeColor: colors.dangerForeground,
    badgeBg: colors.danger,
    subtitle: (name) => `Sorry ${name}, your payment could not be processed.`,
  },
};

function OrderConfirmation() {
  const { order_id } = useParams<{ order_id: string }>();
  const [order, setOrder] = useState<GetOrderResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!order_id) {
      setIsLoading(false);
      return;
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetching order data on mount, this IS the external sync
    setIsLoading(true);
    setError(null);

    getOrder(order_id)
      .then((data) => {
        setOrder(data);
      })
      .catch((err) => {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError("Gagal memuat data pesanan. Silakan coba lagi.");
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [order_id]);

  if (isLoading) {
    return (
      <div style={{ maxWidth: "560px", margin: "0 auto", textAlign: "center", padding: spacing.xl }}>
        <p style={{ color: colors.mutedForeground }}>Memuat data pesanan...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div style={{ maxWidth: "560px", margin: "0 auto", textAlign: "center" }}>
        <h1 style={{ fontFamily: fontFamily.heading, color: colors.foreground }}>
          Order Confirmation
        </h1>
        <p style={{ color: colors.mutedForeground }}>{error || "Pesanan tidak ditemukan."}</p>
        <Link to="/" style={{ color: colors.primary }}>
          Kembali ke Beranda
        </Link>
      </div>
    );
  }

  const statusInfo = STATUS_CONFIG[order.payment_status];
  const total = order.order_summary.items.reduce((sum, item) => sum + item.subtotal, 0);

  return (
    <div style={{ maxWidth: "560px", margin: "0 auto" }}>
      <div
        style={{
          backgroundColor: colors.card,
          borderRadius: radius.md,
          overflow: "hidden",
          border: `1px solid ${colors.border}`,
        }}
      >
        <div
          style={{
            backgroundColor: colors.primary,
            padding: `${spacing.xl} ${spacing.lg}`,
            textAlign: "center",
            color: "#fff",
          }}
        >
          <div
            style={{
              width: "56px",
              height: "56px",
              margin: `0 auto ${spacing.md}`,
              borderRadius: "50%",
              backgroundColor: "rgba(255,255,255,0.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "28px",
            }}
          >
            ✓
          </div>
          <h1 style={{ fontFamily: fontFamily.heading, margin: 0, fontSize: "24px" }}>
            Order Placed!
          </h1>
          <p style={{ margin: `${spacing.xs} 0 0`, opacity: 0.85 }}>
            {statusInfo.subtitle(order.order_summary.shipping_info.full_name)}
          </p>
        </div>

        <div style={{ padding: spacing.lg }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <p style={{ margin: 0, fontSize: "14px", color: colors.mutedForeground, letterSpacing: "0.5px" }}>
                ORDER ID
              </p>
              <p style={{ margin: 0, fontWeight: 700, color: colors.foreground }}>{order.order_id}</p>
            </div>
            <span
              style={{
                padding: "4px 12px",
                borderRadius: radius.pill,
                fontSize: "14px",
                fontWeight: 600,
                backgroundColor: statusInfo.badgeBg,
                color: statusInfo.badgeColor,
              }}
            >
              {statusInfo.badgeLabel}
            </span>
          </div>

          <hr style={{ border: "none", borderTop: `1px solid ${colors.border}`, margin: `${spacing.md} 0` }} />

          {order.order_summary.items.map((item, idx) => (
            <div
              key={idx}
              style={{ display: "flex", gap: spacing.sm, alignItems: "center", marginBottom: spacing.sm }}
            >
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontWeight: 600, color: colors.foreground }}>{item.name}</p>
                <p style={{ margin: 0, fontSize: "14px", color: colors.mutedForeground }}>Qty: {item.qty}</p>
                <p style={{ margin: 0, fontWeight: 700, color: colors.primary }}>{formatPrice(item.price)}</p>
              </div>
            </div>
          ))}

          {order.order_summary.items.length > 1 && (
            <p style={{ textAlign: "right", fontWeight: 700, color: colors.foreground, margin: `${spacing.sm} 0` }}>
              Total: {formatPrice(total)}
            </p>
          )}

          <div
            style={{
              backgroundColor: colors.background,
              borderRadius: radius.sm,
              padding: spacing.md,
              marginTop: spacing.md,
            }}
          >
            <p style={{ margin: 0, fontSize: "14px", fontWeight: 700, color: colors.mutedForeground, letterSpacing: "0.5px" }}>
              SHIPPING TO
            </p>
            <p style={{ margin: `${spacing.xs} 0 0`, fontWeight: 600, color: colors.foreground }}>
              {order.order_summary.shipping_info.full_name}
            </p>
            <p style={{ margin: `${spacing.xs} 0 0`, color: colors.mutedForeground, fontSize: "14px" }}>
              {order.order_summary.shipping_info.shipping_address}, {order.order_summary.shipping_info.city}{" "}
              {order.order_summary.shipping_info.postal_code}
            </p>
            <p style={{ margin: `${spacing.xs} 0 0`, color: colors.mutedForeground, fontSize: "14px" }}>
              {order.order_summary.shipping_info.phone_number}
            </p>
          </div>

          <Link
            to="/"
            style={{
              display: "block",
              textAlign: "center",
              marginTop: spacing.lg,
              padding: "14px",
              backgroundColor: colors.primary,
              color: "#fff",
              borderRadius: radius.sm,
              textDecoration: "none",
              fontWeight: 600,
            }}
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default OrderConfirmation;