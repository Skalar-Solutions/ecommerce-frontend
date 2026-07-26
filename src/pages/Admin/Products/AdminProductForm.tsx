import { useState, type ChangeEvent, type CSSProperties, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { useProducts } from "../../../context/useProducts";
import { colors, fontFamily, radius, spacing } from "../../../styles/theme";
import Button from "../../../components/Button";
import TextInput from "../../../components/TextInput";

const PLACEHOLDER_IMAGE_URL = "https://placehold.co/400x400/e5e7eb/64748b?text=No+Image";
const IMAGE_URL_PATTERN = /^https:\/\/.+\.(jpg|jpeg|png|webp)$/i;

interface ProductFormState {
  name: string;
  price: string;
  category: string;
  description: string;
  stock_qty: string;
  image_url: string;
}

const emptyFormState: ProductFormState = {
  name: "",
  price: "",
  category: "",
  description: "",
  stock_qty: "",
  image_url: "",
};

function validateImageUrl(url: string): string | null {
  if (url.trim() === "") return null;
  if (!IMAGE_URL_PATTERN.test(url.trim())) {
    return "Format URL gambar tidak valid. URL harus menggunakan https:// dan berakhiran .jpg, .jpeg, .png, atau .webp.";
  }
  return null;
}

const labelStyle: CSSProperties = {
  fontFamily: fontFamily.heading,
  fontWeight: 500,
  fontSize: "14px",
  color: colors.foreground,
};

const fieldWrapperStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "6px",
};

const inputStyle: CSSProperties = {
  boxSizing: "border-box",
  width: "100%",
  height: "44px",
  padding: "0 16px",
  border: `1.27px solid ${colors.border}`,
  borderRadius: radius.sm,
  fontFamily: fontFamily.heading,
  fontWeight: 400,
  fontSize: "16px",
  color: colors.foreground,
  outline: "none",
};

const textareaStyle: CSSProperties = {
  ...inputStyle,
  height: "106px",
  padding: "12px 16px",
  resize: "vertical",
};

function AdminProductForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { getProduct, addProduct, updateProduct } = useProducts();
  const existing = id ? getProduct(id) : undefined;
  const isEditing = Boolean(id);

  const [form, setForm] = useState<ProductFormState>(
    existing
      ? {
          name: existing.name,
          price: String(existing.price),
          category: existing.category,
          description: existing.description,
          stock_qty: String(existing.stock_qty),
          image_url: existing.thumbnail_url,
        }
      : emptyFormState
  );
  const [imageUrlError, setImageUrlError] = useState<string | null>(null);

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
    const input = {
      name: form.name,
      price: Number(form.price) || 0,
      category: form.category,
      description: form.description,
      stock_qty: Number(form.stock_qty) || 0,
      thumbnail_url: resolvedImageUrl,
    };

    if (isEditing && id) {
      updateProduct(id, input);
    } else {
      addProduct(input);
    }

    navigate("/admin/products");
  };

  return (
    <div>
      <h1
        style={{
          fontFamily: fontFamily.heading,
          fontWeight: 700,
          fontSize: "24px",
          color: colors.foreground,
          margin: 0,
        }}
      >
        {isEditing ? "Edit Product" : "Add Product"}
      </h1>

      <div style={{ paddingTop: spacing.lg }}>
        <div
          style={{
            maxWidth: "672px",
            padding: spacing.lg,
            backgroundColor: colors.card,
            border: `1.27px solid ${colors.border}`,
            borderRadius: radius.lg,
            boxShadow: "0px 1px 2px rgba(15, 23, 42, 0.05)",
          }}
        >
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: spacing.md }}>
            <TextInput
              label={
                <>
                  Product Name <span style={{ color: colors.dangerForeground }}>*</span>
                </>
              }
              type="text"
              value={form.name}
              onChange={handleFieldChange("name")}
              placeholder="e.g. Premium Wireless Headphones"
              required
            />

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
              <TextInput
                label={
                  <>
                    Price (IDR) <span style={{ color: colors.dangerForeground }}>*</span>
                  </>
                }
                type="number"
                min={0}
                value={form.price}
                onChange={handleFieldChange("price")}
                required
              />
              <TextInput
                label={
                  <>
                    Stock <span style={{ color: colors.dangerForeground }}>*</span>
                  </>
                }
                type="number"
                min={0}
                value={form.stock_qty}
                onChange={handleFieldChange("stock_qty")}
                required
              />
            </div>

            <TextInput
              label="Category"
              type="text"
              value={form.category}
              onChange={handleFieldChange("category")}
              placeholder="e.g. Electronics"
            />

            <div style={fieldWrapperStyle}>
              <label style={labelStyle}>
                Description <span style={{ color: colors.dangerForeground }}>*</span>
              </label>
              <textarea
                value={form.description}
                onChange={handleFieldChange("description")}
                placeholder="Product description..."
                required
                style={textareaStyle}
              />
            </div>

            <TextInput
              label="Image URL"
              type="text"
              value={form.image_url}
              onChange={handleFieldChange("image_url")}
              onBlur={handleImageUrlBlur}
              placeholder="https://..."
              error={imageUrlError ?? undefined}
              style={{ height: "42.5px" }}
            />

            <div style={{ display: "flex", gap: "12px", paddingTop: spacing.sm }}>
              <Button type="submit" variant="primary" style={{ padding: "10px 20px", fontSize: "14px" }}>
                Save Product
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/admin/products")}
                style={{ padding: "10px 20px", fontSize: "14px" }}
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AdminProductForm;
