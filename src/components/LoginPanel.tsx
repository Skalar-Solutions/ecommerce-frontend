import { ArrowLeft, LayoutDashboard, ShoppingBag } from "lucide-react";

import { colors, fontFamily, radius } from "../styles/theme";

interface LoginPanelProps {
  onGoogleLogin: () => void;
  onOwnerLogin?: () => void;
  onBack?: () => void;
}

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M19.6 10.23c0-.68-.06-1.36-.19-2.02H10v3.83h5.4a4.62 4.62 0 0 1-2 3.03v2.5h3.23c1.9-1.75 2.97-4.32 2.97-7.34Z"
        fill="#4285F4"
      />
      <path
        d="M10 20c2.7 0 4.97-.89 6.63-2.42l-3.23-2.5c-.9.6-2.05.95-3.4.95-2.6 0-4.8-1.76-5.59-4.12H1.08v2.59A10 10 0 0 0 10 20Z"
        fill="#34A853"
      />
      <path d="M4.41 11.9a6 6 0 0 1 0-3.8V5.5H1.08a10 10 0 0 0 0 9l3.33-2.6Z" fill="#FBBC05" />
      <path
        d="M10 3.98c1.47 0 2.79.5 3.82 1.5l2.87-2.87A9.55 9.55 0 0 0 10 0 10 10 0 0 0 1.08 5.5l3.33 2.6C5.2 5.74 7.4 3.98 10 3.98Z"
        fill="#EA4335"
      />
    </svg>
  );
}

function LoginPanel({ onGoogleLogin, onOwnerLogin, onBack }: LoginPanelProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div
        style={{
          width: "56px",
          height: "56px",
          borderRadius: radius.lg,
          backgroundColor: colors.primary,
          boxShadow: "0px 4px 6px rgba(30, 58, 138, 0.3)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <ShoppingBag size={28} color="#FFFFFF" />
      </div>

      <h2
        style={{
          margin: 0,
          marginTop: "16px",
          fontFamily: fontFamily.heading,
          fontWeight: 700,
          fontSize: "24px",
          color: "#0F172A",
          textAlign: "center",
        }}
      >
        Welcome to Satuklik
      </h2>
      <p
        style={{
          margin: 0,
          marginTop: "6px",
          fontFamily: fontFamily.heading,
          fontWeight: 400,
          fontSize: "14px",
          color: colors.mutedForeground,
          textAlign: "center",
        }}
      >
        Sign in to continue to your account
      </p>

      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "12px", marginTop: "32px" }}>
        <button
          type="button"
          onClick={onGoogleLogin}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "12px",
            width: "100%",
            height: "48px",
            backgroundColor: "#FFFFFF",
            border: `1.27px solid ${colors.border}`,
            borderRadius: radius.md,
            fontFamily: fontFamily.heading,
            fontWeight: 600,
            fontSize: "14px",
            color: "#0F172A",
            cursor: "pointer",
          }}
        >
          <GoogleIcon />
          Continue with Google
        </button>

        {onOwnerLogin && (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <span style={{ flex: 1, height: "1px", backgroundColor: colors.border }} />
              <span
                style={{
                  fontFamily: fontFamily.heading,
                  fontWeight: 500,
                  fontSize: "12px",
                  color: "#94A3B8",
                }}
              >
                OR
              </span>
              <span style={{ flex: 1, height: "1px", backgroundColor: colors.border }} />
            </div>

            <button
              type="button"
              onClick={onOwnerLogin}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "12px",
                width: "100%",
                height: "48px",
                backgroundColor: colors.accent,
                border: `1.27px solid ${colors.primaryLightActive}`,
                borderRadius: radius.md,
                fontFamily: fontFamily.heading,
                fontWeight: 600,
                fontSize: "14px",
                color: colors.primary,
                cursor: "pointer",
              }}
            >
              <LayoutDashboard size={18} color={colors.primary} />
              Sign in as Owner
            </button>
          </>
        )}
      </div>

      <p
        style={{
          margin: 0,
          marginTop: "24px",
          fontFamily: fontFamily.heading,
          fontWeight: 400,
          fontSize: "12px",
          lineHeight: "16px",
          color: "#94A3B8",
          textAlign: "center",
        }}
      >
        By signing in, you agree to our <strong style={{ fontWeight: 700 }}>Terms of Service</strong> and{" "}
        <strong style={{ fontWeight: 700 }}>Privacy Policy</strong>.
      </p>

      {onBack && (
        <button
          type="button"
          onClick={onBack}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            marginTop: "24px",
            padding: 0,
            border: "none",
            background: "none",
            fontFamily: fontFamily.heading,
            fontWeight: 500,
            fontSize: "14px",
            color: colors.mutedForeground,
            cursor: "pointer",
          }}
        >
          <ArrowLeft size={15} color={colors.mutedForeground} />
          Back to Product
        </button>
      )}
    </div>
  );
}

export default LoginPanel;