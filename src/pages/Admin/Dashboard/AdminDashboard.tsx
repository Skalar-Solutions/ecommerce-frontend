import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { TrendingUp, Package, ShoppingCart, ChevronRight } from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  CartesianGrid,
  ResponsiveContainer,
  LabelList,
  Tooltip,
  type TooltipContentProps,
} from "recharts";

import {
  ApiError,
  getAdminOrders,
  getAdminProducts,
  type AdminOrderListItem,
  type FulfillmentStatus,
} from "../../../lib/api";
import { colors, fontFamily, radius, spacing } from "../../../styles/theme";
import Card from "../../../components/Card";
import Badge from "../../../components/Badge";
import emptyStateIllustration from "../../../assets/empty-state-illustration.svg";

const revenueData = [
  { month: "Jan", value: 186 },
  { month: "Feb", value: 305 },
  { month: "Mar", value: 237 },
  { month: "Apr", value: 73 },
  { month: "May", value: 209 },
  { month: "Jun", value: 214 },
];

const ordersCustomersData = [
  { month: "Jan", orders: 120, customers: 52 },
  { month: "Feb", orders: 196, customers: 129 },
  { month: "Mar", orders: 153, customers: 78 },
  { month: "Apr", orders: 47, customers: 123 },
  { month: "May", orders: 135, customers: 84 },
  { month: "Jun", orders: 138, customers: 90 },
];

const popularProducts = [
  { name: "Merino Wool Crew Neck", count: 220 },
  { name: "Linen Tote Bag", count: 194 },
  { name: "Portable Bluetooth Speaker", count: 168 },
  { name: "Smart Water Bottle", count: 152 },
  { name: "Premium Wireless…", count: 138 },
  { name: "Others", count: 120 },
];

const maxPopularProductCount = Math.max(...popularProducts.map((item) => item.count));

const STATUS_BADGE_VARIANT: Record<FulfillmentStatus, "success" | "warning" | "primary"> = {
  selesai: "success",
  diproses: "primary",
  pending: "warning",
};

const STATUS_LABEL: Record<FulfillmentStatus, string> = {
  selesai: "Completed",
  diproses: "Processing",
  pending: "Pending",
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

function formatRevenue(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value * 1000);
}

function RevenueTooltip({ active, payload, label }: TooltipContentProps) {
  if (!active || !payload || !payload.length) return null;

  return (
    <div
      style={{
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        gap: "6px",
        padding: "6px 10px",
        backgroundColor: "#FFFFFF",
        border: "1px solid #E5E5E5",
        boxShadow: "0px 1px 2px rgba(0, 0, 0, 0.1)",
        borderRadius: radius.sm,
      }}
    >
      <p style={{ margin: 0, fontFamily: fontFamily.heading, fontWeight: 400, fontSize: "12px", color: "#0A0A0A" }}>
        {label}
      </p>
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <span
          style={{
            width: "10px",
            height: "10px",
            borderRadius: "4px",
            backgroundColor: colors.primary,
            display: "inline-block",
            flexShrink: 0,
          }}
        />
        <span style={{ fontFamily: fontFamily.heading, fontWeight: 400, fontSize: "12px", color: "#737373" }}>
          Revenue
        </span>
        <span style={{ fontFamily: fontFamily.heading, fontWeight: 500, fontSize: "12px", color: "#0A0A0A" }}>
          {formatRevenue(payload[0].value as number)}
        </span>
      </div>
    </div>
  );
}

