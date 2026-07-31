import { Link, Outlet, useNavigate } from "react-router-dom";
import { ShoppingCart } from "lucide-react";

import { useCart } from "../context/useCart";
import { useAuth } from "../context/useAuth";
import { colors, radius, spacing } from "../styles/theme";
import logo from "../assets/logo.svg";

function CustomerLayout() {
  const { totalCount } = useCart();
  const { isLoggedIn, email, logout } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await logout();
    navigate("/");
  };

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
        <Link to="/" style={{ display: "flex", alignItems: "center" }}>
          <img src={logo} alt="Satuklik" style={{ height: "32px" }} />
        </Link>

        <div style={{ display: "flex", gap: spacing.lg, alignItems: "center" }}>
          <Link to="/cart" style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <ShoppingCart size={24} color={colors.foreground} />
            {totalCount > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: "-6px",
                  right: "-6px",
                  backgroundColor: colors.primary,
                  color: "#fff",
                  borderRadius: "50%",
                  width: "18px",
                  height: "18px",
                  fontSize: "11px",
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {totalCount}
              </span>
            )}
          </Link>

          {isLoggedIn ? (
            <div style={{ display: "flex", alignItems: "center", gap: spacing.sm }}>
              <div
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  backgroundColor: colors.primaryLight,
                  color: colors.primary,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: "13px",
                }}
              >
                {email?.charAt(0).toUpperCase()}
              </div>
              <span style={{ color: colors.foreground, fontSize: "14px" }}>{email}</span>
              <button
                onClick={handleSignOut}
                style={{
                  border: "none",
                  background: "none",
                  color: colors.mutedForeground,
                  cursor: "pointer",
                  fontSize: "14px",
                }}
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              style={{
                backgroundColor: colors.primary,
                color: "#fff",
                padding: "8px 20px",
                borderRadius: radius.pill,
                fontWeight: 600,
                fontSize: "14px",
                textDecoration: "none",
              }}
            >
              Sign In
            </Link>
          )}
        </div>
      </header>

      <main style={{ flex: 1, padding: spacing.xl, backgroundColor: colors.background }}>
        <Outlet />
      </main>

      <footer
        style={{
          padding: `${spacing.md} ${spacing.xl}`,
          backgroundColor: colors.card,
          borderTop: `1px solid ${colors.border}`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: spacing.sm,
        }}
      >
        <img src={logo} alt="Satuklik" style={{ height: "20px" }} />
        <span style={{ color: colors.mutedForeground, fontSize: "13px" }}>
          © 2026 Satuklik. All rights reserved.
        </span>
        <span style={{ color: colors.inputForeground, fontSize: "13px" }}>
          Secure payments powered by Xendit
        </span>
      </footer>
    </div>
  );
}

export default CustomerLayout;