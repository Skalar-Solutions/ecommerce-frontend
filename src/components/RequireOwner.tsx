import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";

import { useAuth } from "../context/useAuth";

function RequireOwner({ children }: { children: ReactNode }) {
  const { isLoggedIn, isLoading, role } = useAuth();

  if (isLoading) {
    return null;
  }

  if (!isLoggedIn || role !== "owner") {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

export default RequireOwner;