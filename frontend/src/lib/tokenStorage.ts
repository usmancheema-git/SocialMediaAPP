/**
 * The single place the access token touches persistent storage.
 *
 * Storage choice: localStorage (AGENTS.md §9.3). The backend already sets
 * `accessToken` / `refreshToken` cookies WITHOUT `httpOnly`, so those tokens are
 * already readable by any script on the page — localStorage adds no incremental
 * XSS exposure while giving reliable session persistence.
 *
 * Everything is funnelled through this module so the strategy can be swapped by
 * editing one file. Access is wrapped in try/catch because localStorage throws
 * in private-mode Safari and when storage quota is exhausted.
 */

const ACCESS_TOKEN_KEY = "socialhub.accessToken";
const USER_KEY = "socialhub.user";

function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeRaw(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage unavailable — session simply won't persist across reloads */
  }
}

function removeRaw(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* nothing to do */
  }
}

export const tokenStorage = {
  getToken(): string | null {
    return readRaw(ACCESS_TOKEN_KEY);
  },

  setToken(token: string): void {
    writeRaw(ACCESS_TOKEN_KEY, token);
  },

  /**
   * Cached user, used to paint the UI on first render before
   * `GET users/account/me` confirms the session. Never trusted for
   * authorization — the backend is the authority.
   */
  getCachedUser<T>(): T | null {
    const raw = readRaw(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      removeRaw(USER_KEY);
      return null;
    }
  },

  setCachedUser(user: unknown): void {
    writeRaw(USER_KEY, JSON.stringify(user));
  },

  clear(): void {
    removeRaw(ACCESS_TOKEN_KEY);
    removeRaw(USER_KEY);
  },
};
