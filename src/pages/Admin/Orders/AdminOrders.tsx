import { useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { Search, ArrowUpDown, ChevronDown, Eye } from "lucide-react";

import { adminOrders as initialOrders } from "../../../data/adminOrders";
import type { AdminOrder, FulfillmentStatus } from "../../../types/adminOrder";
import { colors, fontFamily, radius, spacing } from "../../../styles/theme";
import Pagination from "../../../components/Pagination";
import StatusDropdown, { type StatusDropdownOption } from "../../../components/StatusDropdown";

const PAGE_SIZE = 6;

const STATUS_OPTIONS: StatusDropdownOption<FulfillmentStatus>[] = [
  { value: "pending", label: "Pending", backgroundColor: colors.warning, color: colors.warningForeground },
  { value: "processing", label: "Processing", backgroundColor: colors.accent, color: colors.primary },
  { value: "completed", label: "Completed", backgroundColor: colors.success, color: colors.successForeground },
];

type SortOption = "newest" | "oldest" | "total_desc" | "total_asc";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "total_desc", label: "Total high-low" },
  { value: "total_asc", label: "Total low-high" },
];

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

const cardStyle: CSSProperties = {
  backgroundColor: colors.card,
  border: `1.27px solid ${colors.border}`,
  boxShadow: "0px 1px 2px rgba(15, 23, 42, 0.05)",
  borderRadius: radius.lg,
};

const thStyle: CSSProperties = {
  textAlign: "left",
  padding: spacing.md,
  fontSize: "14px",
  fontWeight: 600,
  letterSpacing: "0.3px",
  textTransform: "uppercase",
  color: colors.mutedForeground,
  backgroundColor: colors.background,
  borderBottom: `1.27px solid ${colors.border}`,
};

const tdStyle: CSSProperties = {
  padding: spacing.md,
  borderBottom: `1.27px solid ${colors.border}`,
  fontFamily: fontFamily.heading,
  fontSize: "14px",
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

function AdminOrders() {
  const [orders, setOrders] = useState<AdminOrder[]>(initialOrders);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const handleStatusChange = (orderId: string, status: FulfillmentStatus) => {
    setOrders((prev) =>
      prev.map((order) => (order.order_id === orderId ? { ...order, status } : order))
    );
  };

  const query = searchQuery.trim().toLowerCase();
  const filteredOrders = orders
    .filter((order) => {
      if (!query) return true;
      return (
        order.customer_name.toLowerCase().includes(query) ||
        order.order_id.toLowerCase().includes(query)
      );
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return a.created_at.localeCompare(b.created_at);
        case "total_desc":
          return b.total - a.total;
        case "total_asc":
          return a.total - b.total;
        default:
          return b.created_at.localeCompare(a.created_at);
      }
    });

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pageOrders = filteredOrders.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div>
      <h1
        style={{
          fontFamily: fontFamily.heading,
          fontWeight: 700,
          fontSize: "24px",
          color: colors.foreground,
          margin: 0,
          marginBottom: spacing.lg,
        }}
      >
        Orders
      </h1>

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
            placeholder="Search by customer name or order ID..."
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
                  right: 0,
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
      </div>

      <div style={cardStyle}>
        <table style={{ width: "100%", tableLayout: "fixed", borderCollapse: "collapse" }}>
          <colgroup>
            <col style={{ width: "13%" }} />
            <col style={{ width: "15%" }} />
            <col style={{ width: "22%" }} />
            <col style={{ width: "13%" }} />
            <col style={{ width: "14%" }} />
            <col style={{ width: "13%" }} />
            <col style={{ width: "10%" }} />
          </colgroup>
          <thead>
            <tr>
              <th style={{ ...thStyle, borderTopLeftRadius: radius.lg }}>ORDER ID</th>
              <th style={thStyle}>CUSTOMER</th>
              <th style={thStyle}>PRODUCT</th>
              <th style={thStyle}>TOTAL</th>
              <th style={thStyle}>DATE</th>
              <th style={thStyle}>STATUS</th>
              <th style={{ ...thStyle, borderTopRightRadius: radius.lg }}></th>
            </tr>
          </thead>
          <tbody>
            {pageOrders.map((order) => {
              const productLabel =
                order.items.length > 1
                  ? `${order.items[0].product_name} +${order.items.length - 1} lainnya`
                  : order.items[0]?.product_name;

              return (
                <tr key={order.order_id}>
                  <td style={{ ...tdStyle, fontFamily: "'Consolas', monospace", color: colors.primary }}>
                    {order.order_id}
                  </td>
                  <td style={{ ...tdStyle, fontWeight: 400, color: colors.foreground }}>
                    {order.customer_name}
                  </td>
                  <td
                    style={{
                      ...tdStyle,
                      fontWeight: 400,
                      color: colors.iconDefault,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {productLabel}
                  </td>
                  <td style={{ ...tdStyle, fontWeight: 600, color: colors.foreground }}>
                    {formatPrice(order.total)}
                  </td>
                  <td style={{ ...tdStyle, fontWeight: 400, color: colors.mutedForeground }}>
                    {formatDate(order.created_at)}
                  </td>
                  <td style={tdStyle}>
                    <StatusDropdown
                      value={order.status}
                      options={STATUS_OPTIONS}
                      onChange={(status) => handleStatusChange(order.order_id, status)}
                      align="right"
                    />
                  </td>
                  <td style={tdStyle}>
                    <Link
                      to={`/admin/orders/${order.order_id}`}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        padding: "6px 12px",
                        borderRadius: radius.md,
                        color: colors.iconDefault,
                        fontFamily: fontFamily.heading,
                        fontWeight: 600,
                        fontSize: "14px",
                        textDecoration: "none",
                      }}
                    >
                      <Eye size={13} color={colors.iconDefault} strokeWidth={1.083} />
                      View
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Pagination currentPage={safePage} totalPages={totalPages} onPageChange={setCurrentPage} />
    </div>
  );
}

export default AdminOrders;
