import { useCallback, useState } from "react";
import { toast } from "react-toastify";
import { createComment, deleteComment } from "@/api/comment.api";
import { useAuth } from "./useAuth";
import { toErrorMessage } from "@/types/api";
import type { Comment } from "@/types/comment";
import type { Post } from "@/types/post";

export interface UseCommentsResult {
  submitting: boolean;
  deletingId: string | null;
  add: (text: string) => Promise<boolean>;
  remove: (commentId: string) => Promise<void>;
  /** True when the signed-in user wrote this comment (i.e. may delete it). */
  canDelete: (comment: Comment) => boolean;
}

/**
 * Comment writes for one post.
 *
 * The feed aggregation already returns every comment with author info attached
 * and no `$slice`, so the post's own `comments[]` is the complete list — there is
 * no separate fetch here. `GET comments/all/:postId` is deliberately unused
 * because its `commentedBy` is unpopulated (AGENTS.md §22 B11).
 */
export function useComments(
  post: Post,
  patchPost: (postId: string, update: (post: Post) => Post) => void,
): UseCommentsResult {
  const { user } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const add = useCallback(
    async (text: string): Promise<boolean> => {
      const body = text.trim();
      if (!body || submitting) return false;

      setSubmitting(true);
      try {
        const created = await createComment(post._id, body);
        if (!created) throw new Error("The comment was not saved");

        // The created document has an unpopulated `commentedBy`, so attribute it
        // to the signed-in user — who, by definition, just wrote it.
        const withAuthor: Comment = {
          ...created,
          author: user
            ? { _id: user._id, username: user.username, profilePic: user.profilePic }
            : null,
        };

        patchPost(post._id, (current) => ({
          ...current,
          comments: [...current.comments, withAuthor],
          commentCount: current.commentCount + 1,
        }));

        return true;
      } catch (cause) {
        toast.error(toErrorMessage(cause, "Could not post the comment"));
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [submitting, post._id, user, patchPost],
  );

  const remove = useCallback(
    async (commentId: string) => {
      setDeletingId(commentId);
      try {
        await deleteComment(commentId);

        patchPost(post._id, (current) => ({
          ...current,
          comments: current.comments.filter((comment) => comment._id !== commentId),
          commentCount: Math.max(0, current.commentCount - 1),
        }));

        toast.success("Comment deleted");
      } catch (cause) {
        toast.error(toErrorMessage(cause, "Could not delete the comment"));
      } finally {
        setDeletingId(null);
      }
    },
    [post._id, patchPost],
  );

  const canDelete = useCallback(
    (comment: Comment) => Boolean(user && comment.author && comment.author._id === user._id),
    [user],
  );

  return { submitting, deletingId, add, remove, canDelete };
}
