import { useState, type ChangeEvent, type CSSProperties, type FormEvent } from "react";

import { products as initialProducts } from "../../../data/products";
import type { Product } from "../../../types/product";
import { colors, fontFamily, radius, spacing } from "../../../styles/theme";

const PLACEHOLDER_IMAGE_URL = "https://placehold.co/400x400/e5e7eb/64748b?text=No+Image";
const IMAGE_URL_PATTERN = /^https:\/\/.+\.(jpg|jpeg|png|webp)$/i;

interface ProductFormState {
  name: string;
  price: string;
  description: string;
  stock_qty: string;
  image_url: string;
}

const emptyFormState: ProductFormState = {
  name: "",
  price: "",
  description: "",
  stock_qty: "",
  image_url: "",
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

function validateImageUrl(url: string): string | null {
  if (url.trim() === "") return null;
  if (!IMAGE_URL_PATTERN.test(url.trim())) {
    return "Format URL gambar tidak valid. URL harus menggunakan https:// dan berakhiran .jpg, .jpeg, .png, atau .webp.";
  }
  return null;
}

const cardStyle: CSSProperties = {
  backgroundColor: colors.card,
  border: `1px solid ${colors.border}`,
  borderRadius: radius.md,
};

const thStyle: CSSProperties = {
  textAlign: "left",
  padding: spacing.md,
  fontSize: "13px",
  color: colors.textSecondary,
  borderBottom: `1px solid ${colors.border}`,
};

const tdStyle: CSSProperties = {
  padding: spacing.md,
  borderBottom: `1px solid ${colors.border}`,
};

const labelStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: spacing.xs,
  fontWeight: 600,
  color: colors.textPrimary,
  fontSize: "14px",
};

const inputStyle: CSSProperties = {
  padding: "10px 12px",
  borderRadius: radius.sm,
  border: `1px solid ${colors.border}`,
  fontFamily: fontFamily.body,
  fontSize: "14px",
};

