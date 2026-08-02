import { useEffect, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { Search, ArrowUpDown, ChevronDown, Eye } from "lucide-react";

import {
  ApiError,
  getAdminOrders,
  updateOrderFulfillmentStatus,
  type AdminOrderListItem,
  type FulfillmentStatus,
} from "../../../lib/api";
import { colors, fontFamily, radius, spacing } from "../../../styles/theme";
import Pagination from "../../../components/Pagination";
import StatusDropdown, { type StatusDropdownOption } from "../../../components/StatusDropdown";
import emptyStateIllustration from "../../../assets/empty-state-illustration.svg";

const PAGE_SIZE = 10;

const STATUS_OPTIONS: StatusDropdownOption<FulfillmentStatus>[] = [
  { value: "pending", label: "Pending", backgroundColor: colors.warning, color: colors.warningForeground },
  { value: "diproses", label: "Processing", backgroundColor: colors.accent, color: colors.primary },
  { value: "selesai", label: "Completed", backgroundColor: colors.success, color: colors.successForeground },
];

type SortOption =
  | "none"
  | "name_asc"
  | "name_desc"
  | "total_asc"
  | "total_desc"
  | "date_asc"
  | "date_desc";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "none", label: "None" },
  { value: "name_asc", label: "Name a-z" },
  { value: "name_desc", label: "Name z-a" },
  { value: "total_asc", label: "Total low-high" },
  { value: "total_desc", label: "Total high-low" },
  { value: "date_asc", label: "Date early-late" },
  { value: "date_desc", label: "Date late-early" },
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
  const [orders, setOrders] = useState<AdminOrderListItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("none");
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [statusUpdateError, setStatusUpdateError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetching admin orders on mount, this IS the external sync
    setIsLoading(true);
    setLoadError(null);

    getAdminOrders()
      .then((data) => {
        if (!cancelled) setOrders(data);
      })
      .catch((error) => {
        if (cancelled) return;
        setLoadError(error instanceof ApiError ? error.message : "Gagal memuat data order.");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleStatusChange = async (orderId: string, status: FulfillmentStatus) => {
    setUpdatingOrderId(orderId);
    setStatusUpdateError(null);

    try {
      const updated = await updateOrderFulfillmentStatus(orderId, status);
      setOrders((prev) =>
        prev.map((order) => (order.order_id === orderId ? updated : order))
      );
    } catch (error) {
      setStatusUpdateError(
        error instanceof ApiError ? error.message : "Gagal mengubah status order."
      );
    } finally {
      setUpdatingOrderId(null);
    }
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
        case "name_asc":
          return a.customer_name.localeCompare(b.customer_name);
        case "name_desc":
          return b.customer_name.localeCompare(a.customer_name);
        case "total_asc":
          return a.total - b.total;
        case "total_desc":
          return b.total - a.total;
        case "date_asc":
          return a.created_at.localeCompare(b.created_at);
        case "date_desc":
          return b.created_at.localeCompare(a.created_at);
        default:
          // Default order dari API udah created_at DESC (terbaru di atas).
          return 0;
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

      {statusUpdateError && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: spacing.md,
            padding: "10px 16px",
            marginBottom: spacing.lg,
            borderRadius: radius.md,
            backgroundColor: colors.danger,
            color: colors.dangerForeground,
            fontFamily: fontFamily.heading,
            fontSize: "14px",
          }}
        >
          <span>{statusUpdateError}</span>
          <button
            onClick={() => setStatusUpdateError(null)}
            style={{
              background: "none",
              border: "none",
              color: colors.dangerForeground,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Tutup
          </button>
        </div>
      )}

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
            <col style={{ width: "18%" }} />
            <col style={{ width: "24%" }} />
            <col style={{ width: "16%" }} />
            <col style={{ width: "16%" }} />
            <col style={{ width: "16%" }} />
            <col style={{ width: "10%" }} />
          </colgroup>
          <thead>
            <tr>
              <th style={{ ...thStyle, borderTopLeftRadius: radius.lg }}>ORDER ID</th>
              <th style={thStyle}>CUSTOMER</th>
              <th style={thStyle}>TOTAL</th>
              <th style={thStyle}>DATE</th>
              <th style={thStyle}>STATUS</th>
              <th style={{ ...thStyle, borderTopRightRadius: radius.lg }}></th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={6} style={{ padding: "64px 24px", textAlign: "center", color: colors.mutedForeground }}>
                  Memuat order...
                </td>
              </tr>
            ) : loadError ? (
              <tr>
                <td colSpan={6} style={{ padding: "64px 24px", textAlign: "center", color: colors.dangerForeground }}>
                  {loadError}
                </td>
              </tr>
            ) : pageOrders.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: "64px 24px" }}>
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
                      No Orders Yet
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
                      Orders will appear here once customers start placing them.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              pageOrders.map((order) => (
                <tr key={order.order_id}>
                  <td style={{ ...tdStyle, fontFamily: "'Consolas', monospace", color: colors.primary }}>
                    {order.order_id}
                  </td>
                  <td style={{ ...tdStyle, fontWeight: 400, color: colors.foreground }}>
                    {order.customer_name}
                  </td>
                  <td style={{ ...tdStyle, fontWeight: 600, color: colors.foreground }}>
                    {formatPrice(order.total)}
                  </td>
                  <td style={{ ...tdStyle, fontWeight: 400, color: colors.mutedForeground }}>
                    {formatDate(order.created_at)}
                  </td>
                  <td style={tdStyle}>
                    <StatusDropdown
                      value={order.fulfillment_status}
                      options={STATUS_OPTIONS}
                      onChange={(status) => handleStatusChange(order.order_id, status)}
                      align="right"
                      disabled={updatingOrderId === order.order_id}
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
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination currentPage={safePage} totalPages={totalPages} onPageChange={setCurrentPage} />
    </div>
  );
}

export default AdminOrders;
