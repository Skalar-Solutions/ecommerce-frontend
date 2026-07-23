import { useEffect, useState, type ReactNode } from "react";

import { AuthContext, type UserRole } from "./authContext";

const STORAGE_KEY = "satuklik_auth";
const MOCK_CUSTOMER_EMAIL = "buyer@example.com";
const MOCK_OWNER_EMAIL = "owner@satuklik.com";

interface StoredAuth {
  isLoggedIn: boolean;
  role: UserRole | null;
}

function readStoredAuth(): StoredAuth {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { isLoggedIn: false, role: null };
    return JSON.parse(raw) as StoredAuth;
  } catch {
    return { isLoggedIn: false, role: null };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<StoredAuth>(readStoredAuth);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
  }, [auth]);

  const login = (role: UserRole = "customer") => {
    setAuth({ isLoggedIn: true, role });
  };

  const logout = () => {
    setAuth({ isLoggedIn: false, role: null });
  };

  const email = auth.isLoggedIn
    ? auth.role === "owner"
      ? MOCK_OWNER_EMAIL
      : MOCK_CUSTOMER_EMAIL
    : null;

  return (
    <AuthContext.Provider value={{ isLoggedIn: auth.isLoggedIn, email, role: auth.role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}