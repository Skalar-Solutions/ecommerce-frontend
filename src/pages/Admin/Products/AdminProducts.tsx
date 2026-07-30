import { useState, type CSSProperties } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ArrowUpDown, ChevronDown, Plus, Pencil, Trash2 } from "lucide-react";

import type { Product } from "../../../types/product";
import { useProducts } from "../../../context/useProducts";
import { colors, fontFamily, radius, spacing } from "../../../styles/theme";
import Modal from "../../../components/Modal";
import Button from "../../../components/Button";
import Badge from "../../../components/Badge";
import Pagination from "../../../components/Pagination";
import emptyStateIllustration from "../../../assets/empty-state-illustration.svg";

const PAGE_SIZE = 6;

type SortOption = "none" | "name_asc" | "name_desc" | "price_asc" | "price_desc" | "stock_asc" | "stock_desc";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "none", label: "None" },
  { value: "name_asc", label: "Name a-z" },
  { value: "name_desc", label: "Name z-a" },
  { value: "price_asc", label: "Price low-high" },
  { value: "price_desc", label: "Price high-low" },
  { value: "stock_asc", label: "Stock low-high" },
  { value: "stock_desc", label: "Stock high-low" },
];

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

const cardStyle: CSSProperties = {
  backgroundColor: colors.card,
  border: `1px solid ${colors.border}`,
  borderRadius: radius.md,
};

const thStyle: CSSProperties = {
  textAlign: "left",
  padding: spacing.md,
  fontSize: "14px",
  color: colors.mutedForeground,
  backgroundColor: colors.background,
  borderBottom: `1px solid ${colors.border}`,
};

const tdStyle: CSSProperties = {
  padding: spacing.md,
  borderBottom: `1px solid ${colors.border}`,
};

const editButtonStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: "6px",
  padding: "6px 12px",
  borderRadius: radius.md,
  border: "none",
  backgroundColor: "transparent",
  color: colors.iconDefault,
  fontWeight: 600,
  fontSize: "14px",
  cursor: "pointer",
};

const deleteButtonStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "6px 8px",
  borderRadius: radius.md,
  border: "none",
  backgroundColor: "transparent",
  cursor: "pointer",
};

const toolbarFieldBase: CSSProperties = {
  height: "40px",
  boxSizing: "border-box",
  border: `1.27px solid ${colors.border}`,
  borderRadius: "14px",
  backgroundColor: "#FFFFFF",
  fontFamily: fontFamily.heading,
  fontSize: "14px",
  outline: "none",
};

