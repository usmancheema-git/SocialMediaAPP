import { cn } from "@/lib/cn";
import Button from "./Button";
import Icon from "./Icon";

export interface ErrorStateProps {
  /** Human-readable message. Pass the result of `toErrorMessage(error)`. */
  message: string;
  title?: string;
  onRetry?: () => void;
  retrying?: boolean;
  className?: string;
}

/**
 * Inline failure panel for a region that could not load. `role="alert"` so the
 * failure is announced when it replaces a loading state.
 */
export default function ErrorState({
  message,
  title = "That didn't work",
  onRetry,
  retrying = false,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-start gap-3 rounded-paper border-2 border-brick bg-paper-light",
        "px-4 py-4 shadow-hard-xs sm:px-5",
        className,
      )}
    >
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 shrink-0 text-brick">
          <Icon name="alert" size={20} />
        </span>
        <div className="min-w-0">
          <h3 className="font-display text-base font-bold text-ink">{title}</h3>
          <p className="mt-0.5 break-words font-mono text-xs leading-5 text-bark-text">{message}</p>
        </div>
      </div>

      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry} loading={retrying}>
          <Icon name="refresh" size={14} />
          Try again
        </Button>
      )}
    </div>
  );
}