function OrdersCustomersTooltip({ active, payload, label }: TooltipContentProps) {
  if (!active || !payload || !payload.length) return null;

  const rows = [
    { key: "orders", name: "Orders", color: colors.primary },
    { key: "customers", name: "Customers", color: colors.primaryLightActive },
  ];

  return (
    <div
      style={{
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        gap: "6px",
        padding: "6px 10px",
        backgroundColor: "#FFFFFF",
        border: "1px solid #E5E5E5",
        boxShadow: "0px 1px 2px rgba(0, 0, 0, 0.1)",
        borderRadius: radius.sm,
      }}
    >
      <p style={{ margin: 0, fontFamily: fontFamily.heading, fontWeight: 400, fontSize: "12px", color: "#0A0A0A" }}>
        {label}
      </p>
      {rows.map((row) => {
        const entry = payload.find((item) => item.dataKey === row.key);
        if (!entry) return null;
        return (
          <div key={row.key} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "4px",
                backgroundColor: row.color,
                display: "inline-block",
                flexShrink: 0,
              }}
            />
            <span style={{ fontFamily: fontFamily.heading, fontWeight: 400, fontSize: "12px", color: "#737373", flex: 1 }}>
              {row.name}
            </span>
            <span style={{ fontFamily: fontFamily.heading, fontWeight: 500, fontSize: "12px", color: "#0A0A0A" }}>
              {entry.value}
            </span>
          </div>
        );
      })}
    </div>
  );
}

const chartCardHeaderStyle = {
  fontFamily: fontFamily.heading,
  fontWeight: 600,
  fontSize: "16px",
  color: "#0A0A0A",
  margin: 0,
};

const chartCardSubtitleStyle = {
  fontFamily: fontFamily.heading,
  fontWeight: 400,
  fontSize: "14px",
  color: "#737373",
  margin: 0,
};

const statBoxLabelStyle = {
  fontFamily: fontFamily.heading,
  fontWeight: 400,
  fontSize: "12px",
  color: "#737373",
  margin: 0,
};

const statBoxValueStyle = {
  fontFamily: fontFamily.heading,
  fontWeight: 700,
  fontSize: "16px",
  color: "#0A0A0A",
  margin: 0,
};

const trendTextStyle = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  fontFamily: fontFamily.heading,
  fontWeight: 500,
  fontSize: "14px",
  color: "#0A0A0A",
  margin: 0,
};

const footerTextStyle = {
  fontFamily: fontFamily.heading,
  fontWeight: 400,
  fontSize: "14px",
  color: "#737373",
  margin: 0,
};

