import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  /** Right-aligned actions, e.g. a refresh button. */
  actions?: ReactNode;
  className?: string;
}

/**
 * Page title block. Sits directly on the clay background, so the title uses
 * large display type — small text on clay does not meet AA contrast
 * (AGENTS.md §13/§18) and must stay on paper surfaces.
 */
export default function PageHeader({ title, subtitle, actions, className }: PageHeaderProps) {
  return (
    <div className={cn("mb-5 flex flex-wrap items-end justify-between gap-3", className)}>
      <div className="min-w-0">
        <h1 className="font-display text-2xl font-bold leading-tight text-ink sm:text-3xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 font-mono text-xs uppercase tracking-wide text-bark-text">
            {subtitle}
          </p>
        )}
      </div>

      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}
