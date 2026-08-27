import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { authSession } from "@/lib/authSession";
import { fetchCurrentUser, logoutUser } from "@/api/auth.api";
import { AuthContext, type AuthContextValue } from "./auth-context";

export interface AuthProviderProps {
  children: ReactNode;
}

/**
 * Bridges the external `authSession` store into React.
 *
 * `useSyncExternalStore` is the correct primitive here: the session is mutated
 * from outside the React tree (by `api/auth.api.ts`, and by the axios 401
 * interceptor), and this hook guarantees tearing-free reads of that state.
 *
 * The provider itself owns only one piece of extra state — whether the boot-time
 * revalidation is still in flight.
 */
export default function AuthProvider({ children }: AuthProviderProps) {
  const session = useSyncExternalStore(authSession.subscribe, authSession.getSnapshot);

  // If there is no stored token there is nothing to revalidate, so skip straight
  // to "resolved" and avoid a pointless loading screen on first visit.
  const [isBootstrapping, setIsBootstrapping] = useState(() => Boolean(authSession.getToken()));

  useEffect(() => {
    // No `setIsBootstrapping(false)` here: the initializer above already resolved
    // to `false` in this branch, and a synchronous state update inside an effect
    // body costs an extra render pass (`react-hooks/set-state-in-effect`).
    if (!authSession.getToken()) return;

    let cancelled = false;

    fetchCurrentUser()
      .catch(() => {
        // A 401 already cleared the session in the axios interceptor. Any other
        // failure (offline, server down) leaves the cached user in place so the
        // app stays usable — the next protected call will surface the real error.
      })
      .finally(() => {
        if (!cancelled) setIsBootstrapping(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const refreshUser = useCallback(async () => {
    await fetchCurrentUser();
  }, []);

  const logout = useCallback(async () => {
    await logoutUser();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session.user,
      token: session.token,
      isAuthenticated: Boolean(session.token),
      isBootstrapping,
      refreshUser,
      logout,
    }),
    [session.user, session.token, isBootstrapping, refreshUser, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
