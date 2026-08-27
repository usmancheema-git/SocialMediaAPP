import { createContext } from "react";
import type { AuthUser } from "@/types/user";

/**
 * The context object lives in its own module (no component export) because
 * `react-refresh/only-export-components` is an **error** in this project's ESLint
 * config, and a `createContext()` call does not qualify as a constant export.
 * `AuthProvider.tsx` holds the component; `hooks/useAuth.ts` holds the hook.
 */

export interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  /**
   * True while the stored token is being revalidated on boot. Route guards must
   * render a loading state during this window instead of redirecting, or the
   * login page flashes on every refresh (AGENTS.md §9.4).
   */
  isBootstrapping: boolean;
  /** Re-reads `users/account/me`, e.g. after follow/unfollow changes counts. */
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
