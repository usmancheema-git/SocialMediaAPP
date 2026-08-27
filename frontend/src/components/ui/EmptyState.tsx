import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import Icon, { type IconName } from "./Icon";

export interface EmptyStateProps {
  icon?: IconName;
  title: string;
  message?: string;
  /** Usually a Button or Link. */
  action?: ReactNode;
  className?: string;
}

/**
 * "Nothing here yet" panel. Dashed border marks it as a placeholder rather than
 * real content — no shadow, so it reads as a hole in the page, not a card.
 */
export default function EmptyState({
  icon,
  title,
  message,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 rounded-paper border-2 border-dashed border-bark-muted",
        "bg-paper-light/60 px-5 py-10 text-center",
        className,
      )}
    >
      {icon && (
        <span className="flex h-12 w-12 items-center justify-center rounded-paper border-2 border-dashed border-bark-muted text-bark-muted">
          <Icon name={icon} size={22} />
        </span>
      )}

      <h3 className="font-display text-lg font-bold text-ink">{title}</h3>
      {message && <p className="max-w-sm font-body text-sm leading-6 text-bark-text">{message}</p>}
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}
