import { useEffect, useState, type ReactNode } from "react";

import { AuthContext } from "./authContext";

const STORAGE_KEY = "satuklik_auth";
const MOCK_LOGGED_IN_EMAIL = "buyer@example.com";

function readStoredAuth(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(readStoredAuth);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, String(isLoggedIn));
  }, [isLoggedIn]);

  const login = () => setIsLoggedIn(true);
  const logout = () => setIsLoggedIn(false);

  return (
    <AuthContext.Provider
      value={{ isLoggedIn, email: isLoggedIn ? MOCK_LOGGED_IN_EMAIL : null, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}