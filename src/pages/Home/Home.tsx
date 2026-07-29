import { useEffect, useState, type CSSProperties } from "react";
import { Search } from "lucide-react";

import { getProducts, type ProductListItem, type ProductSortOption } from "../../lib/api";
import { colors, fontFamily, radius, spacing } from "../../styles/theme";
import heroBanner from "../../assets/hero-banner.png";
import emptyStateIllustration from "../../assets/empty-state-illustration.svg";
import ProductCard from "../../components/ProductCard";

const PAGE_SIZE = 8;
const DEBOUNCE_MS = 400;

const SORT_OPTIONS: { value: ProductSortOption; label: string }[] = [
  { value: "newest", label: "Terbaru" },
  { value: "oldest", label: "Terlama" },
  { value: "price_asc", label: "Harga Terendah" },
  { value: "price_desc", label: "Harga Tertinggi" },
];

const controlStyle: CSSProperties = {
  padding: "10px 16px",
  borderRadius: radius.pill,
  border: `1px solid ${colors.border}`,
  fontSize: "14px",
  fontFamily: fontFamily.body,
  outline: "none",
};

const pageButtonStyle = (active: boolean): CSSProperties => ({
  padding: "6px 12px",
  borderRadius: "8px",
  border: active ? `1px solid ${colors.primary}` : "1px solid transparent",
  backgroundColor: colors.card,
  color: active ? colors.primary : colors.paginationInactive,
  fontFamily: fontFamily.body,
  fontWeight: 600,
  cursor: "pointer",
  minWidth: "36px",
});

function Home() {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [sortBy, setSortBy] = useState<ProductSortOption>("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchInput), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetching data on query/sort change, this IS the external sync
    setIsLoading(true);
    setLoadError(null);

    getProducts(debouncedQuery, sortBy)
      .then((data) => {
        if (!cancelled) setProducts(data);
      })
      .catch(() => {
        if (!cancelled) setLoadError("Gagal memuat produk. Silakan coba lagi.");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(products.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pageProducts = products.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const goToPage = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
      <h1
        style={{
          fontFamily: fontFamily.heading,
          fontSize: "32px",
          fontWeight: 700,
          color: colors.foreground,
          margin: 0,
        }}
      >
        Our Products
      </h1>
      <p style={{ color: colors.mutedForeground, marginTop: spacing.sm }}>
        Carefully curated, beautifully made.
      </p>

      <div style={{ position: "relative", margin: `${spacing.lg} 0` }}>
        <Search
          size={16}
          color={colors.inputForeground}
          style={{
            position: "absolute",
            left: "16px",
            top: "50%",
            transform: "translateY(-50%)",
            pointerEvents: "none",
          }}
        />
        <input
          type="text"
          placeholder="Search products..."
          value={searchInput}
          onChange={(e) => {
            setSearchInput(e.target.value);
            setCurrentPage(1);
          }}
          style={{ ...controlStyle, width: "100%", paddingLeft: "44px" }}
        />
      </div>

      <img
        src={heroBanner}
        alt="SatuKlik — Belanja Mudah, Hidup Lebih Praktis"
        style={{
          width: "100%",
          borderRadius: radius.md,
          display: "block",
          marginBottom: spacing.xl,
        }}
      />

      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: spacing.md }}>
        <select
          value={sortBy}
          onChange={(e) => {
            setSortBy(e.target.value as ProductSortOption);
            setCurrentPage(1);
          }}
          style={{ ...controlStyle, cursor: "pointer" }}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <p style={{ textAlign: "center", color: colors.mutedForeground, padding: `${spacing.xl} 0` }}>
          Memuat produk...
        </p>
      ) : loadError ? (
        <p style={{ textAlign: "center", color: colors.dangerForeground, padding: `${spacing.xl} 0` }}>
          {loadError}
        </p>
      ) : products.length === 0 ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            padding: `${spacing.xl} 0`,
          }}
        >
          <img
            src={emptyStateIllustration}
            alt=""
            style={{ width: "217px", height: "217px" }}
          />
          <h2
            style={{
              margin: 0,
              marginTop: spacing.sm,
              fontFamily: fontFamily.heading,
              fontWeight: 700,
              fontSize: "25px",
              color: colors.primary,
            }}
          >
            No Products Yet
          </h2>
          <p
            style={{
              margin: 0,
              marginTop: spacing.sm,
              maxWidth: "480px",
              fontFamily: fontFamily.heading,
              fontWeight: 400,
              fontSize: "18px",
              color: colors.mutedForeground,
            }}
          >
            We're working on it. Check back soon for new products.
          </p>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: spacing.lg,
          }}
        >
          {pageProducts.map((product) => (
            <ProductCard key={product.product_id} product={product} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: spacing.xs,
            marginTop: spacing.xl,
          }}
        >
          <button
            onClick={() => goToPage(safePage - 1)}
            disabled={safePage <= 1}
            style={{
              ...pageButtonStyle(false),
              color: safePage <= 1 ? colors.paginationDisabled : colors.paginationInactive,
            }}
          >
            ‹ Previous
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button key={page} onClick={() => goToPage(page)} style={pageButtonStyle(page === safePage)}>
              {page}
            </button>
          ))}
          <button
            onClick={() => goToPage(safePage + 1)}
            disabled={safePage >= totalPages}
            style={{
              ...pageButtonStyle(false),
              color: safePage >= totalPages ? colors.paginationDisabled : "#000000",
              fontWeight: 700,
            }}
          >
            Next ›
          </button>
        </div>
      )}
    </div>
  );
}

export default Home;
