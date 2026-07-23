import { useEffect, useState, type CSSProperties } from "react";
import { useNavigate } from "react-router-dom";

import { filterAndSortProducts, type SortOption } from "../../data/products";
import { colors, fontFamily, radius, spacing } from "../../styles/theme";

const PAGE_SIZE = 8;
const DEBOUNCE_MS = 400;

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "newest", label: "Terbaru" },
  { value: "oldest", label: "Terlama" },
  { value: "price_asc", label: "Harga Terendah" },
  { value: "price_desc", label: "Harga Tertinggi" },
];

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

const controlStyle: CSSProperties = {
  padding: "10px 16px",
  borderRadius: radius.pill,
  border: `1px solid ${colors.border}`,
  fontSize: "14px",
  fontFamily: fontFamily.body,
  outline: "none",
};

function Home() {
  const navigate = useNavigate();

  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [appliedFilters, setAppliedFilters] = useState({
    query: "",
    sortBy: "newest" as SortOption,
  });

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchInput), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchInput]);

  if (appliedFilters.query !== debouncedQuery || appliedFilters.sortBy !== sortBy) {
    setAppliedFilters({ query: debouncedQuery, sortBy });
    setVisibleCount(PAGE_SIZE);
  }

  const products = filterAndSortProducts(debouncedQuery, sortBy);
  const visibleProducts = products.slice(0, visibleCount);
  const hasMore = visibleCount < products.length;

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
      <h1
        style={{
          fontFamily: fontFamily.heading,
          fontSize: "32px",
          fontWeight: 700,
          color: colors.textPrimary,
          margin: 0,
        }}
      >
        Our Products
      </h1>
      <p style={{ color: colors.textSecondary, marginTop: spacing.sm }}>
        Carefully curated, beautifully made.
      </p>

      <div style={{ display: "flex", gap: spacing.md, flexWrap: "wrap", margin: `${spacing.lg} 0` }}>
        <input
          type="text"
          placeholder="Cari produk..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          style={{ ...controlStyle, flex: 1, minWidth: "240px" }}
        />
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          style={{ ...controlStyle, cursor: "pointer" }}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {products.length === 0 ? (
        <p style={{ color: colors.textSecondary }}>Produk tidak ditemukan.</p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
            gap: spacing.lg,
          }}
        >
          {visibleProducts.map((product) => (
            <div
              key={product.product_id}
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
              <img
                src={product.thumbnail_url}
                alt={product.name}
                style={{ width: "100%", aspectRatio: "1 / 1", objectFit: "cover" }}
              />
              <div style={{ padding: spacing.md }}>
                <p style={{ margin: 0, fontWeight: 600, color: colors.textPrimary }}>
                  {product.name}
                </p>
                <p
                  style={{
                    margin: `${spacing.sm} 0 0`,
                    fontWeight: 700,
                    color: colors.primary,
                    fontSize: "18px",
                  }}
                >
                  {formatPrice(product.price)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {hasMore && (
        <div style={{ textAlign: "center", marginTop: spacing.xl }}>
          <button
            onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            style={{
              padding: "10px 24px",
              borderRadius: radius.sm,
              border: `1px solid ${colors.primary}`,
              backgroundColor: colors.card,
              color: colors.primary,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Muat Lebih Banyak
          </button>
        </div>
      )}
    </div>
  );
}

export default Home;