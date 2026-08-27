import { useState } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/cn";
import Avatar from "@/components/ui/Avatar";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import IconButton from "@/components/ui/IconButton";
import CommentList from "@/components/comments/CommentList";
import EditPostModal from "./EditPostModal";
import LikersModal from "./LikersModal";
import PostActions from "./PostActions";
import { useAuth } from "@/hooks/useAuth";
import { useLike } from "@/hooks/useLike";
import { usePostMutations } from "@/hooks/usePostMutations";
import { fullDate, timeAgo } from "@/utils/format";
import type { Post } from "@/types/post";

export interface PostCardProps {
  post: Post;
  patchPost: (postId: string, update: (post: Post) => Post) => void;
  onDeleted: (postId: string) => void;
  /** Hides the author row on a profile page, where it would repeat the header. */
  hideAuthor?: boolean;
}

/**
 * One post, as a sheet of paper.
 *
 * There is no post-detail route: `GET posts/:postid` returns an unpopulated
 * `owner` and no user-by-id endpoint exists to resolve it, so comments expand
 * inline here instead (AGENTS.md §8.6).
 */
export default function PostCard({ post, patchPost, onDeleted, hideAuthor = false }: PostCardProps) {
  const { user } = useAuth();
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [likersOpen, setLikersOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const like = useLike(post, patchPost);

  const { updating, deleting, updateContent, remove } = usePostMutations({
    onUpdated: (postId, content) => patchPost(postId, (current) => ({ ...current, content })),
    onDeleted,
  });

  const isOwner = Boolean(user && post.author && user._id === post.author._id);
  const author = post.author;

  return (
    <article className="rounded-paper border-2 border-ink bg-paper shadow-hard-sm">
      {!hideAuthor && (
        <header className="flex items-start gap-3 border-b-2 border-dashed border-ink px-4 py-3 sm:px-5">
          {author ? (
            <Link to={`/u/${author.username}`} className="shrink-0">
              <Avatar src={author.profilePic} username={author.username} size="md" />
            </Link>
          ) : (
            <Avatar username={null} size="md" />
          )}

          <div className="min-w-0 flex-1">
            {author ? (
              <Link
                to={`/u/${author.username}`}
                className="font-display text-base font-bold text-ink hover:bg-marker"
              >
                @{author.username}
              </Link>
            ) : (
              <span className="font-display text-base font-bold text-bark-muted">unknown</span>
            )}

            <time
              dateTime={post.createdAt}
              title={fullDate(post.createdAt)}
              className="block font-mono text-[0.6875rem] uppercase tracking-wide text-bark-muted"
            >
              {timeAgo(post.createdAt)}
            </time>
          </div>

          {isOwner && (
            <div className="flex shrink-0 items-center gap-1.5">
              <IconButton
                icon="pencil"
                label="Edit post"
                size={15}
                onClick={() => setEditOpen(true)}
              />
              <IconButton
                icon="trash"
                label="Delete post"
                tone="danger"
                size={15}
                onClick={() => setConfirmDelete(true)}
              />
            </div>
          )}
        </header>
      )}

      <div className={cn("px-4 py-4 sm:px-5", hideAuthor && "pt-4")}>
        {hideAuthor && (
          <div className="mb-2 flex items-center justify-between gap-3">
            <time
              dateTime={post.createdAt}
              title={fullDate(post.createdAt)}
              className="font-mono text-[0.6875rem] uppercase tracking-wide text-bark-muted"
            >
              {timeAgo(post.createdAt)}
            </time>

            {isOwner && (
              <div className="flex shrink-0 items-center gap-1.5">
                <IconButton
                  icon="pencil"
                  label="Edit post"
                  size={15}
                  onClick={() => setEditOpen(true)}
                />
                <IconButton
                  icon="trash"
                  label="Delete post"
                  tone="danger"
                  size={15}
                  onClick={() => setConfirmDelete(true)}
                />
              </div>
            )}
          </div>
        )}

        {/* `whitespace-pre-line` preserves the line breaks the author typed. */}
        <p className="whitespace-pre-line break-words font-body text-[0.9375rem] leading-7 text-bark-text">
          {post.content}
        </p>

        {post.image && (
          <div className="mt-3 rounded-paper border-2 border-ink bg-paper-light p-1.5">
            <img
              src={post.image}
              alt=""
              loading="lazy"
              className="max-h-[32rem] w-full rounded-[2px] object-cover"
            />
          </div>
        )}

        <div className="mt-4">
          <PostActions
            liked={like.liked}
            likeCount={like.count}
            likePending={like.pending}
            onToggleLike={like.toggle}
            commentCount={post.commentCount}
            commentsOpen={commentsOpen}
            onToggleComments={() => setCommentsOpen((open) => !open)}
            onShowLikers={() => setLikersOpen(true)}
          />
        </div>
      </div>

      {commentsOpen && <CommentList post={post} patchPost={patchPost} />}

      <LikersModal open={likersOpen} postId={post._id} onClose={() => setLikersOpen(false)} />

      <EditPostModal
        open={editOpen}
        initialContent={post.content}
        saving={updating}
        onClose={() => setEditOpen(false)}
        onSave={(content) => updateContent(post._id, content)}
      />

      <ConfirmDialog
        open={confirmDelete}
        title="Delete post?"
        message="This permanently removes the post and its comments. It cannot be undone."
        confirmLabel="Delete"
        loading={deleting}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          if (await remove(post._id)) setConfirmDelete(false);
        }}
      />
    </article>
  );
}
