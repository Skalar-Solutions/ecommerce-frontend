import { useEffect, useState, type ChangeEvent, type CSSProperties, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ApiError,
  createAdminProduct,
  getAdminProducts,
  updateAdminProduct,
  type AdminProductWritePayload,
} from "../../../lib/api";
import { colors, fontFamily, radius, spacing } from "../../../styles/theme";
import Button from "../../../components/Button";
import TextInput from "../../../components/TextInput";

const MAX_NAME_LENGTH = 100;
const MAX_DESCRIPTION_LENGTH = 5000;
const MAX_PRICE = 30_000_000;
const MAX_STOCK = 999;

// Sinkron sama regex + pesan di backend (domain/product/service.go ErrInvalidImageURL)
// biar error client-side dan server-side konsisten, sesuai task SKA-56.
const IMAGE_URL_PATTERN = /^https:\/\/.*\.(jpg|jpeg|png|webp)$/;
const IMAGE_URL_ERROR_MESSAGE =
  "Format URL gambar tidak valid. Harus https:// dan berakhiran .jpg/.jpeg/.png/.webp";

interface ProductFormState {
  name: string;
  price: string;
  description: string;
  stock_qty: string;
  image_url: string;
  category: string;
}

interface FormErrors {
  name?: string;
  price?: string;
  stock_qty?: string;
  description?: string;
  image_url?: string;
}

const emptyFormState: ProductFormState = {
  name: "",
  price: "",
  description: "",
  stock_qty: "",
  image_url: "",
  category: "",
};

function validateName(value: string): string | undefined {
  if (!value.trim()) return "Product name is required.";
  if (value.length > MAX_NAME_LENGTH) return "This field can't exceed 100 characters.";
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

function validateImageUrl(url: string): string | undefined {
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (!IMAGE_URL_PATTERN.test(trimmed)) return IMAGE_URL_ERROR_MESSAGE;
  return undefined;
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
  const isEditing = Boolean(id);

  const [form, setForm] = useState<ProductFormState>(emptyFormState);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoadingExisting, setIsLoadingExisting] = useState(isEditing);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetching the product to edit on mount, this IS the external sync
    setIsLoadingExisting(true);
    setLoadError(null);

    // Gak ada GET /admin/products/:id tersendiri di API contract sekarang -
    // list-nya kecil (dummy data), jadi ambil semua terus cari by id di client
    // daripada nambah endpoint baru cuma buat prefill form.
    getAdminProducts()
      .then((products) => {
        if (cancelled) return;
        const existing = products.find((p) => p.product_id === id);
        if (!existing) {
          setLoadError("Produk tidak ditemukan.");
          return;
        }
        setForm({
          name: existing.name,
          price: String(existing.price),
          description: existing.description,
          stock_qty: String(existing.stock_qty),
          image_url: existing.image_url ?? "",
          category: existing.category ?? "",
        });
      })
      .catch((error) => {
        if (cancelled) return;
        setLoadError(error instanceof ApiError ? error.message : "Gagal memuat data produk.");
      })
      .finally(() => {
        if (!cancelled) setIsLoadingExisting(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleFieldChange =
    (field: keyof ProductFormState) =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

  const handleFieldBlur =
    (field: "name" | "description" | "price" | "stock_qty" | "image_url") => () => {
      const validators: Record<typeof field, (value: string) => string | undefined> = {
        name: validateName,
        description: validateDescription,
        price: validatePrice,
        stock_qty: validateStock,
        image_url: validateImageUrl,
      };
      setErrors((prev) => ({ ...prev, [field]: validators[field](form[field]) }));
    };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const nextErrors: FormErrors = {
      name: validateName(form.name),
      description: validateDescription(form.description),
      price: validatePrice(form.price),
      stock_qty: validateStock(form.stock_qty),
      image_url: validateImageUrl(form.image_url),
    };
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    const trimmedImageUrl = form.image_url.trim();
    const trimmedCategory = form.category.trim();
    const payload: AdminProductWritePayload = {
      name: form.name,
      price: Number(form.price) || 0,
      description: form.description,
      stock_qty: Number(form.stock_qty) || 0,
      image_url: trimmedImageUrl || null,
      category: trimmedCategory || null,
    };

    setSubmitError(null);
    setIsSubmitting(true);
    try {
      if (isEditing && id) {
        await updateAdminProduct(id, payload);
      } else {
        await createAdminProduct(payload);
      }
      navigate("/admin/products");
    } catch (error) {
      if (error instanceof ApiError && error.message) {
        setSubmitError(error.message);
      } else {
        setSubmitError("Gagal menyimpan produk. Silakan coba lagi.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingExisting) {
    return (
      <p style={{ textAlign: "center", color: colors.mutedForeground, padding: spacing.xl }}>
        Memuat produk...
      </p>
    );
  }

  if (loadError) {
    return (
      <p style={{ textAlign: "center", color: colors.dangerForeground, padding: spacing.xl }}>
        {loadError}
      </p>
    );
  }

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

            <TextInput
              label="Category"
              type="text"
              value={form.category}
              onChange={handleFieldChange("category")}
              placeholder="e.g. Electronics, Apparel, Accessories"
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
              onBlur={handleFieldBlur("image_url")}
              placeholder="https://..."
              error={errors.image_url}
              style={{ height: "42.5px" }}
            />

            {submitError && (
              <p
                style={{
                  margin: 0,
                  padding: spacing.sm,
                  backgroundColor: "#FEF2F2",
                  color: colors.dangerForeground,
                  borderRadius: radius.sm,
                  fontSize: "14px",
                }}
              >
                {submitError}
              </p>
            )}

            <div style={{ display: "flex", gap: "12px", paddingTop: spacing.sm }}>
              <Button
                type="submit"
                variant="primary"
                disabled={isSubmitting}
                style={{ padding: "10px 20px", fontSize: "14px" }}
              >
                {isSubmitting ? "Saving..." : "Save Product"}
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
