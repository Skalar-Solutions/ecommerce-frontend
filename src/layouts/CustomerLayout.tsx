import { Link, Outlet } from "react-router-dom";

import { useCart } from "../context/useCart";

function CustomerLayout() {
  const { totalCount } = useCart();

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

        <nav style={{ display: "flex", gap: "16px", alignItems: "center" }}>
          <Link to="/">Home</Link>
          <Link to="/login">Login</Link>
          <Link to="/checkout">Checkout</Link>
          <Link to="/cart" style={{ position: "relative" }}>
            Cart
            {totalCount > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: "-8px",
                  right: "-14px",
                  backgroundColor: "#b3261e",
                  color: "#fff",
                  borderRadius: "999px",
                  fontSize: "11px",
                  fontWeight: 700,
                  padding: "1px 6px",
                  minWidth: "16px",
                  textAlign: "center",
                }}
              >
                {totalCount}
              </span>
            )}
          </Link>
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