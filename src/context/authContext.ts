import { createContext } from "react";

export type UserRole = "customer" | "owner";

export interface AuthContextValue {
  isLoggedIn: boolean;
  email: string | null;
  role: UserRole | null;
  login: (role?: UserRole) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);