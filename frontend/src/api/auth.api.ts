import api from "@/lib/axios";
import { authSession } from "@/lib/authSession";
import { normalizeAuthUser, type AuthUser } from "@/types/user";
import type { ApiEnvelope, BareResult } from "@/types/api";
import { type LoginUserFormData, type RegisterUserFormData } from "@/Schemas/auth.schema";

/**
 * Auth service layer.
 *
 * This module is the ONLY place that writes to `authSession`. It does so as a
 * side effect of a successful login/register, because the Login and Register
 * forms are owned by the developer and must not be modified (AGENTS.md §20.4) —
 * they call these functions and largely discard the result.
 *
 * That side effect is what makes the post-login redirect work: `PublicOnlyRoute`
 * observes the session flip and navigates. See `src/lib/authSession.ts`.
 */

export interface LoginResult {
  user: AuthUser | null;
  accessToken: string;
  /**
   * `LoginUserForm` does `toast.success(response.message)`. The backend's login
   * response has no `message` field, which is why that toast used to read
   * "undefined" (AGENTS.md §22 F7 / B1). We synthesise one here so the existing
   * form works untouched.
   */
  message: string;
}

/** Bare (unwrapped) login response — see AGENTS.md §8.3. */
interface RawLoginResponse {
  success?: boolean;
  user?: unknown;
  accessToken?: unknown;
}

export const registerUser = async (data: RegisterUserFormData) => {
  const formData = new FormData();

  formData.append("username", data.username);
  formData.append("email", data.email);
  formData.append("password", data.password);

  if (data.profilePicture && data.profilePicture.length > 0) {
    formData.append("profilePic", data.profilePicture[0]);
  }

  // No explicit Content-Type: the previous value ("multipart/formdata") was
  // both misspelled and missing the required boundary, so multer could not parse
  // the body. Letting axios set the header from the FormData instance is the fix.
  const response = await api.post<ApiEnvelope<{ success: boolean; user: unknown }>>(
    "users/auth/register",
    formData,
  );

  // Register does NOT return a token, so the user still has to log in.
  // `normalizeAuthUser` also drops the bcrypt hash the backend leaks here
  // (AGENTS.md §22 B8) — important, because the form console.logs this value.
  return {
    user: normalizeAuthUser(response.data?.data?.user),
    message: response.data?.message ?? "Account created",
  };
};

export const loginUser = async (data: LoginUserFormData): Promise<LoginResult> => {
  // The single field accepts either identifier; the backend expects one or the
  // other, never both.
  const body = data.identifier.includes("@")
    ? { email: data.identifier, password: data.password }
    : { username: data.identifier, password: data.password };

  const response = await api.post<RawLoginResponse>("users/auth/login", body);

  const accessToken =
    typeof response.data?.accessToken === "string" ? response.data.accessToken : "";
  const user = normalizeAuthUser(response.data?.user);

  if (!accessToken) {
    // Defensive: a 200 with no token would otherwise leave the app in a state
    // where it thinks it is signed in but every request 401s.
    throw { status: response.status, message: "Login failed: no token returned", error: [] };
  }

  authSession.start(accessToken, user);

  return {
    user,
    accessToken,
    message: user ? `Welcome back, ${user.username}` : "Signed in",
  };
};

/**
 * Ends the session. The local session is cleared even if the network call fails —
 * a user who clicks "log out" must end up logged out regardless.
 */
export const logoutUser = async (): Promise<void> => {
  try {
    await api.post<BareResult>("users/auth/logout");
  } finally {
    authSession.end();
  }
};

/**
 * Re-reads the signed-in user. Used on app boot to validate the stored token and
 * to refresh counts after follow/unfollow.
 */
export const fetchCurrentUser = async (): Promise<AuthUser | null> => {
  const response = await api.get<ApiEnvelope<unknown>>("users/account/me");
  const user = normalizeAuthUser(response.data?.data);
  authSession.setUser(user);
  return user;
};
