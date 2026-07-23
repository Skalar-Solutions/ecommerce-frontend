import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../context/useAuth";
import { colors, fontFamily, radius, spacing } from "../styles/theme";

const NAV_ITEMS = [
  { label: "Products", path: "/admin/products" },
  { label: "Orders", path: "/admin/orders" },
];

function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { email, logout } = useAuth();

  const handleSignOut = () => {
    logout();
    navigate("/");
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <aside
        style={{
          width: "220px",
          backgroundColor: colors.card,
          borderRight: `1px solid ${colors.border}`,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div style={{ padding: spacing.lg }}>
            <span
              style={{
                fontFamily: fontFamily.heading,
                fontWeight: 700,
                fontSize: "18px",
                color: colors.primary,
              }}
            >
              Satuklik Admin
            </span>
          </div>

          <nav style={{ display: "flex", flexDirection: "column", padding: `0 ${spacing.sm}` }}>
            {NAV_ITEMS.map((item) => {
              const isActive = location.pathname.startsWith(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  style={{
                    padding: "10px 16px",
                    borderRadius: radius.sm,
                    marginBottom: spacing.xs,
                    textDecoration: "none",
                    fontWeight: 600,
                    color: isActive ? colors.primary : colors.textSecondary,
                    backgroundColor: isActive ? colors.infoBg : "transparent",
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div style={{ padding: spacing.lg, borderTop: `1px solid ${colors.border}` }}>
          <p style={{ margin: 0, fontWeight: 600, color: colors.textPrimary, fontSize: "14px" }}>
            Store Owner
          </p>
          <p
            style={{
              margin: `${spacing.xs} 0 ${spacing.sm}`,
              color: colors.textSecondary,
              fontSize: "13px",
            }}
          >
            {email}
          </p>
          <button
            onClick={handleSignOut}
            style={{
              border: "none",
              background: "none",
              color: colors.textSecondary,
              cursor: "pointer",
              fontSize: "13px",
              padding: 0,
            }}
          >
            Sign out
          </button>
        </div>
      </aside>

      <main style={{ flex: 1, padding: spacing.xl, backgroundColor: colors.background }}>
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;