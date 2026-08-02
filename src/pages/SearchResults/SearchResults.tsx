import { useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search, ArrowUpDown, ChevronDown } from "lucide-react";

import { getProducts, type ProductListItem, type ProductSortOption } from "../../lib/api";
import { colors, fontFamily, radius, spacing } from "../../styles/theme";
import emptyStateIllustration from "../../assets/empty-state-illustration.svg";
import ProductCard from "../../components/ProductCard";
import Pagination from "../../components/Pagination";

const PAGE_SIZE = 8;

type SortSelection = "none" | ProductSortOption;

const SORT_OPTIONS: { value: SortSelection; label: string }[] = [
  { value: "none", label: "None" },
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "price_asc", label: "Lowest Price" },
  { value: "price_desc", label: "Highest Price" },
];

const controlStyle: CSSProperties = {
  padding: "10px 16px",
  borderRadius: radius.pill,
  border: `1px solid ${colors.border}`,
  fontSize: "14px",
  fontFamily: fontFamily.body,
  outline: "none",
};

function SearchResults() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q")?.trim() ?? "";

  const [searchInput, setSearchInput] = useState(query);
  const [sortBy, setSortBy] = useState<SortSelection>("newest");
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!query) {
      navigate("/", { replace: true });
    }
  }, [query, navigate]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing input field with the URL's q param (e.g. browser back/forward), this IS the external sync
    setSearchInput(query);
  }, [query]);

  useEffect(() => {
    if (!query) return;
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetching search results on query/sort change, this IS the external sync
    setIsLoading(true);
    setLoadError(null);
    setCurrentPage(1);

    getProducts(query, sortBy === "none" ? undefined : sortBy)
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
  }, [query, sortBy]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    if (!trimmed) return;
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const totalPages = Math.max(1, Math.ceil(products.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pageProducts = products.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const goToPage = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!query) return null;

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ display: "flex", gap: spacing.md, marginBottom: spacing.xl }}>
        <form onSubmit={handleSearchSubmit} style={{ position: "relative", flex: 1 }}>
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
            onChange={(e) => setSearchInput(e.target.value)}
            style={{ ...controlStyle, width: "100%", boxSizing: "border-box", paddingLeft: "44px" }}
          />
        </form>

        <div style={{ position: "relative", width: "174.82px", flexShrink: 0 }}>
          <button
            onClick={() => setIsSortOpen((prev) => !prev)}
            style={{
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
              width: "100%",
              height: "40px",
              padding: "0 12px",
              gap: "8px",
              backgroundColor: colors.card,
              border: `1.2679px solid ${colors.border}`,
              borderRadius: "14px",
              outline: "none",
              cursor: "pointer",
            }}
          >
            <ArrowUpDown size={13.99} color={colors.mutedForeground} strokeWidth={1.5} />
            <span
              style={{
                flex: 1,
                textAlign: "left",
                fontFamily: fontFamily.heading,
                fontWeight: 400,
                fontSize: "14px",
                lineHeight: "21px",
                color: colors.mutedForeground,
              }}
            >
              Sort by
            </span>
            <ChevronDown size={13} color={colors.inputForeground} strokeWidth={1.083} />
          </button>

          {isSortOpen && (
            <>
              <div onClick={() => setIsSortOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 10 }} />
              <div
                style={{
                  boxSizing: "border-box",
                  position: "absolute",
                  top: "56px",
                  left: 0,
                  width: "100%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                  justifyContent: "center",
                  padding: "8px 12px",
                  gap: "8px",
                  backgroundColor: colors.card,
                  border: `1.2679px solid ${colors.border}`,
                  borderRadius: "14px",
                  zIndex: 20,
                }}
              >
                {SORT_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => {
                      setSortBy(option.value);
                      setIsSortOpen(false);
                    }}
                    style={{
                      alignSelf: "stretch",
                      background: "none",
                      border: "none",
                      padding: 0,
                      textAlign: "left",
                      fontFamily: fontFamily.heading,
                      fontWeight: 400,
                      fontSize: "14px",
                      lineHeight: "21px",
                      color: colors.mutedForeground,
                      cursor: "pointer",
                    }}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <h1
        style={{
          fontFamily: fontFamily.heading,
          fontSize: "32px",
          fontWeight: 700,
          color: colors.foreground,
          margin: 0,
        }}
      >
        Here's what we found for {query}
      </h1>
      <p style={{ color: colors.mutedForeground, marginTop: spacing.sm, marginBottom: spacing.xl }}>
        {isLoading ? "Searching..." : `Showing ${products.length} matching results`}
      </p>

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
          <img src={emptyStateIllustration} alt="" style={{ width: "217px", height: "217px" }} />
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
            No Matching Products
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
            We couldn't find anything for "{query}". Try a different keyword.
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

      <Pagination currentPage={safePage} totalPages={totalPages} onPageChange={goToPage} />
    </div>
  );
}

export default SearchResults;
