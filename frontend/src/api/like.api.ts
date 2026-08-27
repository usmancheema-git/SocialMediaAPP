import api from "@/lib/axios";
import { normalizeUserRef, type UserRef } from "@/types/user";
import type { ApiEnvelope } from "@/types/api";

/** Like service layer. */

/**
 * Toggles the like.
 *
 * Returns nothing useful on purpose. The endpoint's response message is wrong on
 * the unlike path (AGENTS.md §22 B2), so callers must NEVER derive like state
 * from it — derive it from `post.likes.includes(currentUser._id)` and update that
 * array optimistically.
 */
export const toggleLike = async (postId: string): Promise<void> => {
  await api.post<ApiEnvelope<null>>(`likes/post/${encodeURIComponent(postId)}/toggle-like`);
};

/**
 * Users who liked a post.
 *
 * The payload is an array wrapping a single object: `data[0].likedUsers`.
 * Unwrapped here so callers get a plain list. An empty array is a valid result —
 * the aggregation returns `[]` when there are no likes at all.
 */
export const getPostLikers = async (postId: string): Promise<UserRef[]> => {
  const response = await api.get<ApiEnvelope<Array<{ likedUsers?: unknown[] }>>>(
    `likes/post/${encodeURIComponent(postId)}`,
  );

  const wrapper = response.data?.data?.[0];
  const raw = Array.isArray(wrapper?.likedUsers) ? wrapper.likedUsers : [];

  return raw.map(normalizeUserRef).filter((user): user is UserRef => user !== null);
};
