import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface TapeProps {
  /** Rotation in degrees. Small values only — this is tape, not confetti. */
  angle?: number;
  className?: string;
  children?: ReactNode;
}

/**
 * A strip of masking tape. Decorative only: `aria-hidden`, and the parent must
 * be `relative` and position it (e.g. `-top-3 left-6`).
 *
 * Semi-transparent so whatever it overlaps shows through, which is what makes it
 * read as tape rather than as a label.
 */
export default function Tape({ angle = -3, className, children }: TapeProps) {
  return (
    <span
      aria-hidden="true"
      style={{ transform: `rotate(${angle}deg)` }}
      className={cn(
        "pointer-events-none absolute inline-flex select-none items-center justify-center",
        "border-x-2 border-dashed border-bark-muted/50 bg-marker/75 px-3 py-1",
        "font-mono text-[0.625rem] font-bold uppercase tracking-widest text-bark-text",
        className,
      )}
    >
      {children}
    </span>
  );
}

export interface StickerProps {
  angle?: number;
  className?: string;
  children?: ReactNode;
}

/**
 * A stuck-on circular sticker, for callouts like "NEW" or a post count.
 * Decorative by default — pass real text only if it is duplicated elsewhere for
 * screen readers.
 */
export function Sticker({ angle = -8, className, children }: StickerProps) {
  return (
    <span
      aria-hidden="true"
      style={{ transform: `rotate(${angle}deg)` }}
      className={cn(
        "inline-flex h-11 w-11 shrink-0 select-none items-center justify-center rounded-full",
        "border-2 border-ink bg-flag text-center font-mono text-[0.625rem] font-bold uppercase",
        "leading-3 tracking-wide text-ink shadow-hard-xs",
        className,
      )}
    >
      {children}
    </span>
  );
}
