import { cn } from "@/lib/cn";

/**
 * Button styling, kept in its own module.
 *
 * WHY THIS IS NOT IN `Button.tsx`: ESLint here uses `reactRefresh.configs.vite`,
 * which makes `react-refresh/only-export-components` an **error**. A file that
 * exports a component may not also export a function, so `buttonClasses()` has to
 * live next door. Same reasoning as `context/auth-context.ts` (AGENTS.md §9.2).
 *
 * This is also the reference implementation of the "press into the page"
 * interaction from AGENTS.md §15:
 *
 *   rest    shadow-hard-sm
 *   hover   lifts  (-1px, -1px) + bigger shadow
 *   active  presses (+2px, +2px) + smaller shadow
 *
 * Colour pairings are contrast-checked (AGENTS.md §13). Note that `primary` uses
 * INK text on orange, not paper: paper-on-#e07832 is only 2.9:1 and fails AA,
 * while ink-on-orange is 4.6:1 and passes.
 */

export type ButtonVariant = "primary" | "secondary" | "marker" | "danger" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-flag text-ink",
  secondary: "bg-paper-light text-ink",
  marker: "bg-marker text-ink",
  danger: "bg-brick text-paper-light",
  ghost: "bg-transparent text-ink border-transparent hover:bg-paper-light hover:border-ink",
};

/** Minimum heights keep touch targets at 44px+ for md/lg (AGENTS.md §17). */
const SIZES: Record<ButtonSize, string> = {
  sm: "min-h-9 gap-1.5 px-3 py-1.5 text-xs",
  md: "min-h-11 gap-2 px-4 py-2 text-sm",
  lg: "min-h-12 gap-2 px-6 py-3 text-base",
};

const BASE =
  "inline-flex items-center justify-center border-2 border-ink rounded-paper " +
  "font-mono font-bold uppercase tracking-wide select-none transition-all duration-100";

const PRESSABLE =
  "cursor-pointer shadow-hard-sm " +
  "hover:-translate-x-px hover:-translate-y-px hover:shadow-hard " +
  "active:translate-x-0.5 active:translate-y-0.5 active:shadow-hard-xs";

const INERT = "opacity-55 cursor-not-allowed shadow-hard-xs translate-x-px translate-y-px";

export interface ButtonClassOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
}

/**
 * Exposed so `<Link>` elements can be styled identically without wrapping a
 * button in an anchor (AGENTS.md §18: anchors navigate, buttons act).
 */
export function buttonClasses({
  variant = "primary",
  size = "md",
  disabled = false,
  fullWidth = false,
  className,
}: ButtonClassOptions = {}): string {
  return cn(
    BASE,
    SIZES[size],
    VARIANTS[variant],
    disabled ? INERT : variant === "ghost" ? "cursor-pointer" : PRESSABLE,
    fullWidth && "w-full",
    className,
  );
}
