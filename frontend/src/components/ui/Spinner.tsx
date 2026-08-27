import { cn } from "@/lib/cn";

export interface SpinnerProps {
  /** Pixel size of the square. Defaults to 16. */
  size?: number;
  className?: string;
  /** Screen-reader label. Set to null inside an element already labelled busy. */
  label?: string | null;
}

/**
 * A chunky rotating square — deliberately not a smooth circular spinner, to
 * match the printed/mechanical feel of the design system.
 *
 * NOTE: this is the new `ui/` primitive. `components/AuthComponent/General/
 * Spinner.tsx` (react-spinners ClipLoader) still exists because the untouched
 * auth forms import it (AGENTS.md §19). Use this one everywhere else.
 */
export default function Spinner({ size = 16, className, label = "Loading" }: SpinnerProps) {
  return (
    <span
      role={label ? "status" : undefined}
      aria-label={label ?? undefined}
      className={cn("inline-block shrink-0", className)}
      style={{ width: size, height: size }}
    >
      <span
        className="block h-full w-full animate-spin border-2 border-current border-t-marker"
        style={{ animationDuration: "0.7s" }}
      />
    </span>
  );
}
