import { type CSSProperties } from "react";
import { Link, useNavigate } from "react-router-dom";

import { getProductById } from "../../data/products";
import { useCart } from "../../context/useCart";
import { useAuth } from "../../context/useAuth";
import { colors, fontFamily, radius, spacing } from "../../styles/theme";

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

const cardStyle: CSSProperties = {
  backgroundColor: colors.card,
  border: `1px solid ${colors.border}`,
  borderRadius: radius.md,
  padding: spacing.lg,
};

const stepperButtonStyle: CSSProperties = {
  width: "32px",
  height: "32px",
  borderRadius: radius.sm,
  border: `1px solid ${colors.border}`,
  backgroundColor: colors.card,
  cursor: "pointer",
  fontSize: "16px",
};

function Cart() {
  const navigate = useNavigate();
  const { items, updateQty, removeItem, totalPrice } = useCart();
  const { isLoggedIn } = useAuth();

  if (items.length === 0) {
    return (
      <div style={{ maxWidth: "1100px", margin: "0 auto", textAlign: "center", paddingTop: spacing.xl }}>
        <h1 style={{ fontFamily: fontFamily.heading, color: colors.textPrimary }}>Shopping Cart</h1>
        <p style={{ fontSize: "22px", fontWeight: 700, color: colors.primary, marginTop: spacing.xl }}>
          Your cart is empty
        </p>
        <p style={{ color: colors.textSecondary }}>Add some products to get started.</p>
        <Link
          to="/"
          style={{
            display: "inline-block",
            marginTop: spacing.md,
            padding: "12px 24px",
            borderRadius: radius.sm,
            backgroundColor: colors.primary,
            color: "#fff",
            textDecoration: "none",
            fontWeight: 600,
          }}
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const handleDecrease = (productId: string, currentQty: number) => {
    updateQty(productId, Math.max(1, currentQty - 1));
  };

  const handleIncrease = (productId: string, currentQty: number, stockQty: number) => {
    updateQty(productId, Math.min(stockQty, currentQty + 1));
  };

  const handleCheckout = () => {
    if (!isLoggedIn) {
      navigate("/login", { state: { redirectTo: "/checkout" } });
      return;
    }
    navigate("/checkout");
  };

  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
      <h1 style={{ fontFamily: fontFamily.heading, color: colors.textPrimary }}>
        Shopping Cart{" "}
        <span style={{ fontSize: "16px", fontWeight: 400, color: colors.textSecondary }}>
          ({items.length} items)
        </span>
      </h1>

      <div style={{ display: "flex", gap: spacing.lg, flexWrap: "wrap", alignItems: "flex-start" }}>
        <div style={{ flex: "1 1 480px", display: "flex", flexDirection: "column", gap: spacing.md }}>
          {items.map((item) => {
            const product = getProductById(item.product_id);
            const stockQty = product?.stock_qty ?? item.qty;

            return (
              <div key={item.product_id} style={{ ...cardStyle, display: "flex", gap: spacing.md, alignItems: "center" }}>
                <img
                  src={item.thumbnail_url}
                  alt={item.name}
                  style={{ width: "72px", height: "72px", borderRadius: radius.sm, objectFit: "cover" }}
                />
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontWeight: 600, color: colors.textPrimary }}>{item.name}</p>
                  <p style={{ margin: `${spacing.xs} 0`, fontWeight: 700, color: colors.primary }}>
                    {formatPrice(item.price)}
                  </p>
                  <div style={{ display: "flex", alignItems: "center", gap: spacing.sm }}>
                    <button onClick={() => handleDecrease(item.product_id, item.qty)} disabled={item.qty <= 1} style={stepperButtonStyle}>
                      -
                    </button>
                    <span style={{ minWidth: "24px", textAlign: "center" }}>{item.qty}</span>
                    <button
                      onClick={() => handleIncrease(item.product_id, item.qty, stockQty)}
                      disabled={item.qty >= stockQty}
                      style={stepperButtonStyle}
                    >
                      +
                    </button>
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p style={{ margin: 0, fontWeight: 600, color: colors.textPrimary }}>
                    {formatPrice(item.price * item.qty)}
                  </p>
                  <button
                    onClick={() => removeItem(item.product_id)}
                    style={{
                      marginTop: spacing.sm,
                      border: "none",
                      background: "none",
                      color: colors.danger,
                      cursor: "pointer",
                      fontSize: "14px",
                    }}
                  >
                    Hapus
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ ...cardStyle, flex: "1 1 300px", position: "sticky", top: spacing.lg }}>
          <h2 style={{ fontFamily: fontFamily.heading, marginTop: 0, color: colors.textPrimary }}>
            Order Summary
          </h2>
          <div style={{ display: "flex", justifyContent: "space-between", color: colors.textSecondary, marginBottom: spacing.sm }}>
            <span>Selected items</span>
            <span>{items.length} items</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: spacing.sm }}>
            <span style={{ color: colors.textSecondary }}>Shipping</span>
            <span style={{ color: colors.success, fontWeight: 600 }}>Free</span>
          </div>
          <hr style={{ border: "none", borderTop: `1px solid ${colors.border}`, margin: `${spacing.md} 0` }} />
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "18px", marginBottom: spacing.md }}>
            <span>Total</span>
            <span style={{ color: colors.primary }}>{formatPrice(totalPrice)}</span>
          </div>
          <button
            onClick={handleCheckout}
            style={{
              width: "100%",
              padding: "14px",
              fontSize: "16px",
              fontWeight: 600,
              color: "#fff",
              backgroundColor: colors.primary,
              border: "none",
              borderRadius: radius.sm,
              cursor: "pointer",
            }}
          >
            Continue to Checkout ({items.length})
          </button>
          <Link
            to="/"
            style={{
              display: "block",
              textAlign: "center",
              marginTop: spacing.md,
              color: colors.textSecondary,
              textDecoration: "none",
            }}
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Cart;