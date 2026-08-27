import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import Icon, { type IconName } from "./Icon";

export type IconButtonTone = "default" | "marker" | "danger";

const TONES: Record<IconButtonTone, string> = {
  default: "bg-paper-light text-ink",
  marker: "bg-marker text-ink",
  danger: "bg-paper-light text-brick hover:bg-brick hover:text-paper-light",
};

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  icon: IconName;
  /** Required — an icon-only control must be labelled (AGENTS.md §18). */
  label: string;
  tone?: IconButtonTone;
  size?: number;
  filled?: boolean;
}

/** Square icon-only control. Always renders an accessible name. */
export default function IconButton({
  icon,
  label,
  tone = "default",
  size = 18,
  filled = false,
  disabled = false,
  type = "button",
  className,
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-paper border-2 border-ink",
        "transition-all duration-100",
        TONES[tone],
        disabled
          ? "translate-x-px translate-y-px cursor-not-allowed opacity-55 shadow-hard-xs"
          : "cursor-pointer shadow-hard-xs hover:-translate-x-px hover:-translate-y-px hover:shadow-hard-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-none",
        className,
      )}
      {...props}
    >
      <Icon name={icon} size={size} filled={filled} />
    </button>
  );
}
