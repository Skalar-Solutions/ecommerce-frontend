import { useEffect, useState, type CSSProperties } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ShieldCheck, ShoppingBag, ShoppingCart } from "lucide-react";

import { getProduct, getProducts, type ProductDetailResponse, type ProductListItem } from "../../lib/api";
import Badge from "../../components/Badge";
import QuantityStepper from "../../components/QuantityStepper";
import ProductCard from "../../components/ProductCard";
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
  const { addItem, selectOnly } = useCart();
  const navigate = useNavigate();

  const [product, setProduct] = useState<ProductDetailResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedQty, setSelectedQty] = useState(1);
  const [showAddedToast, setShowAddedToast] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState<ProductListItem[]>([]);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetching data on id change, this IS the external sync
    setIsLoading(true);
    setLoadError(null);

    getProduct(id)
      .then((data) => {
        if (!cancelled) {
          setProduct(data);
          setSelectedQty(1);
        }
      })
      .catch(() => {
        if (!cancelled) setLoadError("Produk tidak ditemukan.");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (!showAddedToast) return;
    const timer = setTimeout(() => setShowAddedToast(false), 2000);
    return () => clearTimeout(timer);
  }, [showAddedToast]);

  useEffect(() => {
    if (!product?.category) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clearing stale related products when there's no category to match against
      setRelatedProducts([]);
      return;
    }
    let cancelled = false;

    getProducts()
      .then((data) => {
        if (cancelled) return;
        const related = data
          .filter((item) => item.category === product.category && item.product_id !== product.product_id)
          .slice(0, 4);
        setRelatedProducts(related);
      })
      .catch(() => {
        if (!cancelled) setRelatedProducts([]);
      });

    return () => {
      cancelled = true;
    };
  }, [product?.category, product?.product_id]);

  if (isLoading) {
    return (
      <p style={{ textAlign: "center", color: colors.mutedForeground, padding: spacing.xl }}>
        Memuat produk...
      </p>
    );
  }

  if (loadError || !product) {
    return (
      <p style={{ textAlign: "center", color: colors.dangerForeground, padding: spacing.xl }}>
        {loadError ?? "Produk tidak ditemukan."}
      </p>
    );
  }

  const isOutOfStock = product.stock_qty === 0;

  const handleAddToCart = () => {
    addItem({
      product_id: product.product_id,
      name: product.name,
      thumbnail_url: product.images[0] ?? "",
      price: product.price,
      qty: selectedQty,
    });
    setShowAddedToast(true);
  };

  const handleBuyNow = () => {
    addItem({
      product_id: product.product_id,
      name: product.name,
      thumbnail_url: product.images[0] ?? "",
      price: product.price,
      qty: selectedQty,
    });
    selectOnly(product.product_id);
    navigate("/checkout");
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
        </div>

        <div style={{ flex: "1 1 360px" }}>
          <div style={{ display: "flex", gap: spacing.sm }}>
            {product.category && (
              <Badge variant="primary" style={badgeBase}>
                {product.category}
              </Badge>
            )}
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
            onClick={handleBuyNow}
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

          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            style={{
              boxSizing: "border-box",
              width: "100%",
              height: "54px",
              marginTop: spacing.sm,
              padding: "14px 28px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              backgroundColor: colors.card,
              border: `1px solid ${colors.border}`,
              borderRadius: "10px",
              cursor: isOutOfStock ? "not-allowed" : "pointer",
              opacity: isOutOfStock ? 0.6 : 1,
              fontFamily: fontFamily.heading,
              fontWeight: 600,
              fontSize: "16px",
              lineHeight: "24px",
              color: colors.mutedForeground,
            }}
          >
            <ShoppingCart size={19.99} color={colors.mutedForeground} strokeWidth={1.67} />
            Tambah ke Keranjang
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
        <div style={{ marginTop: spacing.xl }}>
          <h2
            style={{
              fontFamily: fontFamily.heading,
              fontSize: "24px",
              fontWeight: 700,
              color: colors.foreground,
              margin: `0 0 ${spacing.lg}`,
            }}
          >
            Related Products
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: spacing.lg,
            }}
          >
            {relatedProducts.map((related) => (
              <ProductCard key={related.product_id} product={related} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductDetail;
