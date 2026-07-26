import { createContext } from "react";

export interface AuthContextValue {
  isLoggedIn: boolean;
  email: string | null;
  login: () => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);