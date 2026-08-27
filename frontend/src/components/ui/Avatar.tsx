import { useState } from "react";
import { cn } from "@/lib/cn";
import { initials } from "@/utils/format";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

const SIZES: Record<AvatarSize, string> = {
  xs: "h-7 w-7 text-[0.625rem]",
  sm: "h-9 w-9 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-16 w-16 text-lg",
  xl: "h-24 w-24 text-2xl",
};

export interface AvatarProps {
  /** Image URL, or null/undefined to render the initials fallback. */
  src?: string | null;
  /** Used for the alt text and for deriving the initials fallback. */
  username?: string | null;
  size?: AvatarSize;
  className?: string;
}

/**
 * Square photo frame — a taped-in polaroid rather than a circle, which is the
 * single strongest signal that this is not a generic social template.
 *
 * Falls back to monogram initials when there is no image, and *also* when the
 * image fails to load. The backend stores Cloudinary URLs that can 404 after a
 * failed upload (AGENTS.md §22 B6), so the error path is not hypothetical.
 */
export default function Avatar({ src, username, size = "md", className }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src) && !failed;
  const name = username?.trim() || "unknown";

  return (
    <span
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center overflow-hidden",
        "rounded-paper border-2 border-ink bg-marker shadow-hard-xs",
        SIZES[size],
        className,
      )}
    >
      {showImage ? (
        <img
          src={src as string}
          alt={`${name}'s avatar`}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span aria-hidden="true" className="font-display font-bold text-ink">
          {initials(name)}
        </span>
      )}
    </span>
  );
}
