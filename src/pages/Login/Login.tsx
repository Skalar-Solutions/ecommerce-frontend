import { useLocation } from "react-router-dom";

import { getGoogleLoginUrl } from "../../lib/api";
import { colors, radius, spacing } from "../../styles/theme";
import LoginPanel from "../../components/LoginPanel";

interface LoginLocationState {
  redirectTo?: string;
}

function Login() {
  const location = useLocation();
  const state = location.state as LoginLocationState | null;
  const redirectTo = state?.redirectTo;

  const handleGoogleLogin = () => {
    window.location.href = getGoogleLoginUrl(redirectTo);
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", padding: `${spacing.xl} 0` }}>
      <div
        style={{
          boxSizing: "border-box",
          width: "100%",
          maxWidth: "448px",
          padding: "40px",
          backgroundColor: colors.card,
          border: `1.27px solid ${colors.border}`,
          boxShadow: "0px 10px 15px rgba(15, 23, 42, 0.1)",
          borderRadius: radius.lg,
        }}
      >
        <LoginPanel onGoogleLogin={handleGoogleLogin} />
      </div>
    </div>
  );
}

export default Login;