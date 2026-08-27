import type { ButtonHTMLAttributes, ReactNode } from "react";
import Spinner from "./Spinner";
import { buttonClasses, type ButtonSize, type ButtonVariant } from "./button-classes";

// The styling lives in ./button-classes.ts — see the comment there for why it is
// not in this file. Types are re-exported because they read as part of Button's API.
export type { ButtonSize, ButtonVariant };

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  /** Shows a spinner and disables the button. */
  loading?: boolean;
  className?: string;
  children?: ReactNode;
}

export default function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  loading = false,
  disabled = false,
  type = "button",
  className,
  children,
  ...props
}: ButtonProps) {
  const isInert = disabled || loading;

  return (
    <button
      type={type}
      disabled={isInert}
      aria-busy={loading || undefined}
      className={buttonClasses({ variant, size, disabled: isInert, fullWidth, className })}
      {...props}
    >
      {loading && <Spinner size={size === "sm" ? 12 : 14} />}
      {children}
    </button>
  );
}
