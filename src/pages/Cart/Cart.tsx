import { Link, useNavigate } from "react-router-dom";

import { getProductById } from "../../data/products";
import { useCart } from "../../context/useCart";
import { useAuth } from "../../context/useAuth";

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

function Cart() {
  const navigate = useNavigate();
  const { items, updateQty, removeItem, totalPrice } = useCart();
  const { isLoggedIn } = useAuth();

  if (items.length === 0) {
    return (
      <div>
        <h1>Keranjang</h1>
        <p>Keranjang kosong.</p>
        <Link to="/">Kembali ke Product List</Link>
      </div>
    );
  }

  const handleDecrease = (productId: string, currentQty: number) => {
    updateQty(productId, Math.max(1, currentQty - 1));
  };

  const handleIncrease = (productId: string, currentQty: number, stockQty: number) => {
    updateQty(productId, Math.min(stockQty, currentQty + 1));
  };

  const handleCheckout = () => {
    if (!isLoggedIn) {
      navigate("/login", { state: { redirectTo: "/checkout" } });
      return;
    }
    navigate("/checkout");
  };

  return (
    <div style={{ maxWidth: "600px" }}>
      <h1>Keranjang</h1>

      {items.map((item) => {
        const product = getProductById(item.product_id);
        const stockQty = product?.stock_qty ?? item.qty;
        const subtotal = item.price * item.qty;

        return (
          <div
            key={item.product_id}
            style={{
              display: "flex",
              gap: "16px",
              alignItems: "center",
              padding: "12px 0",
              borderBottom: "1px solid #e0e0e0",
            }}
          >
            <img
              src={item.thumbnail_url}
              alt={item.name}
              style={{ width: "64px", height: "64px", borderRadius: "8px", objectFit: "cover" }}
            />
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontWeight: 600 }}>{item.name}</p>
              <p style={{ margin: "4px 0", color: "#555" }}>{formatPrice(item.price)}</p>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <button
                  onClick={() => handleDecrease(item.product_id, item.qty)}
                  disabled={item.qty <= 1}
                >
                  -
                </button>
                <span>{item.qty}</span>
                <button
                  onClick={() => handleIncrease(item.product_id, item.qty, stockQty)}
                  disabled={item.qty >= stockQty}
                >
                  +
                </button>
                <button
                  onClick={() => removeItem(item.product_id)}
                  style={{ marginLeft: "16px", color: "#b3261e" }}
                >
                  Hapus
                </button>
              </div>
            </div>
            <div style={{ fontWeight: 600 }}>{formatPrice(subtotal)}</div>
          </div>
        );
      })}

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontWeight: 700,
          fontSize: "18px",
          margin: "16px 0",
        }}
      >
        <span>Grand Total</span>
        <span>{formatPrice(totalPrice)}</span>
      </div>

      <button onClick={handleCheckout} style={{ padding: "12px 24px", fontSize: "16px" }}>
        Checkout
      </button>
    </div>
  );
}

export default Cart;