function AdminProducts() {
  const navigate = useNavigate();
  const { products, deleteProduct } = useProducts();
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("none");
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    deleteProduct(deleteTarget.product_id);
    setDeleteTarget(null);
  };

  const query = searchQuery.trim().toLowerCase();
  const filteredProducts = products
    .filter((product) => {
      if (!query) return true;
      return (
        product.name.toLowerCase().includes(query) ||
        product.product_id.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query)
      );
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "name_asc":
          return a.name.localeCompare(b.name);
        case "name_desc":
          return b.name.localeCompare(a.name);
        case "price_asc":
          return a.price - b.price;
        case "price_desc":
          return b.price - a.price;
        case "stock_asc":
          return a.stock_qty - b.stock_qty;
        case "stock_desc":
          return b.stock_qty - a.stock_qty;
        default:
          return 0;
      }
    });

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pageProducts = filteredProducts.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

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
        <h1 style={{ fontFamily: fontFamily.heading, color: colors.foreground, margin: 0 }}>
          Product Management
        </h1>
      </div>

      <div style={{ display: "flex", gap: "12px", marginBottom: spacing.lg }}>
        <div style={{ position: "relative", flex: 1 }}>
          <Search
            size={15}
            color={colors.inputForeground}
            style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search by name, ID, or category..."
            style={{
              ...toolbarFieldBase,
              width: "100%",
              padding: "0 12px 0 36px",
              color: colors.foreground,
            }}
          />
        </div>

        <div style={{ position: "relative" }}>
          <button
            onClick={() => setIsSortOpen((prev) => !prev)}
            style={{
              ...toolbarFieldBase,
              width: "175px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "0 12px",
              color: colors.mutedForeground,
              cursor: "pointer",
            }}
          >
            <ArrowUpDown size={14} color={colors.mutedForeground} />
            <span style={{ flex: 1, textAlign: "left" }}>Sort by</span>
            <ChevronDown size={13} color={colors.inputForeground} />
          </button>

          {isSortOpen && (
            <>
              <div onClick={() => setIsSortOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 10 }} />
              <div
                style={{
                  position: "absolute",
                  top: "50px",
                  left: 0,
                  width: "175px",
                  backgroundColor: "#FFFFFF",
                  border: `1.27px solid ${colors.border}`,
                  borderRadius: "14px",
                  padding: "8px 12px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                  zIndex: 20,
                }}
              >
                {SORT_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => {
                      setSortBy(option.value);
                      setCurrentPage(1);
                      setIsSortOpen(false);
                    }}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      textAlign: "left",
                      fontFamily: fontFamily.heading,
                      fontSize: "14px",
                      color: colors.mutedForeground,
                      fontWeight: option.value === sortBy ? 600 : 400,
                      cursor: "pointer",
                    }}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <Button
          variant="primary"
          onClick={() => navigate("/admin/products/new")}
          icon={<Plus />}
          style={{ padding: "10px 20px", fontSize: "14px" }}
        >
          Add Product
        </Button>
      </div>

      <div style={{ ...cardStyle, overflow: "hidden" }}>
        <table style={{ width: "100%", tableLayout: "fixed", borderCollapse: "collapse" }}>
          <colgroup>
            <col style={{ width: "32%" }} />
            <col style={{ width: "16%" }} />
            <col style={{ width: "14%" }} />
            <col style={{ width: "16%" }} />
            <col style={{ width: "22%" }} />
          </colgroup>
          <thead>
            <tr>
              <th style={thStyle}>PRODUCT</th>
              <th style={thStyle}>PRICE</th>
              <th style={thStyle}>STOCK</th>
              <th style={thStyle}>CATEGORY</th>
              <th style={thStyle}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {pageProducts.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: "64px 24px" }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <img src={emptyStateIllustration} alt="" style={{ width: "217px", height: "217px" }} />
                    <h2
                      style={{
                        margin: 0,
                        marginTop: "8px",
                        fontFamily: fontFamily.heading,
                        fontWeight: 700,
                        fontSize: "25px",
                        color: colors.primary,
                      }}
                    >
                      No Products Yet
                    </h2>
                    <p
                      style={{
                        margin: 0,
                        marginTop: "8px",
                        maxWidth: "614px",
                        textAlign: "center",
                        fontFamily: fontFamily.heading,
                        fontWeight: 400,
                        fontSize: "18px",
                        color: colors.mutedForeground,
                      }}
                    >
                      Start by adding your first product to make it available for customers.
                    </p>
                    <Button
                      variant="outline"
                      onClick={() => navigate("/admin/products/new")}
                      style={{ marginTop: "16px", padding: "10px 20px", fontSize: "14px" }}
                    >
                      Add Product
                    </Button>
                  </div>
                </td>
              </tr>
            ) : (
              pageProducts.map((product) => {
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
                      <span
                        style={{
                          fontWeight: 600,
                          color: colors.foreground,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {product.name}
                      </span>
                    </div>
                  </td>
                  <td style={{ ...tdStyle, fontWeight: 700, color: colors.primary }}>
                    {formatPrice(product.price)}
                  </td>
                  <td style={tdStyle}>
                    <Badge variant={isOutOfStock ? "danger" : "success"}>
                      {isOutOfStock ? "Out of Stock" : "In Stock"}
                    </Badge>
                  </td>
                  <td style={{ ...tdStyle, color: colors.mutedForeground }}>{product.category}</td>
                  <td style={tdStyle}>
                    <div style={{ display: "flex", alignItems: "center", gap: spacing.sm }}>
                      <button
                        onClick={() => navigate(`/admin/products/${product.product_id}/edit`)}
                        style={editButtonStyle}
                      >
                        <Pencil size={13} color={colors.iconDefault} />
                        Edit
                      </button>
                      <button onClick={() => setDeleteTarget(product)} style={deleteButtonStyle}>
                        <Trash2 size={13} color={colors.dangerForeground} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
              })
            )}
            {pageProducts.length > 0 &&
              Array.from({ length: Math.max(0, PAGE_SIZE - pageProducts.length) }, (_, i) => (
                <tr key={`filler-${i}`} aria-hidden="true">
                  <td colSpan={5} style={tdStyle}>
                    <div style={{ display: "flex", alignItems: "center", gap: spacing.sm, visibility: "hidden" }}>
                      <div style={{ width: "40px", height: "40px" }} />
                      <span>&nbsp;</span>
                    </div>
                  </td>
                </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination currentPage={safePage} totalPages={totalPages} onPageChange={setCurrentPage} />

      <Modal isOpen={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)}>
        {deleteTarget && (
          <>
            <div
              style={{
                width: "48px",
                height: "48px",
                margin: "0 auto",
                borderRadius: radius.pill,
                backgroundColor: "#FEF2F2",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Trash2 size={22} color={colors.dangerForeground} strokeWidth={1.83} />
            </div>
            <h3
              style={{
                margin: 0,
                paddingTop: "16px",
                fontFamily: fontFamily.heading,
                fontWeight: 600,
                fontSize: "18px",
                color: colors.foreground,
              }}
            >
              Delete Product
            </h3>
            <p
              style={{
                margin: 0,
                paddingTop: "8px",
                fontFamily: fontFamily.heading,
                fontWeight: 400,
                fontSize: "14px",
                lineHeight: "20px",
                color: colors.iconDefault,
              }}
            >
              Are you sure you want to delete <strong>“{deleteTarget.name}”</strong>? This action
              cannot be undone.
            </p>
            <div style={{ display: "flex", gap: "12px", paddingTop: "24px" }}>
              <Button
                variant="outline"
                onClick={() => setDeleteTarget(null)}
                style={{ flex: 1, padding: "10px 20px", fontSize: "14px" }}
              >
                Cancel
              </Button>
              <button
                onClick={handleDeleteConfirm}
                style={{
                  flex: 1,
                  padding: "10px 20px",
                  backgroundColor: colors.dangerForeground,
                  color: "#fff",
                  border: "none",
                  borderRadius: radius.md,
                  fontFamily: fontFamily.heading,
                  fontWeight: 600,
                  fontSize: "14px",
                  cursor: "pointer",
                }}
              >
                Delete
              </button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}

export default AdminProducts;
