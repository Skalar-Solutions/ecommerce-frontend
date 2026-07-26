import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { products } from "../../data/products";

const PAGE_SIZE = 8;

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

function Home() {
  const navigate = useNavigate();
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const visibleProducts = products.slice(0, visibleCount);
  const hasMore = visibleCount < products.length;

  return (
    <div>
      <h1>Produk Kami</h1>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
          gap: "16px",
          marginTop: "16px",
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