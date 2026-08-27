import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type CardTilt = "none" | "left" | "right";
export type CardSurface = "paper" | "paper-light" | "marker";

/**
 * A sheet of paper. The base surface for every content block.
 *
 * `tilt` applies a ~0.4deg rotation. Per AGENTS.md §16 it is opt-in and must not
 * be used on containers that hold form controls or long lists — reserve it for
 * decorative or single-purpose cards.
 */
const TILTS: Record<CardTilt, string> = {
  none: "",
  left: "-rotate-[0.4deg]",
  right: "rotate-[0.4deg]",
};

const SURFACES: Record<CardSurface, string> = {
  paper: "bg-paper",
  "paper-light": "bg-paper-light",
  marker: "bg-marker",
};

export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, "className"> {
  /** 4px border + bigger shadow for page-level containers. */
  major?: boolean;
  tilt?: CardTilt;
  surface?: CardSurface;
  /** Removes the default padding so children can bleed to the border. */
  flush?: boolean;
  className?: string;
  children?: ReactNode;
}

export default function Card({
  major = false,
  tilt = "none",
  surface = "paper",
  flush = false,
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-paper border-ink text-ink",
        major ? "border-4 shadow-hard-lg" : "border-2 shadow-hard-sm",
        SURFACES[surface],
        TILTS[tilt],
        !flush && (major ? "p-5 sm:p-6" : "p-4 sm:p-5"),
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/** Header strip for a Card. Sits flush against the top border when `flush`. */
export function CardHeader({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 border-b-2 border-ink border-dashed px-4 py-3 sm:px-5",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/** Body region for a `flush` Card. */
export function CardBody({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("px-4 py-4 sm:px-5", className)} {...props}>
      {children}
    </div>
  );
}

/** Footer region for a `flush` Card — typically holds actions. */
export function CardFooter({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-2 border-t-2 border-ink border-dashed px-4 py-3 sm:px-5",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
