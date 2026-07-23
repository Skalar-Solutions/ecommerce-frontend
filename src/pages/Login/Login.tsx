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
    login("customer");
    navigate(redirectTo, { replace: true });
  };

  const handleOwnerLogin = () => {
    login("owner");
    navigate("/admin/products", { replace: true });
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

      <div style={{ marginTop: "24px", paddingTop: "16px", borderTop: "1px dashed #ccc" }}>
        <p style={{ color: "#888", fontSize: "13px" }}>
          Testing only — belum ada login owner beneran (nunggu BE Auth Foundation seed akun
          owner):
        </p>
        <button
          onClick={handleOwnerLogin}
          style={{ padding: "8px 16px", fontSize: "14px", cursor: "pointer" }}
        >
          Login as Owner (dev only)
        </button>
      </div>
    </div>
  );
}

export default Login;