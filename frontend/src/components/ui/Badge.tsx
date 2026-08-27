import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "neutral" | "marker" | "flag" | "danger" | "success" | "outline";

const TONES: Record<BadgeTone, string> = {
  neutral: "bg-paper-light text-ink border-ink",
  marker: "bg-marker text-ink border-ink",
  flag: "bg-flag text-ink border-ink",
  danger: "bg-brick text-paper-light border-ink",
  success: "bg-moss text-paper-light border-ink",
  outline: "bg-transparent text-bark-text border-ink border-dashed",
};

export interface BadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, "className"> {
  tone?: BadgeTone;
  className?: string;
  children?: ReactNode;
}

/** Small stamped label. Monospace + uppercase, per the metadata type rule. */
export default function Badge({ tone = "neutral", className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-paper border-2 px-2 py-0.5",
        "font-mono text-[0.6875rem] font-bold uppercase leading-5 tracking-wide",
        TONES[tone],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
