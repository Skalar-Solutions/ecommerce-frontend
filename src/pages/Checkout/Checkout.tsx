import { useEffect, useState, type ChangeEvent, type CSSProperties, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import { useCart } from "../../context/useCart";
import { useAuth } from "../../context/useAuth";
import { colors, fontFamily, radius, spacing } from "../../styles/theme";
import { formatPrice } from "../../domain/pricing/formatPrice";
import { ApiError, createOrder } from "../../lib/api";

interface ShippingForm {
  full_name: string;
  phone_number: string;
  shipping_address: string;
  city: string;
  postal_code: string;
}

const emptyForm: ShippingForm = {
  full_name: "",
  phone_number: "",
  shipping_address: "",
  city: "",
  postal_code: "",
};

const cardStyle: CSSProperties = {
  backgroundColor: colors.card,
  border: `1px solid ${colors.border}`,
  borderRadius: radius.md,
  padding: spacing.lg,
};

const labelStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: spacing.xs,
  fontWeight: 600,
  color: colors.foreground,
  fontSize: "14px",
};

const inputStyle: CSSProperties = {
  padding: "10px 12px",
  borderRadius: radius.sm,
  border: `1px solid ${colors.border}`,
  fontFamily: fontFamily.body,
  fontSize: "14px",
};

// Dipakai buat inget invoice yang lagi jalan kalau user balik ke /checkout
// (misal nutup tab Xendit / klik back) sebelum payment kelar - biar bisa
// ditawarin retry, bukan langsung ke-redirect ke cart kosong tanpa penjelasan.
const PENDING_PAYMENT_KEY = "satuklik_pending_payment";

interface PendingPayment {
  orderId: string;
  invoiceUrl: string;
}

function readPendingPayment(): PendingPayment | null {
  try {
    const raw = sessionStorage.getItem(PENDING_PAYMENT_KEY);
    return raw ? (JSON.parse(raw) as PendingPayment) : null;
  } catch {
    return null;
  }
}

function clearPendingPayment() {
  sessionStorage.removeItem(PENDING_PAYMENT_KEY);
}

