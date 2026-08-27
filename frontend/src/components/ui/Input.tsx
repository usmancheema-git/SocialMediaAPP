import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "className"> {
  label: string;
  /** Validation message. Wires up aria-invalid + aria-describedby + role=alert. */
  error?: string;
  /** Helper text shown below the field when there is no error. */
  hint?: ReactNode;
  /** Visually hide the label but keep it for assistive tech. */
  hideLabel?: boolean;
  className?: string;
  wrapperClassName?: string;
}

export const inputSurface =
  "w-full min-h-11 rounded-paper border-2 border-ink bg-paper-light px-3 py-2 " +
  "font-body text-ink placeholder:text-bark-muted placeholder:font-mono placeholder:text-sm " +
  "shadow-hard-inset transition-colors duration-100 " +
  "focus:bg-white disabled:cursor-not-allowed disabled:opacity-60";

/**
 * Text input with the label/error/hint wiring done once, correctly.
 *
 * Every field gets a real `<label htmlFor>`; errors get `role="alert"` and are
 * referenced by `aria-describedby` (AGENTS.md §18).
 */
export default function Input({
  label,
  error,
  hint,
  hideLabel = false,
  id,
  className,
  wrapperClassName,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;

  const describedBy = error ? errorId : hint ? hintId : undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", wrapperClassName)}>
      <label
        htmlFor={inputId}
        className={cn(
          "font-mono text-xs font-bold uppercase tracking-wide text-bark-text",
          hideLabel && "sr-only",
        )}
      >
        {label}
      </label>

      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(inputSurface, error && "border-brick", className)}
        {...props}
      />

      {error ? (
        <p id={errorId} role="alert" className="font-mono text-xs font-bold text-brick">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="font-mono text-xs text-bark-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
