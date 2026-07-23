import { useState, type ChangeEvent, type FormEvent } from "react";
import { Navigate } from "react-router-dom";

import { useCart } from "../../context/useCart";
import { useAuth } from "../../context/useAuth";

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

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

function Checkout() {
  const { items, totalPrice } = useCart();
  const { email } = useAuth();

  const [form, setForm] = useState<ShippingForm>(emptyForm);

  if (items.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  const isFormValid = Object.values(form).every((value) => value.trim() !== "");

  const handleFieldChange =
    (field: keyof ShippingForm) => (e: ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

  const handlePayNow = (e: FormEvent) => {
    e.preventDefault();
    console.log("checkout payload (belum wired ke BE)", {
      items: items.map((item) => ({ product_id: item.product_id, qty: item.qty })),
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
        {items.map((item) => (
          <div
            key={item.product_id}
            style={{ display: "flex", gap: "16px", alignItems: "center", marginBottom: "8px" }}
          >
            <img
              src={item.thumbnail_url}
              alt={item.name}
              style={{ width: "56px", height: "56px", borderRadius: "8px", objectFit: "cover" }}
            />
            <div>
              <p style={{ margin: 0, fontWeight: 600 }}>{item.name}</p>
              <p style={{ margin: "4px 0 0", color: "#555" }}>
                {item.qty} x {formatPrice(item.price)}
              </p>
            </div>
            <div style={{ marginLeft: "auto", fontWeight: 600 }}>
              {formatPrice(item.price * item.qty)}
            </div>
          </div>
        ))}
        <div style={{ textAlign: "right", fontWeight: 700, marginTop: "8px" }}>
          Grand Total: {formatPrice(totalPrice)}
        </div>
      </section>

      <section style={{ marginBottom: "24px" }}>
        <h2>Data Pengiriman</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <label style={labelStyle}>
            Email
            <input
              type="email"
              value={email ?? ""}
              readOnly
              style={{ ...inputStyle, backgroundColor: "#f5f5f5" }}
            />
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