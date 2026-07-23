import { useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";

import { adminOrders as initialOrders } from "../../../data/adminOrders";
import type { AdminOrder, FulfillmentStatus } from "../../../types/adminOrder";
import { colors, fontFamily, radius, spacing } from "../../../styles/theme";

const STATUS_OPTIONS: { value: FulfillmentStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "diproses", label: "Diproses" },
  { value: "selesai", label: "Selesai" },
];

const STATUS_BADGE_STYLE: Record<FulfillmentStatus, CSSProperties> = {
  pending: { backgroundColor: "#FEF3C7", color: "#92400E" },
  diproses: { backgroundColor: colors.infoBg, color: colors.info },
  selesai: { backgroundColor: colors.successBg, color: colors.success },
};

type SortOption = "newest" | "oldest" | "total_desc" | "total_asc";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "newest", label: "Terbaru" },
  { value: "oldest", label: "Terlama" },
  { value: "total_desc", label: "Total Tertinggi" },
  { value: "total_asc", label: "Total Terendah" },
];

const PAGE_SIZE = 5;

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

function filterAndSortOrders(
  orders: AdminOrder[],
  query: string,
  sortBy: SortOption
): AdminOrder[] {
  const normalizedQuery = query.trim().toLowerCase();

  const filtered = normalizedQuery
    ? orders.filter(
        (order) =>
          order.customer_name.toLowerCase().includes(normalizedQuery) ||
          order.order_id.toLowerCase().includes(normalizedQuery)
      )
    : orders;

  return [...filtered].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return b.created_at.localeCompare(a.created_at);
      case "oldest":
        return a.created_at.localeCompare(b.created_at);
      case "total_desc":
        return b.total - a.total;
      case "total_asc":
        return a.total - b.total;
      default:
        return 0;
    }
  });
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

const controlStyle: CSSProperties = {
  padding: "10px 16px",
  borderRadius: radius.sm,
  border: `1px solid ${colors.border}`,
  fontFamily: fontFamily.body,
  fontSize: "14px",
};

function AdminOrders() {
  const [orders, setOrders] = useState<AdminOrder[]>(initialOrders);
  const [searchInput, setSearchInput] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const handleStatusChange = (orderId: string, status: FulfillmentStatus) => {
    setOrders((prev) =>
      prev.map((order) => (order.order_id === orderId ? { ...order, status } : order))
    );
  };

  const filteredOrders = filterAndSortOrders(orders, searchInput, sortBy);
  const visibleOrders = filteredOrders.slice(0, visibleCount);
  const hasMore = visibleCount < filteredOrders.length;

  return (
    <div>
      <h1 style={{ fontFamily: fontFamily.heading, color: colors.textPrimary, marginBottom: spacing.lg }}>
        Order Management
      </h1>

      <div style={{ display: "flex", gap: spacing.md, flexWrap: "wrap", marginBottom: spacing.lg }}>
        <input
          type="text"
          placeholder="Search by customer name or order ID..."
          value={searchInput}
          onChange={(e) => {
            setSearchInput(e.target.value);
            setVisibleCount(PAGE_SIZE);
          }}
          style={{ ...controlStyle, flex: 1, minWidth: "240px" }}
        />
        <select
          value={sortBy}
          onChange={(e) => {
            setSortBy(e.target.value as SortOption);
            setVisibleCount(PAGE_SIZE);
          }}
          style={{ ...controlStyle, cursor: "pointer" }}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div style={cardStyle}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={thStyle}>ORDER ID</th>
              <th style={thStyle}>CUSTOMER</th>
              <th style={thStyle}>PRODUCT</th>
              <th style={thStyle}>TOTAL</th>
              <th style={thStyle}>DATE</th>
              <th style={thStyle}>STATUS</th>
              <th style={thStyle}></th>
            </tr>
          </thead>
          <tbody>
            {visibleOrders.map((order) => {
              const productLabel =
                order.items.length > 1
                  ? `${order.items[0].product_name} +${order.items.length - 1} lainnya`
                  : order.items[0]?.product_name;

              return (
                <tr key={order.order_id}>
                  <td style={{ ...tdStyle, fontWeight: 600, color: colors.primary }}>
                    {order.order_id}
                  </td>
                  <td style={{ ...tdStyle, color: colors.textPrimary }}>{order.customer_name}</td>
                  <td style={{ ...tdStyle, color: colors.textSecondary }}>{productLabel}</td>
                  <td style={{ ...tdStyle, fontWeight: 700, color: colors.textPrimary }}>
                    {formatPrice(order.total)}
                  </td>
                  <td style={{ ...tdStyle, color: colors.textSecondary }}>
                    {formatDate(order.created_at)}
                  </td>
                  <td style={tdStyle}>
                    <select
                      value={order.status}
                      onChange={(e) =>
                        handleStatusChange(order.order_id, e.target.value as FulfillmentStatus)
                      }
                      style={{
                        padding: "4px 10px",
                        borderRadius: radius.pill,
                        border: "none",
                        fontSize: "13px",
                        fontWeight: 600,
                        ...STATUS_BADGE_STYLE[order.status],
                      }}
                    >
                      {STATUS_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td style={tdStyle}>
                    <Link
                      to={`/admin/orders/${order.order_id}`}
                      style={{ color: colors.primary, fontWeight: 600, textDecoration: "none" }}
                    >
                      View
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {hasMore && (
        <div style={{ textAlign: "center", marginTop: spacing.lg }}>
          <button
            onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            style={{
              padding: "10px 24px",
              borderRadius: radius.sm,
              border: `1px solid ${colors.primary}`,
              backgroundColor: colors.card,
              color: colors.primary,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Muat Lebih Banyak
          </button>
        </div>
      )}
    </div>
  );
}

export default AdminOrders;