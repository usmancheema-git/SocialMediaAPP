import { cn } from "@/lib/cn";
import Icon from "@/components/ui/Icon";
import { compactCount } from "@/utils/format";

export interface PostActionsProps {
  liked: boolean;
  likeCount: number;
  likePending: boolean;
  onToggleLike: () => void;
  commentCount: number;
  commentsOpen: boolean;
  onToggleComments: () => void;
  /** Opens the likers list. Disabled at zero likes — the endpoint returns []. */
  onShowLikers: () => void;
}

const ACTION_BASE =
  "inline-flex min-h-10 items-center gap-2 rounded-paper border-2 border-ink px-3 py-1.5 " +
  "font-mono text-xs font-bold uppercase tracking-wide transition-all duration-100 cursor-pointer " +
  "shadow-hard-xs hover:-translate-x-px hover:-translate-y-px hover:shadow-hard-sm " +
  "active:translate-x-0.5 active:translate-y-0.5 active:shadow-none " +
  "disabled:cursor-not-allowed disabled:opacity-55 disabled:translate-x-px disabled:translate-y-px disabled:shadow-hard-xs";

/** Like / comment row. The liked heart fills and the button flips to marker yellow. */
export default function PostActions({
  liked,
  likeCount,
  likePending,
  onToggleLike,
  commentCount,
  commentsOpen,
  onToggleComments,
  onShowLikers,
}: PostActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={onToggleLike}
        disabled={likePending}
        aria-pressed={liked}
        className={cn(ACTION_BASE, liked ? "bg-marker text-ink" : "bg-paper-light text-bark-text")}
      >
        <Icon name="heart" size={16} filled={liked} />
        {liked ? "Liked" : "Like"}
      </button>

      <button
        type="button"
        onClick={onToggleComments}
        aria-expanded={commentsOpen}
        className={cn(
          ACTION_BASE,
          commentsOpen ? "bg-marker text-ink" : "bg-paper-light text-bark-text",
        )}
      >
        <Icon name="comment" size={16} />
        {compactCount(commentCount)}
        <span className="sr-only">comments</span>
      </button>

      {/* Count doubles as the trigger for the likers list. */}
      <button
        type="button"
        onClick={onShowLikers}
        disabled={likeCount === 0}
        className="ml-auto min-h-10 cursor-pointer rounded-paper px-2 py-1 font-mono text-xs text-bark-text underline decoration-dashed underline-offset-4 hover:bg-marker hover:text-ink disabled:cursor-default disabled:no-underline disabled:opacity-60 disabled:hover:bg-transparent"
      >
        {compactCount(likeCount)} {likeCount === 1 ? "like" : "likes"}
      </button>
    </div>
  );
}
