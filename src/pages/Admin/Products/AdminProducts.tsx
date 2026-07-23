import { useState, type ChangeEvent, type CSSProperties, type FormEvent } from "react";

import { products as initialProducts } from "../../../data/products";
import type { Product } from "../../../types/product";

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

const thStyle: CSSProperties = { textAlign: "left", borderBottom: "1px solid #ccc", padding: "8px" };
const tdStyle: CSSProperties = { borderBottom: "1px solid #eee", padding: "8px" };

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
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <h1>Product Management</h1>
        <button onClick={openAddForm}>Tambah Produk</button>
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={thStyle}>Nama</th>
            <th style={thStyle}>Harga</th>
            <th style={thStyle}>Stok</th>
            <th style={thStyle}>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.product_id}>
              <td style={tdStyle}>{product.name}</td>
              <td style={tdStyle}>{formatPrice(product.price)}</td>
              <td style={tdStyle}>{product.stock_qty}</td>
              <td style={tdStyle}>
                <button onClick={() => openEditForm(product)}>Edit</button>{" "}
                <button onClick={() => setDeleteTarget(product)}>Hapus</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          style={{ marginTop: "24px", border: "1px solid #ccc", padding: "16px", maxWidth: "400px" }}
        >
          <h2>{editingId ? "Edit Produk" : "Tambah Produk"}</h2>

          <div style={{ marginBottom: "12px" }}>
            <label>Nama</label>
            <br />
            <input type="text" value={form.name} onChange={handleFieldChange("name")} required />
          </div>

          <div style={{ marginBottom: "12px" }}>
            <label>Harga</label>
            <br />
            <input type="number" min={0} value={form.price} onChange={handleFieldChange("price")} required />
          </div>

          <div style={{ marginBottom: "12px" }}>
            <label>Deskripsi</label>
            <br />
            <textarea value={form.description} onChange={handleFieldChange("description")} required />
          </div>

          <div style={{ marginBottom: "12px" }}>
            <label>Stok</label>
            <br />
            <input type="number" min={0} value={form.stock_qty} onChange={handleFieldChange("stock_qty")} required />
          </div>

          <div style={{ marginBottom: "12px" }}>
            <label>URL Gambar (opsional)</label>
            <br />
            <input
              type="text"
              value={form.image_url}
              onChange={handleFieldChange("image_url")}
              onBlur={handleImageUrlBlur}
              placeholder="https://contoh.com/gambar.jpg"
            />
            {imageUrlError && <p style={{ color: "red", fontSize: "13px" }}>{imageUrlError}</p>}
          </div>

          <button type="submit">Simpan</button>{" "}
          <button type="button" onClick={closeForm}>
            Batal
          </button>
        </form>
      )}

      {deleteTarget && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ backgroundColor: "#fff", padding: "24px", borderRadius: "4px", maxWidth: "320px" }}>
            <p>Yakin hapus "{deleteTarget.name}"?</p>
            <button onClick={handleDeleteConfirm}>Ya, Hapus</button>{" "}
            <button onClick={() => setDeleteTarget(null)}>Batal</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminProducts;