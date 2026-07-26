import { useEffect, useState, type CSSProperties } from "react";
import { Link, useParams } from "react-router-dom";
import { ShieldCheck, ShoppingBag } from "lucide-react";

import { getProductById, products } from "../../data/products";
import ProductCard from "../../components/ProductCard";
import Badge from "../../components/Badge";
import QuantityStepper from "../../components/QuantityStepper";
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
  fontSize: "14px",
  fontWeight: 600,
};

function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const product = id ? getProductById(id) : undefined;
  const { addItem } = useCart();

  const [selectedQty, setSelectedQty] = useState(1);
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

  const relatedProducts = products
    .filter((p) => p.category === product.category && p.product_id !== product.product_id)
    .slice(0, 4);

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

  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
      <p style={{ color: colors.mutedForeground, marginBottom: spacing.lg }}>
        <Link to="/" style={{ color: colors.mutedForeground, textDecoration: "none" }}>
          Products
        </Link>{" "}
        &nbsp;›&nbsp;{" "}
        <span style={{ color: colors.foreground, fontWeight: 600 }}>{product.name}</span>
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
          <div style={{ display: "flex", gap: spacing.sm }}>
            <span style={{ ...badgeBase, backgroundColor: colors.muted, color: colors.mutedForeground }}>
              {product.category}
            </span>
            {isOutOfStock ? (
              <Badge variant="danger" style={badgeBase}>
                Out of Stock
              </Badge>
            ) : (
              <Badge variant="success" style={badgeBase}>
                In Stock
              </Badge>
            )}
          </div>

          <h1
            style={{
              fontFamily: fontFamily.heading,
              fontSize: "32px",
              fontWeight: 700,
              color: colors.foreground,
              margin: `${spacing.sm} 0`,
            }}
          >
            {product.name}
          </h1>
          <p style={{ fontSize: "24px", fontWeight: 700, color: colors.primary, margin: 0 }}>
            {formatPrice(product.price)}
          </p>

          <hr style={{ border: "none", borderTop: `1px solid ${colors.border}`, margin: `${spacing.lg} 0` }} />

          <h3 style={{ margin: `0 0 ${spacing.sm}`, color: colors.foreground }}>Description</h3>
          <p style={{ color: colors.mutedForeground, lineHeight: 1.6 }}>{product.description}</p>

          <div style={{ margin: `${spacing.lg} 0` }}>
            <p style={{ marginBottom: spacing.sm, fontWeight: 600, color: colors.foreground }}>
              Quantity
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: spacing.lg }}>
              <QuantityStepper
                value={selectedQty}
                onChange={setSelectedQty}
                min={1}
                max={product.stock_qty}
                disabled={isOutOfStock}
              />
              {!isOutOfStock && (
                <span style={{ color: colors.mutedForeground, fontSize: "14px" }}>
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
              backgroundColor: isOutOfStock ? colors.mutedForeground : colors.primary,
              border: "none",
              borderRadius: radius.sm,
              cursor: isOutOfStock ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: spacing.xs,
            }}
          >
            {isOutOfStock ? (
              "Stok Habis"
            ) : (
              <>
                <ShoppingBag size={18} color="#fff" />
                Buy Now — {formatPrice(product.price * selectedQty)}
              </>
            )}
          </button>

          {showAddedToast && (
            <p style={{ marginTop: spacing.sm, color: colors.successForeground, fontWeight: 600 }}>
              ✓ Ditambahkan ke keranjang
            </p>
          )}

          <div
            style={{
              marginTop: spacing.md,
              padding: spacing.md,
              backgroundColor: colors.accent,
              borderRadius: radius.sm,
              display: "flex",
              gap: spacing.sm,
              alignItems: "flex-start",
            }}
          >
            <ShieldCheck size={20} color={colors.primary} style={{ marginTop: "2px", flexShrink: 0 }} />
            <div>
              <p style={{ margin: 0, fontWeight: 600, color: colors.primary }}>Secure Checkout</p>
              <p style={{ margin: `${spacing.xs} 0 0`, color: colors.mutedForeground, fontSize: "14px" }}>
                Payments processed securely. Your data is protected.
              </p>
            </div>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <div style={{ marginTop: "64px" }}>
          <h2
            style={{
              fontFamily: fontFamily.heading,
              fontSize: "24px",
              fontWeight: 700,
              color: colors.foreground,
            }}
          >
            Related Products
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: spacing.lg,
              marginTop: spacing.lg,
            }}
          >
            {relatedProducts.map((p) => (
              <ProductCard key={p.product_id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductDetail;