import { useEffect, useState, type ChangeEvent, type CSSProperties } from "react";
import { Link, useParams } from "react-router-dom";

import { getProductById } from "../../data/products";
import { useCart } from "../../context/useCart";
import { colors, fontFamily, radius, spacing } from "../../styles/theme";

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

const badgeBase: CSSProperties = {
  display: "inline-block",
  padding: "4px 12px",
  borderRadius: radius.pill,
  fontSize: "13px",
  fontWeight: 600,
};

function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const product = id ? getProductById(id) : undefined;
  const { addItem } = useCart();

  const [selectedQty, setSelectedQty] = useState(1);
  const [qtyInput, setQtyInput] = useState("1");
  const [showAddedToast, setShowAddedToast] = useState(false);

  useEffect(() => {
    if (!showAddedToast) return;
    const timer = setTimeout(() => setShowAddedToast(false), 2000);
    return () => clearTimeout(timer);
  }, [showAddedToast]);

  if (!product) {
    return <h1>Produk tidak ditemukan</h1>;
  }

  const isOutOfStock = product.stock_qty === 0;

  const commitQty = (nextQty: number) => {
    const clamped = Math.min(Math.max(nextQty, 1), product.stock_qty);
    setSelectedQty(clamped);
    setQtyInput(String(clamped));
  };

  const decreaseQty = () => commitQty(selectedQty - 1);
  const increaseQty = () => commitQty(selectedQty + 1);

  const handleQtyInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    setQtyInput(e.target.value);
  };

  const handleQtyInputBlur = () => {
    const parsed = Number(qtyInput);
    commitQty(Number.isNaN(parsed) ? 1 : Math.trunc(parsed));
  };

  const handleAddToCart = () => {
    addItem({
      product_id: product.product_id,
      name: product.name,
      thumbnail_url: product.thumbnail_url,
      price: product.price,
      qty: selectedQty,
    });
    setShowAddedToast(true);
  };

  const stepperButtonStyle: CSSProperties = {
    width: "36px",
    height: "36px",
    borderRadius: radius.sm,
    border: `1px solid ${colors.border}`,
    backgroundColor: colors.card,
    cursor: "pointer",
    fontSize: "18px",
  };

  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
      <p style={{ color: colors.textSecondary, marginBottom: spacing.lg }}>
        <Link to="/" style={{ color: colors.textSecondary, textDecoration: "none" }}>
          Products
        </Link>{" "}
        &nbsp;›&nbsp; {product.name}
      </p>

      <div style={{ display: "flex", gap: spacing.xl, flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 360px" }}>
          <img
            src={product.images[0]}
            alt={product.name}
            style={{
              width: "100%",
              borderRadius: radius.md,
              aspectRatio: "1 / 1",
              objectFit: "cover",
            }}
          />
          <div style={{ display: "flex", gap: spacing.sm, marginTop: spacing.sm }}>
            {product.images.map((src) => (
              <img
                key={src}
                src={src}
                alt={product.name}
                style={{
                  width: "64px",
                  height: "64px",
                  borderRadius: radius.sm,
                  objectFit: "cover",
                }}
              />
            ))}
          </div>
        </div>

        <div style={{ flex: "1 1 360px" }}>
          {isOutOfStock ? (
            <span style={{ ...badgeBase, backgroundColor: colors.dangerBg, color: colors.danger }}>
              Out of Stock
            </span>
          ) : (
            <span style={{ ...badgeBase, backgroundColor: colors.successBg, color: colors.success }}>
              In Stock
            </span>
          )}

          <h1
            style={{
              fontFamily: fontFamily.heading,
              fontSize: "32px",
              fontWeight: 700,
              color: colors.textPrimary,
              margin: `${spacing.sm} 0`,
            }}
          >
            {product.name}
          </h1>
          <p style={{ fontSize: "26px", fontWeight: 700, color: colors.primary, margin: 0 }}>
            {formatPrice(product.price)}
          </p>

          <hr style={{ border: "none", borderTop: `1px solid ${colors.border}`, margin: `${spacing.lg} 0` }} />

          <h3 style={{ margin: `0 0 ${spacing.sm}`, color: colors.textPrimary }}>Description</h3>
          <p style={{ color: colors.textSecondary, lineHeight: 1.6 }}>{product.description}</p>

          <div style={{ margin: `${spacing.lg} 0` }}>
            <p style={{ marginBottom: spacing.sm, fontWeight: 600, color: colors.textPrimary }}>
              Quantity
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: spacing.md }}>
              <div style={{ display: "flex", alignItems: "center", gap: spacing.sm }}>
                <button onClick={decreaseQty} disabled={isOutOfStock || selectedQty <= 1} style={stepperButtonStyle}>
                  -
                </button>
                <input
                  type="number"
                  min={1}
                  max={product.stock_qty}
                  value={qtyInput}
                  onChange={handleQtyInputChange}
                  onBlur={handleQtyInputBlur}
                  disabled={isOutOfStock}
                  style={{
                    width: "48px",
                    height: "36px",
                    textAlign: "center",
                    borderRadius: radius.sm,
                    border: `1px solid ${colors.border}`,
                  }}
                />
                <button
                  onClick={increaseQty}
                  disabled={isOutOfStock || selectedQty >= product.stock_qty}
                  style={stepperButtonStyle}
                >
                  +
                </button>
              </div>
              {!isOutOfStock && (
                <span style={{ color: colors.textSecondary, fontSize: "14px" }}>
                  {product.stock_qty} units available
                </span>
              )}
            </div>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            style={{
              width: "100%",
              padding: "14px 24px",
              fontSize: "16px",
              fontWeight: 600,
              color: "#fff",
              backgroundColor: isOutOfStock ? colors.textSecondary : colors.primary,
              border: "none",
              borderRadius: radius.sm,
              cursor: isOutOfStock ? "not-allowed" : "pointer",
            }}
          >
            {isOutOfStock ? "Stok Habis" : "Tambah ke Keranjang"}
          </button>

          {showAddedToast && (
            <p style={{ marginTop: spacing.sm, color: colors.success, fontWeight: 600 }}>
              ✓ Ditambahkan ke keranjang
            </p>
          )}

          <div
            style={{
              marginTop: spacing.md,
              padding: spacing.md,
              backgroundColor: "#EFF6FF",
              borderRadius: radius.sm,
            }}
          >
            <p style={{ margin: 0, fontWeight: 600, color: colors.primary }}>Secure Checkout</p>
            <p style={{ margin: `${spacing.xs} 0 0`, color: colors.textSecondary, fontSize: "14px" }}>
              Payments processed securely. Your data is protected.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;