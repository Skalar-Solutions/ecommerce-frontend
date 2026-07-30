import { useState, type ChangeEvent, type CSSProperties, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { useProducts } from "../../../context/useProducts";
import { colors, fontFamily, radius, spacing } from "../../../styles/theme";
import Button from "../../../components/Button";
import TextInput from "../../../components/TextInput";

const PLACEHOLDER_IMAGE_URL = "https://placehold.co/400x400/e5e7eb/64748b?text=No+Image";

const MAX_NAME_LENGTH = 100;
const MAX_CATEGORY_LENGTH = 100;
const MAX_DESCRIPTION_LENGTH = 5000;
const MAX_PRICE = 30_000_000;
const MAX_STOCK = 999;

interface ProductFormState {
  name: string;
  price: string;
  category: string;
  description: string;
  stock_qty: string;
  image_url: string;
}

interface FormErrors {
  name?: string;
  price?: string;
  stock_qty?: string;
  category?: string;
  description?: string;
  image_url?: string;
}

const emptyFormState: ProductFormState = {
  name: "",
  price: "",
  category: "",
  description: "",
  stock_qty: "",
  image_url: "",
};

function validateName(value: string): string | undefined {
  if (!value.trim()) return "Product name is required.";
  if (value.length > MAX_NAME_LENGTH) return "This field can't exceed 100 characters.";
  return undefined;
}

function validateCategory(value: string): string | undefined {
  if (value.length > MAX_CATEGORY_LENGTH) return "This field can't exceed 100 characters.";
  return undefined;
}

function validateDescription(value: string): string | undefined {
  if (!value.trim()) return "Description is required.";
  if (value.length > MAX_DESCRIPTION_LENGTH) return "This field can't exceed 5000 characters.";
  return undefined;
}

function validatePrice(value: string): string | undefined {
  if (!value.trim()) return "Price is required.";
  const num = Number(value);
  if (Number.isNaN(num) || num <= 0) return "Price must be a positive number.";
  if (num > MAX_PRICE) return "Maximum price is Rp30,000,000.";
  return undefined;
}

function validateStock(value: string): string | undefined {
  if (!value.trim()) return "Stock is required.";
  const num = Number(value);
  if (Number.isNaN(num) || num < 0) return "Stock must be zero or a positive number.";
  if (num > MAX_STOCK) return "Maximum Stock is 999.";
  return undefined;
}

function validateImageUrl(url: string): Promise<string | undefined> {
  const trimmed = url.trim();
  if (!trimmed) return Promise.resolve(undefined);

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(undefined);
    img.onerror = () => resolve("This URL is invalid or the image can't be accessed.");
    img.src = trimmed;
  });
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
  const [errors, setErrors] = useState<FormErrors>({});

  const handleFieldChange =
    (field: keyof ProductFormState) =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

  const handleFieldBlur =
    (field: "name" | "category" | "description" | "price" | "stock_qty") => () => {
      const validators: Record<typeof field, (value: string) => string | undefined> = {
        name: validateName,
        category: validateCategory,
        description: validateDescription,
        price: validatePrice,
        stock_qty: validateStock,
      };
      setErrors((prev) => ({ ...prev, [field]: validators[field](form[field]) }));
    };

  const handleImageUrlBlur = async () => {
    const message = await validateImageUrl(form.image_url);
    setErrors((prev) => ({ ...prev, image_url: message }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const nextErrors: FormErrors = {
      name: validateName(form.name),
      category: validateCategory(form.category),
      description: validateDescription(form.description),
      price: validatePrice(form.price),
      stock_qty: validateStock(form.stock_qty),
      image_url: await validateImageUrl(form.image_url),
    };
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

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
          <form onSubmit={handleSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: spacing.md }}>
            <TextInput
              label={
                <>
                  Product Name <span style={{ color: colors.dangerForeground }}>*</span>
                </>
              }
              type="text"
              value={form.name}
              onChange={handleFieldChange("name")}
              onBlur={handleFieldBlur("name")}
              placeholder="e.g. Premium Wireless Headphones"
              error={errors.name}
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
                onBlur={handleFieldBlur("price")}
                error={errors.price}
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
                onBlur={handleFieldBlur("stock_qty")}
                error={errors.stock_qty}
                required
              />
            </div>

            <TextInput
              label="Category"
              type="text"
              value={form.category}
              onChange={handleFieldChange("category")}
              onBlur={handleFieldBlur("category")}
              placeholder="e.g. Electronics"
              error={errors.category}
            />

            <div style={fieldWrapperStyle}>
              <label style={labelStyle}>
                Description <span style={{ color: colors.dangerForeground }}>*</span>
              </label>
              <textarea
                value={form.description}
                onChange={handleFieldChange("description")}
                onBlur={handleFieldBlur("description")}
                placeholder="Product description..."
                required
                style={{
                  ...textareaStyle,
                  border: `1.27px solid ${errors.description ? colors.dangerForeground : colors.border}`,
                }}
              />
              {errors.description && (
                <span style={{ color: colors.dangerForeground, fontSize: "13px", fontWeight: 400 }}>
                  {errors.description}
                </span>
              )}
            </div>

            <TextInput
              label="Image URL"
              type="text"
              value={form.image_url}
              onChange={handleFieldChange("image_url")}
              onBlur={handleImageUrlBlur}
              placeholder="https://..."
              error={errors.image_url}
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
