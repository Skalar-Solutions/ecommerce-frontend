import { Link, Outlet } from "react-router-dom";

function AdminLayout() {
  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <aside
        style={{
          width: "200px",
          backgroundColor: "#f5f5f5",
          padding: "24px 16px",
          borderRight: "1px solid #ddd",
        }}
      >
        <h2 style={{ fontSize: "18px" }}>SatuKlik Admin</h2>
        <nav style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "24px" }}>
          <Link to="/admin/products">Products</Link>
          <Link to="/admin/orders">Orders</Link>
        </nav>
      </aside>

      <main style={{ flex: 1, padding: "24px" }}>
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;