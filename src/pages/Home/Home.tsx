import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { filterAndSortProducts, type SortOption } from "../../data/products";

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
    <div>
      <h1>Produk Kami</h1>

      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "16px" }}>
        <input
          type="text"
          placeholder="Cari produk..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          style={{ padding: "8px 12px", minWidth: "220px" }}
        />
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          style={{ padding: "8px 12px" }}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {products.length === 0 ? (
        <p>Produk tidak ditemukan.</p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
            gap: "16px",
          }}
        >
          {visibleProducts.map((product) => (
            <div
              key={product.product_id}
              onClick={() => navigate(`/product/${product.product_id}`)}
              style={{
                cursor: "pointer",
                border: "1px solid #e0e0e0",
                borderRadius: "8px",
                overflow: "hidden",
              }}
            >
              <img
                src={product.thumbnail_url}
                alt={product.name}
                style={{ width: "100%", aspectRatio: "1 / 1", objectFit: "cover" }}
              />
              <div style={{ padding: "12px" }}>
                <p style={{ margin: 0, fontWeight: 600 }}>{product.name}</p>
                <p style={{ margin: "4px 0 0", color: "#555" }}>
                  {formatPrice(product.price)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {hasMore && (
        <div style={{ textAlign: "center", marginTop: "24px" }}>
          <button onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}>
            Muat Lebih Banyak
          </button>
        </div>
      )}
    </div>
  );
}

export default Home;