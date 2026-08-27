import type { SVGProps } from "react";

/**
 * Inline icon set.
 *
 * Hand-rolled rather than adding an icon dependency: the design system wants
 * chunky 2px strokes that match the border language, and AGENTS.md §20.2 forbids
 * installing packages unprompted. `public/icons.svg` exists but is a social-logo
 * sprite (Bluesky etc.), not a UI icon set.
 */

export type IconName =
  | "home"
  | "user"
  | "users"
  | "settings"
  | "logout"
  | "heart"
  | "comment"
  | "trash"
  | "pencil"
  | "close"
  | "image"
  | "plus"
  | "back"
  | "search"
  | "check"
  | "alert"
  | "refresh"
  | "lock"
  | "camera"
  | "sun"
  | "moon"
  | "droplet";

const PATHS: Record<IconName, string> = {
  home: "M3 11l9-8 9 8M5 9.5V20h14V9.5M10 20v-6h4v6",
  user: "M4 21v-1.5A5.5 5.5 0 019.5 14h5a5.5 5.5 0 015.5 5.5V21M15.5 7a3.5 3.5 0 11-7 0 3.5 3.5 0 017 0z",
  users:
    "M2 21v-1.5A4.5 4.5 0 016.5 15h3A4.5 4.5 0 0114 19.5V21M12 7.5a4 4 0 11-8 0 4 4 0 018 0zM16 15h1.5a4.5 4.5 0 014.5 4.5V21M16.5 4.5a3.5 3.5 0 010 7",
  settings:
    "M12 15.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1",
  logout: "M15 4h4a1 1 0 011 1v14a1 1 0 01-1 1h-4M10 8l-4 4 4 4M6 12h9",
  heart:
    "M12 20.5C12 20.5 3 15 3 9.2 3 6.3 5.2 4 8 4c1.7 0 3.2.9 4 2.3C12.8 4.9 14.3 4 16 4c2.8 0 5 2.3 5 5.2 0 5.8-9 11.3-9 11.3z",
  comment: "M4 4h16v11H9l-5 4V4z",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6",
  pencil: "M4 20h4L20 8l-4-4L4 16v4zM14 6l4 4",
  close: "M5 5l14 14M19 5L5 19",
  image: "M3 5h18v14H3V5zM3 16l5-5 4 4 3-3 6 6M15.5 9.5a1 1 0 100-2 1 1 0 000 2z",
  plus: "M12 5v14M5 12h14",
  back: "M11 5l-7 7 7 7M4 12h16",
  search: "M10.5 17a6.5 6.5 0 100-13 6.5 6.5 0 000 13zM15.5 15.5L21 21",
  check: "M4 12.5l5 5L20 6.5",
  alert: "M12 4l9 16H3l9-16zM12 10v4M12 17h.01",
  refresh: "M20 11a8 8 0 10-2.3 5.7M20 5v6h-6",
  lock: "M5 11h14v10H5V11zM8 11V7.5a4 4 0 018 0V11",
  camera:
    "M3 7h4l1.5-2h7L17 7h4v13H3V7zM12 17a3.5 3.5 0 100-7 3.5 3.5 0 000 7z",
  sun: "M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4M16 12a4 4 0 11-8 0 4 4 0 018 0z",
  moon: "M20 15.5A8.5 8.5 0 018.5 4 8.5 8.5 0 1020 15.5z",
  droplet: "M12 3C9 7 6 10.2 6 14a6 6 0 0012 0c0-3.8-3-7-6-11z",
};

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  name: IconName;
  /** Pixel size for width and height. Defaults to 20. */
  size?: number;
  /** Fill the shape (used for the "liked" heart state). */
  filled?: boolean;
}

export default function Icon({
  name,
  size = 20,
  filled = false,
  strokeWidth = 2,
  ...props
}: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      // Icons are always decorative here — every icon-only control carries its
      // own aria-label (AGENTS.md §18).
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
