import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";

import { getProductById } from "../../data/products";

interface CheckoutLocationState {
  product_id: string;
  selected_qty: number;
}

interface ShippingForm {
  full_name: string;
  phone_number: string;
  shipping_address: string;
  city: string;
  postal_code: string;
}

const emptyForm: ShippingForm = {
  full_name: "",
  phone_number: "",
  shipping_address: "",
  city: "",
  postal_code: "",
};

// Login Google belum full flow (SKA-38/Sprint 2) — email di-mock dulu, nanti diganti data dari /auth/me
const MOCK_USER_EMAIL = "buyer@example.com";

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

function Checkout() {
  const location = useLocation();
  const state = location.state as CheckoutLocationState | null;
  const product = state ? getProductById(state.product_id) : undefined;

  const [form, setForm] = useState<ShippingForm>(emptyForm);

  if (!state || !product) {
    return (
      <div>
        <h1>Checkout</h1>
        <p>Belum ada produk yang dipilih. Silakan pilih produk terlebih dahulu.</p>
        <Link to="/">Kembali ke Beranda</Link>
      </div>
    );
  }

  const subtotal = product.price * state.selected_qty;
  const isFormValid = Object.values(form).every((value) => value.trim() !== "");

  const handleFieldChange =
    (field: keyof ShippingForm) => (e: ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

  const handlePayNow = (e: FormEvent) => {
    e.preventDefault();
    console.log("checkout payload (belum wired ke BE)", {
      product_id: product.product_id,
      selected_qty: state.selected_qty,
      shipping: form,
    });
  };

  const labelStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  };
  const inputStyle: React.CSSProperties = { width: "100%", padding: "8px" };

  return (
    <form onSubmit={handlePayNow} style={{ maxWidth: "480px" }}>
      <h1>Checkout</h1>

      <section style={{ marginBottom: "24px" }}>
        <h2>Ringkasan Pesanan</h2>
        <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
          <img
            src={product.thumbnail_url}
            alt={product.name}
            style={{ width: "72px", height: "72px", borderRadius: "8px", objectFit: "cover" }}
          />
          <div>
            <p style={{ margin: 0, fontWeight: 600 }}>{product.name}</p>
            <p style={{ margin: "4px 0 0", color: "#555" }}>
              {state.selected_qty} x {formatPrice(product.price)}
            </p>
          </div>
          <div style={{ marginLeft: "auto", fontWeight: 600 }}>{formatPrice(subtotal)}</div>
        </div>
      </section>

      <section style={{ marginBottom: "24px" }}>
        <h2>Data Pengiriman</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <label style={labelStyle}>
            Email
            <input type="email" value={MOCK_USER_EMAIL} readOnly style={{ ...inputStyle, backgroundColor: "#f5f5f5" }} />
          </label>
          <label style={labelStyle}>
            Nama Lengkap
            <input
              type="text"
              value={form.full_name}
              onChange={handleFieldChange("full_name")}
              style={inputStyle}
            />
          </label>
          <label style={labelStyle}>
            No. HP
            <input
              type="tel"
              value={form.phone_number}
              onChange={handleFieldChange("phone_number")}
              style={inputStyle}
            />
          </label>
          <label style={labelStyle}>
            Alamat Lengkap
            <input
              type="text"
              value={form.shipping_address}
              onChange={handleFieldChange("shipping_address")}
              style={inputStyle}
            />
          </label>
          <label style={labelStyle}>
            Kota
            <input
              type="text"
              value={form.city}
              onChange={handleFieldChange("city")}
              style={inputStyle}
            />
          </label>
          <label style={labelStyle}>
            Kode Pos
            <input
              type="text"
              value={form.postal_code}
              onChange={handleFieldChange("postal_code")}
              style={inputStyle}
            />
          </label>
        </div>
      </section>

      <button
        type="submit"
        disabled={!isFormValid}
        style={{
          padding: "12px 24px",
          fontSize: "16px",
          cursor: isFormValid ? "pointer" : "not-allowed",
        }}
      >
        Bayar Sekarang
      </button>
    </form>
  );
}

export default Checkout;