function Checkout() {
  const { selectedItems: items, selectedTotalPrice: totalPrice, clearCart } = useCart();
  const { email, isLoggedIn, isLoading } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState<ShippingForm>(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pendingPayment, setPendingPayment] = useState<PendingPayment | null>(readPendingPayment);

  useEffect(() => {
    if (!isLoading && !isLoggedIn) {
      navigate("/login", { state: { redirectTo: "/checkout" }, replace: true });
    }
  }, [isLoading, isLoggedIn, navigate]);

  useEffect(() => {
    // Chrome (dan browser lain) sering restore halaman ini dari bfcache pas
    // user klik tombol Back dari Xendit, bukan full reload - artinya React
    // gak remount, jadi state `pendingPayment` yang di-init sebelum submit
    // (masih null) tetap nyangkut walau sessionStorage-nya udah keisi. Sync
    // ulang dari sessionStorage tiap kali halaman ini "muncul lagi" biar gak
    // salah nampilin cart kosong padahal ada payment yang belum selesai.
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setPendingPayment(readPendingPayment());
      }
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  const handleRetryPayment = () => {
    if (!pendingPayment) return;
    window.location.assign(pendingPayment.invoiceUrl);
  };

  const handleBackToCart = () => {
    clearPendingPayment();
    setPendingPayment(null);
    navigate("/cart");
  };

  // User balik dari halaman Xendit (nutup tab, klik back, atau batal bayar)
  // sebelum payment kelar - cart-nya udah kosong (di-clear pas invoice
  // dibuat), jadi tawarin retry/back-to-cart dulu, bukan langsung nyasar ke
  // halaman cart kosong tanpa konteks apa-apa.
  if (pendingPayment) {
    return (
      <div style={{ maxWidth: "512px", margin: "0 auto", textAlign: "center", padding: spacing.xl }}>
        <h1 style={{ fontFamily: fontFamily.heading, color: colors.foreground }}>
          Pembayaran Belum Selesai
        </h1>
        <p style={{ color: colors.mutedForeground }}>
          Sepertinya kamu keluar dari halaman pembayaran sebelum selesai. Pesanan{" "}
          <strong style={{ fontFamily: "'Consolas', monospace" }}>{pendingPayment.orderId}</strong>{" "}
          masih menunggu pembayaran — kamu bisa coba bayar lagi atau kembali ke keranjang.
        </p>
        <div style={{ display: "flex", gap: spacing.sm, justifyContent: "center", marginTop: spacing.lg }}>
          <button
            onClick={handleRetryPayment}
            style={{
              padding: "12px 24px",
              fontSize: "14px",
              fontWeight: 600,
              color: "#fff",
              backgroundColor: colors.primary,
              border: "none",
              borderRadius: radius.sm,
              cursor: "pointer",
            }}
          >
            Coba Bayar Lagi
          </button>
          <button
            onClick={handleBackToCart}
            style={{
              padding: "12px 24px",
              fontSize: "14px",
              fontWeight: 600,
              color: colors.foreground,
              backgroundColor: colors.card,
              border: `1px solid ${colors.border}`,
              borderRadius: radius.sm,
              cursor: "pointer",
            }}
          >
            Kembali ke Keranjang
          </button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  if (isLoading || !isLoggedIn) {
    return (
      <p style={{ textAlign: "center", color: colors.mutedForeground, padding: spacing.xl }}>
        Checking your session…
      </p>
    );
  }

  const isFormValid = Object.values(form).every((value) => value.trim() !== "");

  const handleFieldChange =
    (field: keyof ShippingForm) => (e: ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

  const handlePayNow = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const result = await createOrder({
        items: items.map((item) => ({ product_id: item.product_id, qty: item.qty })),
        full_name: form.full_name,
        phone_number: form.phone_number,
        shipping_address: form.shipping_address,
        city: form.city,
        postal_code: form.postal_code,
      });
      clearCart();
      const pending: PendingPayment = { orderId: result.order_id, invoiceUrl: result.invoice_url };
      sessionStorage.setItem(PENDING_PAYMENT_KEY, JSON.stringify(pending));
      setPendingPayment(pending);
      window.location.assign(result.invoice_url);
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setSubmitError("Stok salah satu produk berubah sejak ditambahkan ke keranjang. Silakan periksa kembali keranjang Anda.");
      } else if (error instanceof ApiError && error.status === 404) {
        setSubmitError("Salah satu produk di keranjang Anda sudah tidak tersedia.");
      } else if (error instanceof ApiError) {
        setSubmitError(error.message);
      } else {
        setSubmitError("Terjadi kesalahan saat memproses pesanan. Silakan coba lagi.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
      <Link to="/cart" style={{ color: colors.mutedForeground, textDecoration: "none", fontSize: "14px" }}>
        ← Back to Cart
      </Link>

      <h1 style={{ fontFamily: fontFamily.heading, color: colors.foreground, marginTop: spacing.sm }}>
        Checkout
      </h1>

      <form onSubmit={handlePayNow} style={{ display: "flex", gap: spacing.lg, flexWrap: "wrap", alignItems: "flex-start" }}>
        <div style={{ ...cardStyle, flex: "1 1 480px" }}>
          <h2 style={{ fontFamily: fontFamily.heading, marginTop: 0, color: colors.foreground }}>
            Shipping Information
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: spacing.md }}>
            <label style={labelStyle}>
              Email
              <input
                type="email"
                value={email ?? ""}
                readOnly
                style={{ ...inputStyle, backgroundColor: colors.background }}
              />
            </label>
            <label style={labelStyle}>
              Full Name *
              <input
                type="text"
                value={form.full_name}
                onChange={handleFieldChange("full_name")}
                style={inputStyle}
              />
            </label>
            <label style={labelStyle}>
              Phone Number *
              <input
                type="tel"
                value={form.phone_number}
                onChange={handleFieldChange("phone_number")}
                placeholder="+62 812 xxxx xxxx"
                style={inputStyle}
              />
            </label>
            <label style={labelStyle}>
              Postal Code *
              <input
                type="text"
                value={form.postal_code}
                onChange={handleFieldChange("postal_code")}
                placeholder="12345"
                style={inputStyle}
              />
            </label>
            <label style={{ ...labelStyle, gridColumn: "1 / -1" }}>
              Full Address *
              <input
                type="text"
                value={form.shipping_address}
                onChange={handleFieldChange("shipping_address")}
                placeholder="Street, building, unit number"
                style={inputStyle}
              />
            </label>
            <label style={labelStyle}>
              City *
              <input
                type="text"
                value={form.city}
                onChange={handleFieldChange("city")}
                placeholder="Jakarta"
                style={inputStyle}
              />
            </label>
          </div>
        </div>

        <div style={{ ...cardStyle, flex: "1 1 300px", position: "sticky", top: spacing.lg }}>
          <h2 style={{ fontFamily: fontFamily.heading, marginTop: 0, color: colors.foreground }}>
            Order Summary
          </h2>

          {items.map((item) => (
            <div key={item.product_id} style={{ display: "flex", gap: spacing.sm, alignItems: "center", marginBottom: spacing.sm }}>
              <img
                src={item.thumbnail_url}
                alt={item.name}
                style={{ width: "48px", height: "48px", borderRadius: radius.sm, objectFit: "cover" }}
              />
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontWeight: 600, fontSize: "14px", color: colors.foreground }}>
                  {item.name}
                </p>
                <p style={{ margin: 0, fontSize: "14px", color: colors.mutedForeground }}>Qty: {item.qty}</p>
              </div>
              <p style={{ margin: 0, fontWeight: 600, fontSize: "14px" }}>{formatPrice(item.price * item.qty)}</p>
            </div>
          ))}

          <hr style={{ border: "none", borderTop: `1px solid ${colors.border}`, margin: `${spacing.md} 0` }} />

          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: spacing.sm }}>
            <span style={{ color: colors.mutedForeground }}>Shipping</span>
            <span style={{ color: colors.successForeground, fontWeight: 600 }}>Free</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "18px", marginBottom: spacing.md }}>
            <span>Total</span>
            <span style={{ color: colors.primary }}>{formatPrice(totalPrice)}</span>
          </div>

          {submitError && (
            <p
              style={{
                margin: 0,
                marginBottom: spacing.sm,
                padding: spacing.sm,
                backgroundColor: "#FEF2F2",
                color: colors.dangerForeground,
                borderRadius: radius.sm,
                fontSize: "14px",
              }}
            >
              {submitError}
            </p>
          )}

          <button
            type="submit"
            disabled={!isFormValid || isSubmitting}
            style={{
              width: "100%",
              padding: "14px",
              fontSize: "16px",
              fontWeight: 600,
              color: "#fff",
              backgroundColor: isFormValid && !isSubmitting ? colors.primary : colors.mutedForeground,
              border: "none",
              borderRadius: radius.sm,
              cursor: isFormValid && !isSubmitting ? "pointer" : "not-allowed",
            }}
          >
            {isSubmitting ? "Membuka pembayaran..." : `Pay Now — ${formatPrice(totalPrice)}`}
          </button>
          <p style={{ textAlign: "center", color: colors.mutedForeground, fontSize: "14px", marginTop: spacing.sm }}>
            Secured by Xendit • SSL Encrypted
          </p>
        </div>
      </form>
    </div>
  );
}

export default Checkout;
