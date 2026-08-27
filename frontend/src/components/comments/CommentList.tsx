import { useState } from "react";
import CommentForm from "./CommentForm";
import CommentItem from "./CommentItem";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useComments } from "@/hooks/useComments";
import type { Post } from "@/types/post";

export interface CommentListProps {
  post: Post;
  patchPost: (postId: string, update: (post: Post) => Post) => void;
}

/**
 * Comment thread for one post.
 *
 * The list comes from `post.comments`, which the feed aggregation already returns
 * in full with author info attached — so expanding a thread costs no request.
 */
export default function CommentList({ post, patchPost }: CommentListProps) {
  const { submitting, deletingId, add, remove, canDelete } = useComments(post, patchPost);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  return (
    <div className="border-t-2 border-dashed border-ink px-4 py-4 sm:px-5">
      {post.comments.length === 0 ? (
        <p className="mb-3 font-mono text-xs uppercase tracking-wide text-bark-muted">
          No comments yet — be first.
        </p>
      ) : (
        <ul className="mb-3 flex flex-col gap-2">
          {post.comments.map((comment) => (
            <CommentItem
              key={comment._id}
              comment={comment}
              canDelete={canDelete(comment)}
              deleting={deletingId === comment._id}
              onDelete={() => setPendingDeleteId(comment._id)}
            />
          ))}
        </ul>
      )}

      <CommentForm onSubmit={add} submitting={submitting} />

      <ConfirmDialog
        open={pendingDeleteId !== null}
        title="Delete comment?"
        message="This cannot be undone."
        confirmLabel="Delete"
        loading={deletingId !== null}
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={async () => {
          const id = pendingDeleteId;
          setPendingDeleteId(null);
          if (id) await remove(id);
        }}
      />
    </div>
  );
}
