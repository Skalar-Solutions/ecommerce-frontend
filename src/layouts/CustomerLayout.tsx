import { Link, Outlet } from "react-router-dom";

function CustomerLayout() {
  return (
    <>
      <header
        style={{
          padding: "16px 24px",
          backgroundColor: "#f5f5f5",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h2>SatuKlik</h2>

        <nav style={{ display: "flex", gap: "16px" }}>
          <Link to="/">Home</Link>
          <Link to="/login">Login</Link>
          <Link to="/checkout">Checkout</Link>
        </nav>
      </header>

      <main style={{ padding: "24px" }}>
        <Outlet />
      </main>

      <footer
        style={{
          padding: "16px 24px",
          backgroundColor: "#f5f5f5",
          textAlign: "center",
        }}
      >
        © 2026 SatuKlik
      </footer>
    </>
  );
}

export default CustomerLayout;