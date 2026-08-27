import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Avatar from "@/components/ui/Avatar";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LoadingState from "@/components/ui/LoadingState";
import Modal from "@/components/ui/Modal";
import { getPostLikers } from "@/api/like.api";
import { toErrorMessage } from "@/types/api";
import type { UserRef } from "@/types/user";

export interface LikersModalProps {
  open: boolean;
  postId: string;
  onClose: () => void;
}

/** What one completed fetch produced, tagged with the post it belongs to. */
interface LikersResult {
  postId: string;
  likers: UserRef[];
  error: string | null;
}

/** Who liked a post. Fetched lazily — only when the dialog is actually opened. */
export default function LikersModal({ open, postId, onClose }: LikersModalProps) {
  /**
   * One piece of state, written **only after** the request settles: a state update
   * made synchronously inside an effect body costs an extra render pass
   * (`react-hooks/set-state-in-effect`), so "loading" is derived below instead of
   * being switched on up front.
   */
  const [result, setResult] = useState<LikersResult | null>(null);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    getPostLikers(postId)
      .then((likers) => {
        if (!cancelled) setResult({ postId, likers, error: null });
      })
      .catch((cause) => {
        if (!cancelled) {
          setResult({ postId, likers: [], error: toErrorMessage(cause, "Could not load likes") });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, postId]);

  // Tagging the result by post id means reopening the same post shows its cached
  // likers immediately while the refetch revalidates quietly, and opening a
  // *different* post never flashes the previous post's list.
  const settled = result?.postId === postId ? result : null;
  const loading = open && settled === null;

  return (
    <Modal open={open} onClose={onClose} title="Liked by" size="sm">
      {loading ? (
        <LoadingState label="Loading likes" />
      ) : settled?.error ? (
        <ErrorState message={settled.error} />
      ) : !settled || settled.likers.length === 0 ? (
        <EmptyState icon="heart" title="No likes yet" />
      ) : (
        <ul className="flex flex-col gap-2">
          {settled.likers.map((liker) => (
            <li key={liker._id}>
              <Link
                to={`/u/${liker.username}`}
                onClick={onClose}
                className="flex min-h-11 items-center gap-3 rounded-paper border-2 border-ink bg-paper-light px-3 py-2 transition-all duration-100 hover:-translate-x-px hover:-translate-y-px hover:bg-marker hover:shadow-hard-xs"
              >
                <Avatar src={liker.profilePic} username={liker.username} size="sm" />
                <span className="truncate font-mono text-sm font-bold text-ink">
                  @{liker.username}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
