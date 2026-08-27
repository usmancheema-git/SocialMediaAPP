import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import FullPageLoader from "@/components/layout/FullPageLoader";

interface RedirectState {
  from?: { pathname?: string };
}

/**
 * Gate for `/login` and `/register`.
 *
 * This component is also what makes the post-login redirect work without
 * touching the login form: `api/auth.api.ts` writes the token into
 * `authSession`, the session flip re-renders this guard, and the `<Navigate>`
 * below fires (AGENTS.md §19 — the auth forms are owned by the developer).
 */
export default function PublicOnlyRoute() {
  const { isAuthenticated, isBootstrapping } = useAuth();
  const location = useLocation();

  if (isBootstrapping) {
    return <FullPageLoader label="Checking your session" />;
  }

  if (isAuthenticated) {
    const state = location.state as RedirectState | null;
    return <Navigate to={state?.from?.pathname ?? "/"} replace />;
  }

  return <Outlet />;
}
