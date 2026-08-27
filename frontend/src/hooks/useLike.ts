import { useCallback, useState } from "react";
import { toast } from "react-toastify";
import { toggleLike } from "@/api/like.api";
import { useAuth } from "./useAuth";
import { isLikedBy, type Post } from "@/types/post";
import { toErrorMessage } from "@/types/api";

export interface UseLikeResult {
  liked: boolean;
  count: number;
  pending: boolean;
  toggle: () => Promise<void>;
}

/**
 * Like toggle with an optimistic update and rollback.
 *
 * Like state is derived from `post.likes` and never from the toggle response,
 * whose message is wrong on the unlike path (AGENTS.md §22 B2). The endpoint
 * returns `data: null`, so the optimistic value IS the displayed value until the
 * next feed refetch.
 */
export function useLike(
  post: Post,
  patchPost: (postId: string, update: (post: Post) => Post) => void,
): UseLikeResult {
  const { user } = useAuth();
  const [pending, setPending] = useState(false);

  const liked = isLikedBy(post, user?._id);

  const toggle = useCallback(async () => {
    const userId = user?._id;
    if (!userId || pending) return;

    const wasLiked = post.likes.includes(userId);

    const apply = (shouldLike: boolean) => (current: Post): Post => {
      const likes = shouldLike
        ? current.likes.includes(userId)
          ? current.likes
          : [...current.likes, userId]
        : current.likes.filter((id) => id !== userId);

      return { ...current, likes, likeCount: likes.length };
    };

    setPending(true);
    patchPost(post._id, apply(!wasLiked));

    try {
      await toggleLike(post._id);
    } catch (cause) {
      patchPost(post._id, apply(wasLiked));
      toast.error(toErrorMessage(cause, "Could not update the like"));
    } finally {
      setPending(false);
    }
  }, [user?._id, pending, post._id, post.likes, patchPost]);

  return { liked, count: post.likeCount, pending, toggle };
}
