import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { LogOut, LayoutDashboard, Package, ShoppingCart, ShoppingBag } from "lucide-react";

import { useAuth } from "../context/useAuth";
import { colors, fontFamily, radius, spacing } from "../styles/theme";
import Modal from "../components/Modal";
import Button from "../components/Button";

const NAV_ITEMS = [
  { label: "Dashboard", path: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Products", path: "/admin/products", icon: Package, exact: false },
  { label: "Orders", path: "/admin/orders", icon: ShoppingCart, exact: false },
];

function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { email, logout } = useAuth();
  const [isSignOutOpen, setIsSignOutOpen] = useState(false);

  const handleSignOut = async () => {
    await logout();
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
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: spacing.lg,
              borderBottom: `1.27px solid ${colors.border}`,
            }}
          >
            <div
              style={{
                width: "32px",
                height: "32px",
                borderRadius: radius.sm,
                backgroundColor: colors.primary,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <ShoppingBag size={16} color="#FFFFFF" />
            </div>
            <span
              style={{
                fontFamily: fontFamily.heading,
                fontWeight: 700,
                fontSize: "14px",
                color: colors.primary,
              }}
            >
              Satuklik Admin
            </span>
          </div>

          <nav style={{ display: "flex", flexDirection: "column", gap: "4px", padding: `0 ${spacing.sm}` }}>
            {NAV_ITEMS.map((item) => {
              const isActive = item.exact
                ? location.pathname === item.path
                : location.pathname.startsWith(item.path);
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "10px 12px",
                    borderRadius: radius.md,
                    textDecoration: "none",
                    fontFamily: fontFamily.heading,
                    fontWeight: isActive ? 600 : 500,
                    fontSize: "14px",
                    color: isActive ? colors.primary : colors.iconDefault,
                    backgroundColor: isActive ? colors.accent : "transparent",
                  }}
                >
                  <Icon size={17} color={isActive ? colors.primary : colors.iconDefault} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div style={{ padding: "16px 12px", borderTop: `1px solid ${colors.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "0 8px" }}>
            <div
              style={{
                width: "29px",
                height: "30px",
                borderRadius: radius.pill,
                backgroundColor: "#7C94FF",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: fontFamily.heading,
                fontWeight: 500,
                fontSize: "14px",
                flexShrink: 0,
              }}
            >
              {email?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p
                style={{
                  margin: 0,
                  fontFamily: fontFamily.heading,
                  fontWeight: 600,
                  color: colors.foreground,
                  fontSize: "12px",
                  lineHeight: "16px",
                }}
              >
                Store Owner
              </p>
              <p
                style={{
                  margin: 0,
                  fontFamily: fontFamily.heading,
                  fontWeight: 400,
                  color: colors.inputForeground,
                  fontSize: "12px",
                  lineHeight: "16px",
                }}
              >
                {email}
              </p>
            </div>
          </div>
          <div style={{ paddingTop: "12px" }}>
            <button
              onClick={() => setIsSignOutOpen(true)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                width: "100%",
                padding: "8px 12px",
                borderRadius: radius.md,
                border: "none",
                background: "none",
                color: colors.iconDefault,
                fontFamily: fontFamily.heading,
                fontWeight: 500,
                fontSize: "14px",
                cursor: "pointer",
              }}
            >
              <LogOut size={15} color={colors.iconDefault} />
              Sign out
            </button>
          </div>
        </div>
      </aside>

      <main style={{ flex: 1, padding: spacing.xl, backgroundColor: colors.background }}>
        <Outlet />
      </main>

      <Modal isOpen={isSignOutOpen} onClose={() => setIsSignOutOpen(false)}>
        <div
          style={{
            width: "48px",
            height: "48px",
            margin: "0 auto",
            borderRadius: radius.pill,
            backgroundColor: "#FEF2F2",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <LogOut size={23} color={colors.dangerForeground} />
        </div>
        <h3
          style={{
            margin: 0,
            paddingTop: "16px",
            fontFamily: fontFamily.heading,
            fontWeight: 600,
            fontSize: "18px",
            color: colors.foreground,
          }}
        >
          Sign Out
        </h3>
        <p
          style={{
            margin: 0,
            paddingTop: "8px",
            fontFamily: fontFamily.heading,
            fontWeight: 400,
            fontSize: "14px",
            lineHeight: "20px",
            color: colors.iconDefault,
          }}
        >
          Are you sure you want to <strong>Sign out?</strong>
        </p>
        <div style={{ display: "flex", gap: "12px", paddingTop: "24px" }}>
          <Button
            variant="outline"
            onClick={() => setIsSignOutOpen(false)}
            style={{ flex: 1, padding: "10px 20px", fontSize: "14px" }}
          >
            Cancel
          </Button>
          <button
            onClick={handleSignOut}
            style={{
              flex: 1,
              padding: "10px 20px",
              backgroundColor: colors.dangerForeground,
              color: "#fff",
              border: "none",
              borderRadius: radius.md,
              fontFamily: fontFamily.heading,
              fontWeight: 600,
              fontSize: "14px",
              cursor: "pointer",
            }}
          >
            Logout
          </button>
        </div>
      </Modal>
    </div>
  );
}

export default AdminLayout;