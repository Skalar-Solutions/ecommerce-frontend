import { useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/useAuth";

interface LoginLocationState {
  redirectTo?: string;
}

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const state = location.state as LoginLocationState | null;
  const redirectTo = state?.redirectTo ?? "/checkout";

  const handleGoogleLogin = () => {
    login();
    navigate(redirectTo, { replace: true });
  };

  return (
    <div>
      <h1>Login</h1>
      <p style={{ color: "#555" }}>Masuk pakai akun Google buat lanjut checkout.</p>
      <button
        onClick={handleGoogleLogin}
        style={{ padding: "12px 24px", fontSize: "16px", cursor: "pointer" }}
      >
        Login with Google
      </button>
    </div>
  );
}

export default Login;