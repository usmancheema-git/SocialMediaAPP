import type { IconName } from "@/components/ui/Icon";

/**
 * The one list of destinations, shared by the sidebar, the top bar and the mobile
 * tab bar so they can never drift apart.
 *
 * WHY THIS IS NOT IN `NavLinks.tsx`: `react-refresh/only-export-components` is an
 * **error** in this project's ESLint config, and a file exporting a component may
 * not also export a function (AGENTS.md §9.2 records the same constraint for the
 * auth context).
 */

export interface NavItem {
  to: string;
  label: string;
  icon: IconName;
  /** `end` for the index route so "/" is not active on every path. */
  end?: boolean;
}

/** `username` is a parameter because the profile route is username-scoped. */
export function buildNavItems(username: string | undefined): NavItem[] {
  return [
    { to: "/", label: "Feed", icon: "home", end: true },
    { to: username ? `/u/${username}` : "/settings", label: "Profile", icon: "user" },
    { to: "/settings", label: "Settings", icon: "settings" },
  ];
}