function AdminProducts() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(emptyFormState);
  const [imageUrlError, setImageUrlError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyFormState);
    setImageUrlError(null);
    setIsFormOpen(true);
  };

  const openEditForm = (product: Product) => {
    setEditingId(product.product_id);
    setForm({
      name: product.name,
      price: String(product.price),
      description: product.description,
      stock_qty: String(product.stock_qty),
      image_url: product.thumbnail_url,
    });
    setImageUrlError(null);
    setIsFormOpen(true);
  };

  const closeForm = () => setIsFormOpen(false);

  const handleFieldChange =
    (field: keyof ProductFormState) =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

  const handleImageUrlBlur = () => {
    setImageUrlError(validateImageUrl(form.image_url));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const error = validateImageUrl(form.image_url);
    if (error) {
      setImageUrlError(error);
      return;
    }

    const resolvedImageUrl = form.image_url.trim() || PLACEHOLDER_IMAGE_URL;

    if (editingId) {
      setProducts((prev) =>
        prev.map((product) =>
          product.product_id === editingId
            ? {
                ...product,
                name: form.name,
                price: Number(form.price) || 0,
                description: form.description,
                stock_qty: Number(form.stock_qty) || 0,
                thumbnail_url: resolvedImageUrl,
                images: [resolvedImageUrl],
              }
            : product
        )
      );
    } else {
      const newProduct: Product = {
        product_id: `local-${Date.now()}`,
        name: form.name,
        price: Number(form.price) || 0,
        description: form.description,
        stock_qty: Number(form.stock_qty) || 0,
        thumbnail_url: resolvedImageUrl,
        images: [resolvedImageUrl],
        created_at: new Date().toISOString().slice(0, 10),
      };
      setProducts((prev) => [newProduct, ...prev]);
    }

    setIsFormOpen(false);
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    setProducts((prev) => prev.filter((product) => product.product_id !== deleteTarget.product_id));
    setDeleteTarget(null);
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: spacing.lg,
        }}
      >
        <h1 style={{ fontFamily: fontFamily.heading, color: colors.textPrimary, margin: 0 }}>
          Product Management
        </h1>
        <button
          onClick={openAddForm}
          style={{
            padding: "10px 20px",
            backgroundColor: colors.primary,
            color: "#fff",
            border: "none",
            borderRadius: radius.sm,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          + Add Product
        </button>
      </div>

      <div style={cardStyle}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={thStyle}>PRODUCT</th>
              <th style={thStyle}>PRICE</th>
              <th style={thStyle}>STOCK</th>
              <th style={thStyle}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const isOutOfStock = product.stock_qty === 0;
              return (
                <tr key={product.product_id}>
                  <td style={tdStyle}>
                    <div style={{ display: "flex", alignItems: "center", gap: spacing.sm }}>
                      <img
                        src={product.thumbnail_url}
                        alt={product.name}
                        style={{ width: "40px", height: "40px", borderRadius: radius.sm, objectFit: "cover" }}
                      />
                      <span style={{ fontWeight: 600, color: colors.textPrimary }}>{product.name}</span>
                    </div>
                  </td>
                  <td style={{ ...tdStyle, fontWeight: 700, color: colors.primary }}>
                    {formatPrice(product.price)}
                  </td>
                  <td style={tdStyle}>
                    <span
                      style={{
                        padding: "2px 10px",
                        borderRadius: radius.pill,
                        fontSize: "13px",
                        fontWeight: 600,
                        backgroundColor: isOutOfStock ? colors.dangerBg : colors.successBg,
                        color: isOutOfStock ? colors.danger : colors.success,
                      }}
                    >
                      {isOutOfStock ? "Out of Stock" : "In Stock"}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    <button
                      onClick={() => openEditForm(product)}
                      style={{
                        border: "none",
                        background: "none",
                        color: colors.primary,
                        cursor: "pointer",
                        fontWeight: 600,
                        marginRight: spacing.md,
                      }}
                    >
                      ✎ Edit
                    </button>
                    <button
                      onClick={() => setDeleteTarget(product)}
                      style={{
                        border: "none",
                        background: "none",
                        color: colors.danger,
                        cursor: "pointer",
                        fontWeight: 600,
                      }}
                    >
                      🗑 Hapus
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {isFormOpen && (
        <div style={{ ...cardStyle, padding: spacing.lg, marginTop: spacing.lg, maxWidth: "480px" }}>
          <h2 style={{ fontFamily: fontFamily.heading, marginTop: 0, color: colors.textPrimary }}>
            {editingId ? "Edit Product" : "Add Product"}
          </h2>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: spacing.md }}>
            <label style={labelStyle}>
              Product Name *
              <input
                type="text"
                value={form.name}
                onChange={handleFieldChange("name")}
                placeholder="e.g. Premium Wireless Headphones"
                required
                style={inputStyle}
              />
            </label>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: spacing.md }}>
              <label style={labelStyle}>
                Price (IDR) *
                <input
                  type="number"
                  min={0}
                  value={form.price}
                  onChange={handleFieldChange("price")}
                  required
                  style={inputStyle}
                />
              </label>
              <label style={labelStyle}>
                Stock *
                <input
                  type="number"
                  min={0}
                  value={form.stock_qty}
                  onChange={handleFieldChange("stock_qty")}
                  required
                  style={inputStyle}
                />
              </label>
            </div>

            <label style={labelStyle}>
              Description *
              <textarea
                value={form.description}
                onChange={handleFieldChange("description")}
                placeholder="Product description..."
                required
                style={{ ...inputStyle, minHeight: "80px", fontFamily: fontFamily.body }}
              />
            </label>

            <label style={labelStyle}>
              Image URL
              <input
                type="text"
                value={form.image_url}
                onChange={handleFieldChange("image_url")}
                onBlur={handleImageUrlBlur}
                placeholder="https://..."
                style={{
                  ...inputStyle,
                  border: imageUrlError ? `1px solid ${colors.danger}` : inputStyle.border,
                }}
              />
              {imageUrlError && (
                <span style={{ color: colors.danger, fontSize: "13px", fontWeight: 400 }}>
                  {imageUrlError}
                </span>
              )}
            </label>

            <div style={{ display: "flex", gap: spacing.sm, marginTop: spacing.sm }}>
              <button
                type="submit"
                style={{
                  padding: "10px 24px",
                  backgroundColor: colors.primary,
                  color: "#fff",
                  border: "none",
                  borderRadius: radius.sm,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Save Product
              </button>
              <button
                type="button"
                onClick={closeForm}
                style={{
                  padding: "10px 24px",
                  backgroundColor: colors.card,
                  color: colors.textPrimary,
                  border: `1px solid ${colors.border}`,
                  borderRadius: radius.sm,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {deleteTarget && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(15, 23, 42, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ ...cardStyle, padding: spacing.xl, maxWidth: "360px", textAlign: "center" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                margin: `0 auto ${spacing.md}`,
                borderRadius: "50%",
                backgroundColor: colors.dangerBg,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "22px",
              }}
            >
              🗑
            </div>
            <h3 style={{ margin: 0, color: colors.textPrimary }}>Delete Product</h3>
            <p style={{ color: colors.textSecondary, fontSize: "14px" }}>
              Are you sure you want to delete <strong>“{deleteTarget.name}”</strong>? This action
              cannot be undone.
            </p>
            <div style={{ display: "flex", gap: spacing.sm, justifyContent: "center" }}>
              <button
                onClick={() => setDeleteTarget(null)}
                style={{
                  padding: "10px 24px",
                  backgroundColor: colors.card,
                  color: colors.textPrimary,
                  border: `1px solid ${colors.border}`,
                  borderRadius: radius.sm,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                style={{
                  padding: "10px 24px",
                  backgroundColor: colors.danger,
                  color: "#fff",
                  border: "none",
                  borderRadius: radius.sm,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminProducts;