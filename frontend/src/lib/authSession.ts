import { tokenStorage } from "./tokenStorage";
import type { AuthUser } from "@/types/user";

/**
 * Observable auth session.
 *
 * WHY THIS EXISTS AS A STANDALONE STORE (and not just React state):
 * The Login/Signup forms are owned by the developer and must not be modified
 * (AGENTS.md §20.4). Those forms call `loginUser()` from `src/api/auth.api.ts`
 * and discard the result, so they cannot themselves put the token into a React
 * context.
 *
 * So `auth.api.ts` writes into this store as a side effect of a successful
 * login/register, and `AuthContext` subscribes to it via `useSyncExternalStore`.
 * A successful login therefore flips app-wide auth state — and because `/login`
 * is wrapped in `PublicOnlyRoute`, that flip performs the post-login redirect
 * with zero changes to the form.
 *
 * If the auth forms are ever refactored to use the `useLogin` hook, this store
 * can stay exactly as it is; only the caller moves.
 */

type Listener = () => void;

export interface SessionSnapshot {
  token: string | null;
  user: AuthUser | null;
}

const listeners = new Set<Listener>();

/**
 * `useSyncExternalStore` compares snapshots by reference, so we hold one frozen
 * object and only replace it when something actually changed. Returning a fresh
 * object on every read would cause an infinite render loop.
 */
let snapshot: SessionSnapshot = {
  token: tokenStorage.getToken(),
  user: tokenStorage.getCachedUser<AuthUser>(),
};

function emit(): void {
  for (const listener of listeners) listener();
}

function commit(next: SessionSnapshot): void {
  if (next.token === snapshot.token && next.user === snapshot.user) return;
  snapshot = next;
  emit();
}

export const authSession = {
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  getSnapshot(): SessionSnapshot {
    return snapshot;
  },

  getToken(): string | null {
    return snapshot.token;
  },

  /** Called after a successful login. Persists and notifies subscribers. */
  start(token: string, user: AuthUser | null): void {
    tokenStorage.setToken(token);
    if (user) tokenStorage.setCachedUser(user);
    commit({ token, user });
  },

  /** Replaces the user after `/account/me`, a bio edit, or an avatar change. */
  setUser(user: AuthUser | null): void {
    if (user) {
      tokenStorage.setCachedUser(user);
    }
    commit({ token: snapshot.token, user });
  },

  /** Clears everything. Safe to call when already signed out. */
  end(): void {
    tokenStorage.clear();
    commit({ token: null, user: null });
  },
};
