import api from "@/lib/axios";
import { normalizeComment, normalizeComments, type Comment } from "@/types/comment";
import type { ApiEnvelope, BareResult } from "@/types/api";

/**
 * Comment service layer.
 *
 * The doubled `comments/comments` segment is the real backend path — POST and
 * DELETE share it, differing only by method (AGENTS.md §8.5).
 */

export const createComment = async (postId: string, comment: string): Promise<Comment | null> => {
  const response = await api.post<ApiEnvelope<unknown>>(
    `comments/comments/${encodeURIComponent(postId)}`,
    { comment },
  );

  // The created document has an unpopulated `commentedBy`, so `author` comes back
  // null. Callers attribute new comments to the current user client-side.
  return normalizeComment(response.data?.data);
};

/**
 * All comments for a post, straight from the collection.
 *
 * These are raw documents: `commentedBy` is an unpopulated ObjectId, so every
 * `author` will be `null` (AGENTS.md §22 B11). Prefer the shaped `comments[]`
 * already embedded in the feed response; use this only when you need the full
 * list beyond what the aggregation returned.
 */
export const getPostComments = async (postId: string): Promise<Comment[]> => {
  const response = await api.get<ApiEnvelope<unknown[]>>(
    `comments/all/${encodeURIComponent(postId)}`,
  );
  return normalizeComments(response.data?.data);
};

/** Author only — the backend returns 403 for anyone else. Response is unwrapped. */
export const deleteComment = async (commentId: string): Promise<string> => {
  const response = await api.delete<BareResult>(
    `comments/comments/${encodeURIComponent(commentId)}`,
  );
  return response.data?.message ?? "Comment deleted";
};
