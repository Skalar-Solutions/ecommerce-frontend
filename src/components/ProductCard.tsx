import type { MouseEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ShoppingCart } from "lucide-react";

import type { Product } from "../types/product";
import { useCart } from "../context/useCart";
import { colors, fontFamily, radius, spacing } from "../styles/theme";
import Badge from "./Badge";

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

interface ProductCardProps {
  product: Product;
}

function ProductCard({ product }: ProductCardProps) {
  const navigate = useNavigate();
  const { addItem } = useCart();
  const isOutOfStock = product.stock_qty === 0;

  const handleQuickAdd = (e: MouseEvent) => {
    e.stopPropagation();
    addItem({
      product_id: product.product_id,
      name: product.name,
      thumbnail_url: product.thumbnail_url,
      price: product.price,
      qty: 1,
    });
  };

  return (
    <div
      onClick={() => navigate(`/product/${product.product_id}`)}
      style={{
        cursor: "pointer",
        backgroundColor: colors.card,
        border: `1px solid ${colors.border}`,
        borderRadius: radius.md,
        overflow: "hidden",
        boxShadow: "0 1px 3px rgba(0, 0, 0, 0.06)",
      }}
    >
      <div style={{ position: "relative" }}>
        <img
          src={product.thumbnail_url}
          alt={product.name}
          style={{
            width: "100%",
            aspectRatio: "1 / 1",
            objectFit: "cover",
            filter: isOutOfStock ? "brightness(0.7)" : "none",
          }}
        />
        {isOutOfStock && (
          <span
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              backgroundColor: "#fff",
              color: colors.foreground,
              padding: "6px 14px",
              borderRadius: radius.pill,
              fontSize: "13px",
              fontWeight: 600,
            }}
          >
            Out of Stock
          </span>
        )}
      </div>

      <div style={{ padding: spacing.md }}>
        <p
          style={{
            margin: 0,
            fontFamily: fontFamily.heading,
            fontWeight: 700,
            color: colors.foreground,
          }}
        >
          {product.name}
        </p>
        <p style={{ margin: `2px 0 ${spacing.sm}`, color: colors.mutedForeground, fontSize: "13px" }}>
          {product.category}
        </p>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: spacing.md,
          }}
        >
          <span style={{ fontWeight: 700, color: colors.primary, fontSize: "16px" }}>
            {formatPrice(product.price)}
          </span>
          <Badge variant={isOutOfStock ? "danger" : "success"}>
            {isOutOfStock ? "Out of Stock" : "In Stock"}
          </Badge>
        </div>

        <div style={{ display: "flex", gap: spacing.xs }}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/product/${product.product_id}`);
            }}
            style={{
              flex: 1,
              padding: "10px",
              backgroundColor: colors.primary,
              color: "#fff",
              border: "none",
              borderRadius: radius.sm,
              fontWeight: 600,
              fontSize: "13px",
              cursor: isOutOfStock ? "not-allowed" : "pointer",
            }}
          >
            Buy Now
          </button>
          <button
            onClick={handleQuickAdd}
            disabled={isOutOfStock}
            style={{
              width: "40px",
              border: `1px solid ${colors.border}`,
              borderRadius: radius.sm,
              backgroundColor: colors.card,
              cursor: isOutOfStock ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            aria-label="Tambah ke keranjang"
          >
            <ShoppingCart size={16} color={colors.primary} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;