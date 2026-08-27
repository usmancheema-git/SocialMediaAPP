import api from "@/lib/axios";
import { authSession } from "@/lib/authSession";
import {
  normalizeAuthUser,
  normalizeUserProfile,
  type AuthUser,
  type UserProfile,
} from "@/types/user";
import type { ApiEnvelope } from "@/types/api";

/**
 * User / account service layer.
 *
 * Several paths here have unusual capitalisation or misspelled body fields.
 * Those are the real backend contracts (AGENTS.md §8.5) — do not "tidy" them.
 */

/**
 * Profile page data.
 *
 * `username` is passed through to the normaliser because the backend projection
 * omits `username` and misspells its replacement as `usrname` (AGENTS.md §22 B4).
 */
export const getUserProfile = async (username: string): Promise<UserProfile | null> => {
  const response = await api.get<ApiEnvelope<unknown>>(
    `users/account/get-user-profile-data/${encodeURIComponent(username)}`,
  );

  // The controller returns the aggregation result, which may be an array.
  const payload = response.data?.data;
  const first = Array.isArray(payload) ? payload[0] : payload;

  return normalizeUserProfile(first, username);
};

export const followUser = async (username: string): Promise<string> => {
  const response = await api.post<ApiEnvelope<null>>(
    `users/account/follow/${encodeURIComponent(username)}`,
  );
  return response.data?.message ?? `Following ${username}`;
};

export const unfollowUser = async (username: string): Promise<string> => {
  const response = await api.post<ApiEnvelope<null>>(
    `users/account/unfollow/${encodeURIComponent(username)}`,
  );
  return response.data?.message ?? `Unfollowed ${username}`;
};

/**
 * Bio update.
 *
 * The backend splits this across two endpoints with two different field names:
 * `POST add-bio` takes `newBio`, `PATCH change-bio` takes `updatedbio`
 * (all lowercase). The caller shouldn't have to care, so we branch here on
 * whether a bio already exists.
 */
export const saveBio = async (bio: string, hasExistingBio: boolean): Promise<AuthUser | null> => {
  const response = hasExistingBio
    ? await api.patch<ApiEnvelope<unknown>>("users/account/change-bio", { updatedbio: bio })
    : await api.post<ApiEnvelope<unknown>>("users/account/add-bio", { newBio: bio });

  const updated = normalizeAuthUser(response.data?.data);
  if (updated) authSession.setUser(updated);
  return updated;
};

/** Avatar upload. Note the doubled capitals in the path — that is the real route. */
export const changeProfilePic = async (file: File): Promise<AuthUser | null> => {
  const formData = new FormData();
  formData.append("profilePic", file);

  // Content-Type is intentionally omitted so axios sets the multipart boundary.
  const response = await api.patch<ApiEnvelope<unknown>>(
    "users/account/change-ProfilePic",
    formData,
  );

  const updated = normalizeAuthUser(response.data?.data);
  if (updated) authSession.setUser(updated);
  return updated;
};

/** Password change. Capital `P` in `change-Password` is the real path. */
export const changePassword = async (
  oldPassword: string,
  newPassword: string,
): Promise<string> => {
  const response = await api.post<ApiEnvelope<unknown>>("users/account/change-Password", {
    oldPassword,
    newPassword,
  });
  return response.data?.message ?? "Password updated";
};

/** Irreversible. Always gate this behind a ConfirmDialog. */
export const deleteAccount = async (): Promise<void> => {
  await api.delete<ApiEnvelope<null>>("users/account/delete-account");
  authSession.end();
};
