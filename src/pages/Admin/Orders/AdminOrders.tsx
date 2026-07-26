import { useState, type CSSProperties } from "react";

import { adminOrders as initialOrders } from "../../../data/adminOrders";
import type { AdminOrder, FulfillmentStatus } from "../../../types/adminOrder";

const STATUS_OPTIONS: { value: FulfillmentStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "diproses", label: "Diproses" },
  { value: "selesai", label: "Selesai" },
];

const STATUS_BADGE_STYLE: Record<FulfillmentStatus, CSSProperties> = {
  pending: { backgroundColor: "#fff3cd", color: "#856404" },
  diproses: { backgroundColor: "#cfe2ff", color: "#084298" },
  selesai: { backgroundColor: "#d1e7dd", color: "#0f5132" },
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
}

function sortByNewest(orders: AdminOrder[]): AdminOrder[] {
  return [...orders].sort((a, b) => b.created_at.localeCompare(a.created_at));
}

const thStyle: CSSProperties = { textAlign: "left", borderBottom: "1px solid #ccc", padding: "8px" };
const tdStyle: CSSProperties = { borderBottom: "1px solid #eee", padding: "8px" };

function AdminOrders() {
  const [orders, setOrders] = useState<AdminOrder[]>(() => sortByNewest(initialOrders));

  const handleStatusChange = (orderId: string, status: FulfillmentStatus) => {
    setOrders((prev) =>
      prev.map((order) => (order.order_id === orderId ? { ...order, status } : order))
    );
  };

  return (
    <div>
      <h1>Order Management</h1>

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={thStyle}>Order ID</th>
            <th style={thStyle}>Nama Pembeli</th>
            <th style={thStyle}>Total</th>
            <th style={thStyle}>Status</th>
            <th style={thStyle}>Ubah Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.order_id}>
              <td style={tdStyle}>{order.order_id}</td>
              <td style={tdStyle}>{order.customer_name}</td>
              <td style={tdStyle}>{formatPrice(order.total)}</td>
              <td style={tdStyle}>
                <span
                  style={{
                    padding: "2px 10px",
                    borderRadius: "4px",
                    fontSize: "13px",
                    fontWeight: 600,
                    ...STATUS_BADGE_STYLE[order.status],
                  }}
                >
                  {STATUS_OPTIONS.find((option) => option.value === order.status)?.label}
                </span>
              </td>
              <td style={tdStyle}>
                <select
                  value={order.status}
                  onChange={(e) =>
                    handleStatusChange(order.order_id, e.target.value as FulfillmentStatus)
                  }
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AdminOrders;