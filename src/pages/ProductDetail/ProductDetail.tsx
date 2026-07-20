import { useEffect, useState, type ChangeEvent } from "react";
import { useParams } from "react-router-dom";

import { getProductById } from "../../data/products";
import { useCart } from "../../context/useCart";

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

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

  return (
    <div style={{ display: "flex", gap: "32px", flexWrap: "wrap" }}>
      <div style={{ flex: "1 1 320px" }}>
        <img
          src={product.images[0]}
          alt={product.name}
          style={{ width: "100%", borderRadius: "8px", aspectRatio: "1 / 1", objectFit: "cover" }}
        />
        <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
          {product.images.map((src) => (
            <img
              key={src}
              src={src}
              alt={product.name}
              style={{ width: "64px", height: "64px", borderRadius: "4px", objectFit: "cover" }}
            />
          ))}
        </div>
      </div>

      <div style={{ flex: "1 1 320px" }}>
        <h1 style={{ marginBottom: "8px" }}>{product.name}</h1>
        <p style={{ fontSize: "20px", fontWeight: 600 }}>{formatPrice(product.price)}</p>
        <p style={{ color: "#555" }}>{product.description}</p>

        {isOutOfStock ? (
          <span
            style={{
              display: "inline-block",
              padding: "4px 12px",
              borderRadius: "4px",
              backgroundColor: "#fdecea",
              color: "#b3261e",
              fontWeight: 600,
            }}
          >
            Stok Habis
          </span>
        ) : (
          <p>Stok tersedia: {product.stock_qty}</p>
        )}

        <div style={{ margin: "16px 0" }}>
          <p style={{ marginBottom: "4px" }}>Jumlah</p>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <button onClick={decreaseQty} disabled={isOutOfStock || selectedQty <= 1}>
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
              style={{ width: "48px", textAlign: "center" }}
            />
            <button
              onClick={increaseQty}
              disabled={isOutOfStock || selectedQty >= product.stock_qty}
            >
              +
            </button>
          </div>
        </div>

        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          style={{
            padding: "12px 24px",
            fontSize: "16px",
            cursor: isOutOfStock ? "not-allowed" : "pointer",
          }}
        >
          {isOutOfStock ? "Stok Habis" : "Tambah ke Keranjang"}
        </button>

        {showAddedToast && (
          <p style={{ marginTop: "8px", color: "#1a7d3a", fontWeight: 600 }}>
            ✓ Ditambahkan ke keranjang
          </p>
        )}
      </div>
    </div>
  );
}

export default ProductDetail;