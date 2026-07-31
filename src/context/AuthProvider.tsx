import { useCallback, useEffect, useState, type ReactNode } from "react";

import { getAuthMe, logoutRequest, type UserRole } from "../lib/api";
import { AuthContext } from "./authContext";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [email, setEmail] = useState<string | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    try {
      const me = await getAuthMe();
      setEmail(me?.email ?? null);
      setRole(me?.role ?? null);
    } catch (error) {
      console.error("Failed to check auth session", error);
      setEmail(null);
      setRole(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial session check on mount, this IS the external sync
    refresh();
  }, [refresh]);

  const logout = useCallback(async () => {
    await logoutRequest();
    setEmail(null);
    setRole(null);
  }, []);

  return (
    <AuthContext.Provider value={{ isLoggedIn: Boolean(email), isLoading, email, role, refresh, logout }}>
      {children}
    </AuthContext.Provider>
  );
}