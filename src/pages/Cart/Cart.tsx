import { useEffect, useState, type CSSProperties } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag } from "lucide-react";

import { getProduct } from "../../lib/api";
import { useCart } from "../../context/useCart";
import { useAuth } from "../../context/useAuth";
import { colors, fontFamily, radius, spacing } from "../../styles/theme";
import emptyStateIllustration from "../../assets/empty-state-illustration.svg";
import QuantityStepper from "../../components/QuantityStepper";
import { formatPrice } from "../../domain/pricing/formatPrice";

const cardStyle = (selected: boolean): CSSProperties => ({
  backgroundColor: colors.card,
  border: `1px solid ${selected ? colors.primaryLightActive : colors.border}`,
  borderRadius: radius.md,
  padding: "20px",
  position: "relative",
});

function Cart() {
  const navigate = useNavigate();
  const {
    items,
    selectedIds,
    updateQty,
    removeItem,
    toggleSelected,
    toggleSelectAll,
    selectedTotalPrice,
  } = useCart();
  const { isLoggedIn } = useAuth();

  const [stockByProductId, setStockByProductId] = useState<Record<string, number>>({});

  useEffect(() => {
    let cancelled = false;

    Promise.all(
      items.map((item) =>
        getProduct(item.product_id)
          .then((p) => [item.product_id, p.stock_qty] as const)
          .catch(() => [item.product_id, item.qty] as const)
      )
    ).then((results) => {
      if (!cancelled) setStockByProductId(Object.fromEntries(results));
    });

    return () => {
      cancelled = true;
    };
  }, [items]);

  if (items.length === 0) {
    return (
      <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
        <h1 style={{ fontFamily: fontFamily.heading, color: colors.foreground }}>Shopping Cart</h1>

        <div style={{ textAlign: "center", padding: `${spacing.xl} 0` }}>
          <img
            src={emptyStateIllustration}
            alt=""
            style={{ width: "260px", height: "260px", margin: "0 auto" }}
          />
          <h2
            style={{
              fontFamily: fontFamily.heading,
              fontSize: "36px",
              fontWeight: 700,
              color: colors.primary,
              margin: `${spacing.md} 0 0`,
            }}
          >
            Your cart is empty
          </h2>
          <p style={{ fontSize: "18px", color: colors.mutedForeground, margin: `${spacing.sm} 0 ${spacing.lg}` }}>
            Add some products to get started.
          </p>
          <Link
            to="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: spacing.xs,
              padding: "14px 28px",
              borderRadius: radius.md,
              backgroundColor: colors.primary,
              color: "#fff",
              textDecoration: "none",
              fontWeight: 600,
              fontSize: "16px",
            }}
          >
            <ShoppingBag size={18} color="#fff" />
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  const handleCheckout = () => {
    if (!isLoggedIn) {
      navigate("/login", { state: { redirectTo: "/checkout" } });
      return;
    }
    navigate("/checkout");
  };

  const allSelected = selectedIds.length === items.length;

  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
      <h1 style={{ fontFamily: fontFamily.heading, color: colors.foreground }}>
        Shopping Cart{" "}
        <span style={{ fontSize: "16px", fontWeight: 400, color: colors.mutedForeground }}>
          ({items.length} items)
        </span>
      </h1>

      <div style={{ display: "flex", gap: spacing.lg, flexWrap: "wrap", alignItems: "flex-start" }}>
        <div style={{ flex: "1 1 480px", display: "flex", flexDirection: "column", gap: spacing.md }}>
          <div
            style={{
              ...cardStyle(false),
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: spacing.sm,
                cursor: "pointer",
                fontWeight: 600,
                color: colors.foreground,
              }}
            >
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleSelectAll}
                style={{ accentColor: colors.primary }}
              />
              Select All
            </label>
            <span style={{ color: colors.mutedForeground, fontSize: "14px" }}>
              {selectedIds.length} of {items.length} selected
            </span>
          </div>

          {items.map((item) => {
            const stockQty = stockByProductId[item.product_id] ?? item.qty;
            const isSelected = selectedIds.includes(item.product_id);

            return (
              <div key={item.product_id} style={cardStyle(isSelected)}>
                <button
                  onClick={() => removeItem(item.product_id)}
                  aria-label="Hapus"
                  style={{
                    position: "absolute",
                    top: spacing.sm,
                    right: spacing.sm,
                    border: "none",
                    background: "none",
                    color: colors.inputForeground,
                    cursor: "pointer",
                    fontSize: "18px",
                    lineHeight: 1,
                  }}
                >
                  ×
                </button>

                <div style={{ display: "flex", gap: spacing.md, alignItems: "center" }}>
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelected(item.product_id)}
                    style={{ accentColor: colors.primary }}
                  />
                  <img
                    src={item.thumbnail_url}
                    alt={item.name}
                    style={{
                      width: "80px",
                      height: "80px",
                      borderRadius: radius.md,
                      objectFit: "cover",
                      backgroundColor: colors.muted,
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: 0, fontWeight: 600, color: colors.foreground }}>{item.name}</p>
                    <p style={{ margin: 0, fontWeight: 700, color: colors.primary }}>
                      {formatPrice(item.price)}
                    </p>
                  </div>
                  <QuantityStepper
                    value={item.qty}
                    onChange={(qty) => updateQty(item.product_id, qty)}
                    min={1}
                    max={stockQty}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            ...cardStyle(false),
            flex: "1 1 300px",
            position: "sticky",
            top: spacing.lg,
            borderRadius: radius.lg,
          }}
        >
          <h2
            style={{
              fontFamily: fontFamily.heading,
              fontSize: "18px",
              marginTop: 0,
              marginBottom: spacing.sm,
              color: colors.foreground,
            }}
          >
            Order Summary
          </h2>

          {items
            .filter((item) => selectedIds.includes(item.product_id))
            .map((item) => (
              <div
                key={item.product_id}
                style={{ display: "flex", gap: spacing.xs, alignItems: "center", marginBottom: spacing.xs }}
              >
                <img
                  src={item.thumbnail_url}
                  alt={item.name}
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: radius.sm,
                    objectFit: "cover",
                    backgroundColor: colors.muted,
                  }}
                />
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontWeight: 600, fontSize: "14px", color: colors.foreground }}>
                    {item.name}
                  </p>
                  <p style={{ margin: 0, fontSize: "11px", color: colors.mutedForeground }}>Qty {item.qty}</p>
                </div>
                <p style={{ margin: 0, fontWeight: 600, fontSize: "14px" }}>
                  {formatPrice(item.price * item.qty)}
                </p>
              </div>
            ))}

          <hr style={{ border: "none", borderTop: `1px solid ${colors.border}`, margin: `${spacing.sm} 0` }} />

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              color: colors.mutedForeground,
              fontSize: "14px",
              marginBottom: spacing.xs,
            }}
          >
            <span>Selected items</span>
            <span>{selectedIds.length} items</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", marginBottom: spacing.sm }}>
            <span style={{ color: colors.mutedForeground }}>Shipping</span>
            <span style={{ color: colors.successForeground, fontWeight: 600 }}>Free</span>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontWeight: 700,
              fontSize: "16px",
              marginBottom: spacing.sm,
            }}
          >
            <span>Total</span>
            <span style={{ color: colors.primary }}>{formatPrice(selectedTotalPrice)}</span>
          </div>
          <button
            onClick={handleCheckout}
            disabled={selectedIds.length === 0}
            style={{
              width: "100%",
              padding: "14px",
              fontSize: "16px",
              fontWeight: 600,
              color: "#fff",
              backgroundColor: selectedIds.length === 0 ? colors.mutedForeground : colors.primary,
              border: "none",
              borderRadius: radius.md,
              cursor: selectedIds.length === 0 ? "not-allowed" : "pointer",
            }}
          >
            Continue to Checkout ({selectedIds.length})
          </button>
          <Link
            to="/"
            style={{
              display: "block",
              textAlign: "center",
              marginTop: spacing.md,
              color: colors.mutedForeground,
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