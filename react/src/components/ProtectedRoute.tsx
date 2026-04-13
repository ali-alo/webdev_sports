import { Navigate } from "react-router-dom";
import { getStoredUser } from "../lib/auth";

export function ProtectedRoute({ children }: { children: JSX.Element }) {
  const user = getStoredUser();

  if (!user || !user.token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}