import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2, Package } from "lucide-react";

import { ApiError, getOrder } from "../../lib/api";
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
  const [isLoading, setIsLoading] = useState(Boolean(order_id));
  const [error, setError] = useState<string | null>(order_id ? null : "Pesanan tidak ditemukan.");

  useEffect(() => {
    // Flow pembayaran udah nyampe titik akhir (sukses/gagal/pending via
    // redirect Xendit) - hapus flag "pending payment" punya Checkout.tsx
    // biar gak nyangkut nawarin retry buat order yang udah kelar ini.
    try {
      const raw = sessionStorage.getItem("satuklik_pending_payment");
      if (raw && (JSON.parse(raw) as { orderId?: string }).orderId === order_id) {
        sessionStorage.removeItem("satuklik_pending_payment");
      }
    } catch {
      // ignore malformed sessionStorage value
    }
  }, [order_id]);

  useEffect(() => {
    if (!order_id) return;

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
      <div style={{ maxWidth: "512px", margin: "0 auto", textAlign: "center", padding: spacing.xl }}>
        <p style={{ color: colors.mutedForeground }}>Memuat data pesanan...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div style={{ maxWidth: "512px", margin: "0 auto", textAlign: "center" }}>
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
  const shippingInfo = order.order_summary.shipping_info;
  const total = order.order_summary.items.reduce((sum, item) => sum + item.subtotal, 0);

  return (
    <div style={{ maxWidth: "512px", margin: "0 auto" }}>
      <div
        style={{
          backgroundColor: colors.card,
          border: `1.27px solid ${colors.border}`,
          boxShadow: "0px 10px 15px rgba(15, 23, 42, 0.1)",
          borderRadius: radius.lg,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            backgroundColor: colors.primary,
            padding: "40px 32px",
            textAlign: "center",
            color: "#fff",
          }}
        >
          <div
            style={{
              width: "64px",
              height: "64px",
              margin: "0 auto 16px",
              borderRadius: radius.pill,
              backgroundColor: "rgba(255,255,255,0.2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CheckCircle2 size={36} color="#FFFFFF" strokeWidth={2.5} />
          </div>
          <h1
            style={{
              margin: 0,
              fontFamily: fontFamily.heading,
              fontWeight: 700,
              fontSize: "24px",
              lineHeight: "32px",
            }}
          >
            Order Placed!
          </h1>
          <p
            style={{
              margin: "4px 0 0",
              fontFamily: fontFamily.heading,
              fontWeight: 400,
              fontSize: "14px",
              lineHeight: "20px",
              color: colors.primaryLightActive,
            }}
          >
            {statusInfo.subtitle(shippingInfo.full_name)}
          </p>
        </div>

        <div style={{ padding: "24px 32px", display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: spacing.md }}>
            <div>
              <p
                style={{
                  margin: 0,
                  fontFamily: fontFamily.heading,
                  fontWeight: 500,
                  fontSize: "12px",
                  lineHeight: "16px",
                  letterSpacing: "0.3px",
                  textTransform: "uppercase",
                  color: colors.mutedForeground,
                }}
              >
                ORDER ID
              </p>
              <p
                style={{
                  margin: "2px 0 0",
                  fontFamily: "'Consolas', monospace",
                  fontSize: "16px",
                  lineHeight: "24px",
                  color: colors.foreground,
                }}
              >
                {order.order_id}
              </p>
            </div>
            <span
              style={{
                flexShrink: 0,
                padding: "2px 10px",
                borderRadius: radius.pill,
                fontFamily: fontFamily.heading,
                fontWeight: 600,
                fontSize: "12px",
                lineHeight: "16px",
                backgroundColor: statusInfo.badgeBg,
                color: statusInfo.badgeColor,
              }}
            >
              {statusInfo.badgeLabel}
            </span>
          </div>

          <hr style={{ border: "none", borderTop: `1.27px solid ${colors.border}`, margin: 0 }} />

          <div style={{ display: "flex", flexDirection: "column", gap: spacing.md }}>
            {order.order_summary.items.map((item, idx) => {
              const thumbnailUrl =
                "thumbnail_url" in item && typeof item.thumbnail_url === "string" ? item.thumbnail_url : null;

              return (
                <div key={idx} style={{ display: "flex", gap: spacing.md, alignItems: "flex-start" }}>
                  <div
                    style={{
                      width: "56px",
                      height: "56px",
                      borderRadius: radius.md,
                      backgroundColor: colors.muted,
                      overflow: "hidden",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {thumbnailUrl ? (
                      <img
                        src={thumbnailUrl}
                        alt={item.name}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : (
                      <Package size={24} color={colors.mutedForeground} />
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p
                      style={{
                        margin: 0,
                        fontFamily: fontFamily.heading,
                        fontWeight: 600,
                        fontSize: "14px",
                        lineHeight: "20px",
                        color: colors.foreground,
                      }}
                    >
                      {item.name}
                    </p>
                    <p
                      style={{
                        margin: "2px 0 0",
                        fontFamily: fontFamily.heading,
                        fontSize: "14px",
                        lineHeight: "20px",
                        color: colors.mutedForeground,
                      }}
                    >
                      Qty: {item.qty}
                    </p>
                    <p
                      style={{
                        margin: "4px 0 0",
                        fontFamily: fontFamily.heading,
                        fontWeight: 700,
                        fontSize: "14px",
                        lineHeight: "20px",
                        color: colors.primary,
                      }}
                    >
                      {formatPrice(item.price)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {order.order_summary.items.length > 1 && (
            <p
              style={{
                margin: 0,
                textAlign: "right",
                fontFamily: fontFamily.heading,
                fontWeight: 700,
                color: colors.foreground,
              }}
            >
              Total: {formatPrice(total)}
            </p>
          )}

          <div
            style={{
              backgroundColor: colors.background,
              borderRadius: radius.md,
              padding: spacing.md,
            }}
          >
            <p
              style={{
                margin: "0 0 10px",
                fontFamily: fontFamily.heading,
                fontWeight: 600,
                fontSize: "12px",
                lineHeight: "16px",
                letterSpacing: "0.3px",
                textTransform: "uppercase",
                color: colors.foreground,
              }}
            >
              SHIPPING TO
            </p>
            <p
              style={{
                margin: 0,
                fontFamily: fontFamily.heading,
                fontSize: "14px",
                lineHeight: "20px",
                color: colors.iconDefault,
              }}
            >
              {shippingInfo.full_name}
            </p>
            <p
              style={{
                margin: "6px 0 0",
                fontFamily: fontFamily.heading,
                fontSize: "14px",
                lineHeight: "20px",
                color: colors.iconDefault,
              }}
            >
              {shippingInfo.shipping_address}, {shippingInfo.city} {shippingInfo.postal_code}
            </p>
            <p
              style={{
                margin: "6px 0 0",
                fontFamily: fontFamily.heading,
                fontSize: "14px",
                lineHeight: "20px",
                color: colors.iconDefault,
              }}
            >
              {shippingInfo.phone_number}
            </p>
          </div>

          <Link
            to="/"
            style={{
              minHeight: "52px",
              padding: "14px 28px",
              borderRadius: radius.md,
              backgroundColor: colors.primary,
              color: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              textDecoration: "none",
              fontFamily: fontFamily.heading,
              fontWeight: 600,
              fontSize: "16px",
              lineHeight: "24px",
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
