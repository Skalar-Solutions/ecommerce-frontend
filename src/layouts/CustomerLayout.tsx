import type { CSSProperties } from "react";
import { Link, Outlet } from "react-router-dom";

import { useCart } from "../context/useCart";
import { colors, fontFamily, radius, spacing } from "../styles/theme";

const navLinkStyle: CSSProperties = {
  color: "#334155",
  textDecoration: "none",
  fontWeight: 500,
};

function CustomerLayout() {
  const { totalCount } = useCart();

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <header
        style={{
          padding: `${spacing.md} ${spacing.xl}`,
          backgroundColor: colors.card,
          borderBottom: `1px solid ${colors.border}`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Link
          to="/"
          style={{
            fontFamily: fontFamily.heading,
            fontWeight: 700,
            fontSize: "20px",
            color: colors.primary,
            textDecoration: "none",
          }}
        >
          SatuKlik
        </Link>

        <nav style={{ display: "flex", gap: spacing.lg, alignItems: "center" }}>
          <Link to="/" style={navLinkStyle}>
            Home
          </Link>
          <Link to="/login" style={navLinkStyle}>
            Login
          </Link>
          <Link to="/checkout" style={navLinkStyle}>
            Checkout
          </Link>
          <Link to="/cart" style={{ ...navLinkStyle, position: "relative" }}>
            Cart
            {totalCount > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: "-8px",
                  right: "-14px",
                  backgroundColor: colors.danger,
                  color: "#fff",
                  borderRadius: radius.pill,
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

      <main style={{ flex: 1, padding: spacing.xl, backgroundColor: colors.background }}>
        <Outlet />
      </main>

      <footer
        style={{
          padding: `${spacing.md} ${spacing.xl}`,
          backgroundColor: colors.card,
          borderTop: `1px solid ${colors.border}`,
          textAlign: "center",
          color: colors.textSecondary,
          fontSize: "14px",
        }}
      >
        © 2026 SatuKlik
      </footer>
    </div>
  );
}

export default CustomerLayout;