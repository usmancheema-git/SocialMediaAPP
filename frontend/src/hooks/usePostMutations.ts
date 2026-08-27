import { useCallback, useState } from "react";
import { toast } from "react-toastify";
import { createPost, deletePost, updatePostContent, type CreatePostInput } from "@/api/post.api";
import { toErrorMessage } from "@/types/api";
import type { Post } from "@/types/post";

export interface UsePostMutationsOptions {
  onCreated?: (post: Post) => void;
  onUpdated?: (postId: string, content: string) => void;
  onDeleted?: (postId: string) => void;
}

export interface UsePostMutationsResult {
  creating: boolean;
  updating: boolean;
  deleting: boolean;
  create: (input: CreatePostInput) => Promise<boolean>;
  updateContent: (postId: string, content: string) => Promise<boolean>;
  remove: (postId: string) => Promise<boolean>;
}

/**
 * Post writes. The callbacks let the caller keep its own list in sync without a
 * full refetch (AGENTS.md §10).
 *
 * Note `updateContent` reports success by echoing the submitted content rather
 * than the server's post: `updatePostContent` returns the raw document, so its
 * `owner` is unpopulated and normalising it would blank out the author.
 */
export function usePostMutations({
  onCreated,
  onUpdated,
  onDeleted,
}: UsePostMutationsOptions = {}): UsePostMutationsResult {
  const [creating, setCreating] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const create = useCallback(
    async (input: CreatePostInput) => {
      setCreating(true);
      try {
        const post = await createPost(input);
        if (!post) throw new Error("The post was not saved");

        onCreated?.(post);
        toast.success("Posted");
        return true;
      } catch (cause) {
        toast.error(toErrorMessage(cause, "Could not create the post"));
        return false;
      } finally {
        setCreating(false);
      }
    },
    [onCreated],
  );

  const updateContent = useCallback(
    async (postId: string, content: string) => {
      setUpdating(true);
      try {
        await updatePostContent(postId, content);
        onUpdated?.(postId, content);
        toast.success("Post updated");
        return true;
      } catch (cause) {
        toast.error(toErrorMessage(cause, "Could not update the post"));
        return false;
      } finally {
        setUpdating(false);
      }
    },
    [onUpdated],
  );

  const remove = useCallback(
    async (postId: string) => {
      setDeleting(true);
      try {
        await deletePost(postId);
        onDeleted?.(postId);
        toast.success("Post deleted");
        return true;
      } catch (cause) {
        toast.error(toErrorMessage(cause, "Could not delete the post"));
        return false;
      } finally {
        setDeleting(false);
      }
    },
    [onDeleted],
  );

  return { creating, updating, deleting, create, updateContent, remove };
}
