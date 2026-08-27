import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import FullPageLoader from "@/components/layout/FullPageLoader";

/**
 * Gate for authenticated routes.
 *
 * While the stored token is being revalidated we render a loader instead of
 * redirecting — redirecting early would flash the login page on every refresh
 * (AGENTS.md §9.4). The attempted location is passed along so `PublicOnlyRoute`
 * can return the user there after signing in.
 */
export default function ProtectedRoute() {
  const { isAuthenticated, isBootstrapping } = useAuth();
  const location = useLocation();

  if (isBootstrapping) {
    return <FullPageLoader label="Checking your session" />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