function AdminDashboard() {
  const [productCount, setProductCount] = useState(0);
  const [orders, setOrders] = useState<AdminOrderListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [hoveredProduct, setHoveredProduct] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetching dashboard data on mount, this IS the external sync
    setIsLoading(true);
    setLoadError(null);

    Promise.all([getAdminProducts(), getAdminOrders()])
      .then(([products, adminOrders]) => {
        if (cancelled) return;
        setProductCount(products.length);
        setOrders(adminOrders);
      })
      .catch((error) => {
        if (cancelled) return;
        setLoadError(error instanceof ApiError ? error.message : "Gagal memuat data dashboard.");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const pendingOrders = orders.filter((order) => order.fulfillment_status === "pending").length;
  const recentOrders = [...orders]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 3);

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
        Dashboard
      </h1>

      <div style={{ display: "flex", flexDirection: "column", gap: spacing.lg, paddingTop: spacing.lg }}>
        {/* Charts row */}
        <div style={{ display: "flex", gap: "16px" }}>
          {/* Total Revenue */}
          <Card style={{ padding: "24px 0", flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "0 24px" }}>
              <div style={{ flex: 1 }}>
                <p style={chartCardHeaderStyle}>Total Revenue</p>
                <p style={{ ...chartCardSubtitleStyle, marginTop: "6px" }}>January - June 2024</p>
              </div>
              <div style={{ backgroundColor: "#F5F5F5", borderRadius: radius.md, padding: "8px 16px" }}>
                <p style={statBoxLabelStyle}>This Month Revenue</p>
                <p style={statBoxValueStyle}>Rp 214.000,00</p>
              </div>
            </div>

            <div style={{ padding: "0 24px", marginTop: "24px", height: "188px" }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenueData} margin={{ top: 20, right: 8, left: 8, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="#E5E5E5" strokeOpacity={0.5} />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    padding={{ left: 16, right: 16 }}
                    tick={{ fontFamily: fontFamily.body, fontSize: 12, fill: "#737373" }}
                  />
                  <Tooltip content={RevenueTooltip} cursor={false} />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke={colors.primary}
                    strokeWidth={2}
                    dot={{ r: 4, fill: colors.primary, stroke: colors.primary }}
                  >
                    <LabelList
                      dataKey="value"
                      position="top"
                      style={{ fontFamily: fontFamily.heading, fontSize: 12, fill: "#0A0A0A" }}
                    />
                  </Line>
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div style={{ display: "flex", justifyContent: "center", gap: "16px", paddingTop: "12px" }}>
              <span style={{ display: "flex", alignItems: "center", gap: "6px", fontFamily: fontFamily.body, fontSize: "12px", color: "#0A0A0A" }}>
                <span style={{ width: "8px", height: "8px", borderRadius: "2px", backgroundColor: colors.primary, display: "inline-block" }} />
                Revenue
              </span>
            </div>

            <div style={{ padding: "12px 24px 0", display: "flex", flexDirection: "column", gap: "8px" }}>
              <p style={trendTextStyle}>
                Going up by 5.2% this month <TrendingUp size={16} color="#0A0A0A" />
              </p>
              <p style={footerTextStyle}>Showing total revenue for the last 6 months</p>
            </div>
          </Card>

          {/* Orders and Customers */}
          <Card style={{ padding: "24px 0", flex: 1.12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "0 24px" }}>
              <div style={{ flex: 1 }}>
                <p style={chartCardHeaderStyle}>Orders and Customers</p>
                <p style={{ ...chartCardSubtitleStyle, marginTop: "6px" }}>This month statistics</p>
              </div>
              <div style={{ display: "flex", borderRadius: radius.md, overflow: "hidden" }}>
                <div style={{ padding: "8px 16px" }}>
                  <p style={statBoxLabelStyle}>Orders</p>
                  <p style={statBoxValueStyle}>380</p>
                </div>
                <div style={{ backgroundColor: "#F5F5F5", padding: "8px 16px" }}>
                  <p style={statBoxLabelStyle}>Customers</p>
                  <p style={statBoxValueStyle}>15</p>
                </div>
              </div>
            </div>

            <div style={{ padding: "0 24px", marginTop: "24px", height: "188px" }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ordersCustomersData} margin={{ top: 0, right: 8, left: 8, bottom: 0 }} barGap={2}>
                  <CartesianGrid vertical={false} stroke="#E5E5E5" strokeOpacity={0.5} />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontFamily: fontFamily.body, fontSize: 12, fill: "#737373" }}
                  />
                  <Tooltip content={OrdersCustomersTooltip} cursor={{ fill: "transparent" }} />
                  <Bar dataKey="orders" fill={colors.primary} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="customers" fill={colors.primaryLightActive} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div style={{ display: "flex", justifyContent: "center", gap: "16px", paddingTop: "12px" }}>
              <span style={{ display: "flex", alignItems: "center", gap: "6px", fontFamily: fontFamily.body, fontSize: "12px", color: "#0A0A0A" }}>
                <span style={{ width: "8px", height: "8px", borderRadius: "2px", backgroundColor: colors.primary, display: "inline-block" }} />
                Orders
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: "6px", fontFamily: fontFamily.body, fontSize: "12px", color: "#0A0A0A" }}>
                <span style={{ width: "8px", height: "8px", borderRadius: "2px", backgroundColor: colors.primaryLightActive, display: "inline-block" }} />
                Customers
              </span>
            </div>

            <div style={{ padding: "12px 24px 0", display: "flex", flexDirection: "column", gap: "8px" }}>
              <p style={trendTextStyle}>
                Trending up by 5.2% this month <TrendingUp size={16} color="#0A0A0A" />
              </p>
              <p style={footerTextStyle}>Showing total visitors for the last 6 months</p>
            </div>
          </Card>

          {/* Popular Products */}
          <Card style={{ padding: "24px 0", flex: 0.69 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "0 24px" }}>
              <div style={{ flex: 1 }}>
                <p style={chartCardHeaderStyle}>Popular Products</p>
                <p style={{ ...chartCardSubtitleStyle, marginTop: "6px" }}>January - June 2024</p>
              </div>
              <div style={{ backgroundColor: "#F5F5F5", borderRadius: radius.md, padding: "8px 16px" }}>
                <p style={statBoxLabelStyle}>Products</p>
                <p style={statBoxValueStyle}>15</p>
              </div>
            </div>

            <div style={{ padding: "0 24px", marginTop: "24px", display: "flex", flexDirection: "column", gap: "8px" }}>
              {popularProducts.map((item) => (
                <div key={item.name} style={{ position: "relative" }}>
                  {hoveredProduct === item.name && (
                    <div
                      style={{
                        position: "absolute",
                        bottom: "100%",
                        left: 0,
                        marginBottom: "8px",
                        zIndex: 10,
                        boxSizing: "border-box",
                        display: "flex",
                        flexDirection: "column",
                        gap: "6px",
                        padding: "6px 10px",
                        backgroundColor: "#FFFFFF",
                        border: "1px solid #E5E5E5",
                        boxShadow: "0px 1px 2px rgba(0, 0, 0, 0.1)",
                        borderRadius: radius.sm,
                        whiteSpace: "nowrap",
                      }}
                    >
                      <p style={{ margin: 0, fontFamily: fontFamily.heading, fontWeight: 400, fontSize: "12px", color: "#737373" }}>
                        {item.name}
                      </p>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span
                          style={{
                            width: "10px",
                            height: "10px",
                            borderRadius: "4px",
                            backgroundColor: colors.primary,
                            display: "inline-block",
                            flexShrink: 0,
                          }}
                        />
                        <span style={{ fontFamily: fontFamily.heading, fontWeight: 500, fontSize: "12px", color: "#0A0A0A" }}>
                          {item.count}
                        </span>
                      </div>
                    </div>
                  )}
                  <div
                    onMouseEnter={() => setHoveredProduct(item.name)}
                    onMouseLeave={() => setHoveredProduct(null)}
                    style={{
                      width: `${(item.count / maxPopularProductCount) * 100}%`,
                      backgroundColor: colors.primary,
                      borderRadius: "4px",
                      padding: "8px",
                      cursor: "default",
                    }}
                  >
                    <p
                      style={{
                        margin: 0,
                        fontFamily: fontFamily.heading,
                        fontSize: "12px",
                        color: colors.primaryLight,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {item.name}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ padding: "16px 24px 0" }}>
              <p style={footerTextStyle}>Showing most popular products for the last 6 months</p>
            </div>
          </Card>
        </div>

        {/* Quick links */}
        <div style={{ display: "flex", gap: "16px" }}>
          <Card style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: radius.md,
                  backgroundColor: colors.primaryLight,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Package size={24} color={colors.primary} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontFamily: fontFamily.heading, fontWeight: 600, fontSize: "18px", color: colors.foreground }}>
                  Product Management
                </h3>
                <p style={{ margin: 0, fontFamily: fontFamily.heading, fontWeight: 500, fontSize: "14px", color: colors.mutedForeground }}>
                  {productCount} products listed
                </p>
              </div>
            </div>
            <Link
              to="/admin/products"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                marginTop: "12px",
                fontFamily: fontFamily.heading,
                fontWeight: 500,
                fontSize: "14px",
                color: colors.primary,
                textDecoration: "none",
              }}
            >
              Manage products
              <ChevronRight size={15} color={colors.primary} />
            </Link>
          </Card>

          <Card style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: radius.md,
                  backgroundColor: colors.accent,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <ShoppingCart size={24} color={colors.accentForeground} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontFamily: fontFamily.heading, fontWeight: 600, fontSize: "18px", color: colors.foreground }}>
                  Order Management
                </h3>
                <p style={{ margin: 0, fontFamily: fontFamily.heading, fontWeight: 500, fontSize: "14px", color: colors.mutedForeground }}>
                  {pendingOrders} pending orders
                </p>
              </div>
            </div>
            <Link
              to="/admin/orders"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                marginTop: "12px",
                fontFamily: fontFamily.heading,
                fontWeight: 500,
                fontSize: "14px",
                color: colors.accentForeground,
                textDecoration: "none",
              }}
            >
              View orders
              <ChevronRight size={15} color={colors.accentForeground} />
            </Link>
          </Card>
        </div>

        {/* Recent Orders */}
        <Card style={{ padding: 0 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "16px 24px",
              borderBottom: `1.27px solid ${colors.border}`,
            }}
          >
            <h2 style={{ margin: 0, fontFamily: fontFamily.heading, fontWeight: 600, fontSize: "20px", color: colors.foreground }}>
              Recent Orders
            </h2>
            <Link
              to="/admin/orders"
              style={{
                fontFamily: fontFamily.heading,
                fontWeight: 500,
                fontSize: "14px",
                color: colors.primary,
                textDecoration: "none",
              }}
            >
              View all
            </Link>
          </div>

          <table style={{ width: "100%", tableLayout: "fixed", borderCollapse: "collapse" }}>
            <colgroup>
              <col style={{ width: "22%" }} />
              <col style={{ width: "28%" }} />
              <col style={{ width: "25%" }} />
              <col style={{ width: "25%" }} />
            </colgroup>
            <thead>
              <tr>
                <th style={{ textAlign: "left", padding: "12px 24px", fontFamily: fontFamily.heading, fontWeight: 600, fontSize: "12px", letterSpacing: "0.3px", textTransform: "uppercase", color: colors.mutedForeground }}>
                  ORDER ID
                </th>
                <th style={{ textAlign: "left", padding: "12px 24px", fontFamily: fontFamily.heading, fontWeight: 600, fontSize: "12px", letterSpacing: "0.3px", textTransform: "uppercase", color: colors.mutedForeground }}>
                  CUSTOMER
                </th>
                <th style={{ textAlign: "left", padding: "12px 24px", fontFamily: fontFamily.heading, fontWeight: 600, fontSize: "12px", letterSpacing: "0.3px", textTransform: "uppercase", color: colors.mutedForeground }}>
                  TOTAL
                </th>
                <th style={{ textAlign: "left", padding: "12px 24px", fontFamily: fontFamily.heading, fontWeight: 600, fontSize: "12px", letterSpacing: "0.3px", textTransform: "uppercase", color: colors.mutedForeground }}>
                  STATUS
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={4} style={{ padding: "40px 24px", textAlign: "center", color: colors.mutedForeground }}>
                    Memuat order...
                  </td>
                </tr>
              ) : loadError ? (
                <tr>
                  <td colSpan={4} style={{ padding: "40px 24px", textAlign: "center", color: colors.dangerForeground }}>
                    {loadError}
                  </td>
                </tr>
              ) : recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ padding: "40px 24px" }}>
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
                recentOrders.map((order) => (
                  <tr key={order.order_id}>
                    <td style={{ padding: "16px 24px", borderTop: `1.27px solid ${colors.border}`, fontFamily: "'Consolas', monospace", fontSize: "14px", color: colors.primary }}>
                      {order.order_id}
                    </td>
                    <td style={{ padding: "16px 24px", borderTop: `1.27px solid ${colors.border}`, fontFamily: fontFamily.heading, fontWeight: 400, fontSize: "14px", color: colors.foreground }}>
                      {order.customer_name}
                    </td>
                    <td style={{ padding: "16px 24px", borderTop: `1.27px solid ${colors.border}`, fontFamily: fontFamily.heading, fontWeight: 600, fontSize: "14px", color: colors.foreground }}>
                      {formatPrice(order.total)}
                    </td>
                    <td style={{ padding: "16px 24px", borderTop: `1.27px solid ${colors.border}` }}>
                      <Badge variant={STATUS_BADGE_VARIANT[order.fulfillment_status]}>
                        {STATUS_LABEL[order.fulfillment_status]}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  );
}

export default AdminDashboard;
