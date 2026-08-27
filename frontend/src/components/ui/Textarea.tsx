import { useId, type TextareaHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface TextareaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "className"> {
  label: string;
  error?: string;
  hint?: ReactNode;
  hideLabel?: boolean;
  /** Shows "n / max" beside the label. Purely presentational. */
  currentLength?: number;
  maxLength?: number;
  className?: string;
  wrapperClassName?: string;
}

/** Multi-line input. Uses the graph-paper texture to read as a writing surface. */
export default function Textarea({
  label,
  error,
  hint,
  hideLabel = false,
  currentLength,
  maxLength,
  id,
  className,
  wrapperClassName,
  ...props
}: TextareaProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const errorId = `${fieldId}-error`;
  const hintId = `${fieldId}-hint`;

  const describedBy = error ? errorId : hint ? hintId : undefined;
  const showCounter = typeof currentLength === "number" && typeof maxLength === "number";
  const overBudget = showCounter && currentLength > maxLength;

  return (
    <div className={cn("flex flex-col gap-1.5", wrapperClassName)}>
      <div className="flex items-baseline justify-between gap-3">
        <label
          htmlFor={fieldId}
          className={cn(
            "font-mono text-xs font-bold uppercase tracking-wide text-bark-text",
            hideLabel && "sr-only",
          )}
        >
          {label}
        </label>

        {showCounter && (
          <span
            className={cn(
              "font-mono text-xs tabular-nums",
              overBudget ? "font-bold text-brick" : "text-bark-muted",
            )}
          >
            {currentLength}/{maxLength}
          </span>
        )}
      </div>

      <textarea
        id={fieldId}
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          "texture-grid w-full resize-y rounded-paper border-2 border-ink bg-paper-light px-3 py-2",
          "font-body leading-7 text-ink placeholder:font-mono placeholder:text-sm placeholder:text-bark-muted",
          "shadow-hard-inset transition-colors duration-100",
          "disabled:cursor-not-allowed disabled:opacity-60",
          error && "border-brick",
          className,
        )}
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
