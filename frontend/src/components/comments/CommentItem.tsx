import { Link } from "react-router-dom";
import Avatar from "@/components/ui/Avatar";
import IconButton from "@/components/ui/IconButton";
import Spinner from "@/components/ui/Spinner";
import { fullDate, timeAgo } from "@/utils/format";
import type { Comment } from "@/types/comment";

export interface CommentItemProps {
  comment: Comment;
  canDelete: boolean;
  deleting: boolean;
  onDelete: () => void;
}

/**
 * One comment, on a light paper strip.
 *
 * `author` can legitimately be null (AGENTS.md §22 B11), in which case the name
 * is not a link and reads "unknown" rather than rendering a broken profile link.
 */
export default function CommentItem({
  comment,
  canDelete,
  deleting,
  onDelete,
}: CommentItemProps) {
  const author = comment.author;

  return (
    <li className="flex items-start gap-2.5 rounded-paper border-2 border-ink bg-paper-light px-3 py-2.5">
      <Avatar src={author?.profilePic} username={author?.username} size="xs" className="mt-0.5" />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          {author ? (
            <Link
              to={`/u/${author.username}`}
              className="font-mono text-xs font-bold text-ink hover:bg-marker"
            >
              @{author.username}
            </Link>
          ) : (
            <span className="font-mono text-xs font-bold text-bark-muted">unknown</span>
          )}

          <time
            dateTime={comment.createdAt}
            title={fullDate(comment.createdAt)}
            className="font-mono text-[0.6875rem] text-bark-muted"
          >
            {timeAgo(comment.createdAt)}
          </time>
        </div>

        <p className="mt-0.5 break-words font-body text-sm leading-6 text-bark-text">
          {comment.comment}
        </p>
      </div>

      {canDelete &&
        (deleting ? (
          <span className="flex h-9 w-9 items-center justify-center text-bark-muted">
            <Spinner size={14} label="Deleting comment" />
          </span>
        ) : (
          <IconButton
            icon="trash"
            label="Delete comment"
            tone="danger"
            size={15}
            onClick={onDelete}
            className="shrink-0"
          />
        ))}
    </li>
  );
}
