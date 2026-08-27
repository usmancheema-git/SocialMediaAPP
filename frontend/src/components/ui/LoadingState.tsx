import { cn } from "@/lib/cn";
import Spinner from "./Spinner";

export interface LoadingStateProps {
  label?: string;
  className?: string;
}

/**
 * Region-level loading indicator. `aria-live="polite"` so screen readers hear
 * the pending state without it stealing focus.
 */
export default function LoadingState({ label = "Loading…", className }: LoadingStateProps) {
  return (
    <div
      aria-live="polite"
      aria-busy="true"
      className={cn(
        "flex items-center justify-center gap-2.5 rounded-paper border-2 border-dashed border-bark-muted",
        "px-4 py-10 text-bark-text",
        className,
      )}
    >
      <Spinner size={18} label={null} />
      <span className="font-mono text-xs font-bold uppercase tracking-wide">{label}</span>
    </div>
  );
}

export interface SkeletonProps {
  className?: string;
}

/**
 * Placeholder block. Uses the ruled-paper texture instead of a shimmer gradient
 * so it stays inside the design language.
 */
export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("rounded-paper border-2 border-dashed border-bark-muted/60 bg-paper-light/50", className)}
    />
  );
}

/** Feed-shaped placeholder used while the first page of posts loads. */
export function PostSkeleton() {
  return (
    <div className="rounded-paper border-2 border-ink bg-paper p-4 shadow-hard-sm sm:p-5">
      <div className="flex items-center gap-3">
        <Skeleton className="h-11 w-11" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3.5 w-32" />
          <Skeleton className="h-3 w-20" />
        </div>
      </div>
      <div className="mt-4 space-y-2">
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-11/12" />
        <Skeleton className="h-3.5 w-2/3" />
      </div>
    </div>
  );
}
