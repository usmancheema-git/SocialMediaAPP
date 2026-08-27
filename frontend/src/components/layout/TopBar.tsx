import { Link } from "react-router-dom";
import Avatar from "@/components/ui/Avatar";
import Icon from "@/components/ui/Icon";
import NavLinks from "@/components/navigation/NavLinks";
import type { NavItem } from "@/components/navigation/nav-items";
import UserJump from "@/components/navigation/UserJump";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/context/ThemeProvider";

export interface TopBarProps {
  items: NavItem[];
  onLogout: () => void;
  loggingOut: boolean;
}

/**
 * Sticky masthead. Reads as a printed banner: solid paper, thick bottom rule.
 *
 * Nav placement is viewport-dependent (AGENTS.md §17), and this is the seam:
 *   < md   inline nav hidden → it lives in the bottom tab bar
 *   md–lg  inline nav shown here
 *   lg+    inline nav hidden again → the sidebar owns it
 */
export default function TopBar({ items, onLogout, loggingOut }: TopBarProps) {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const nextThemeLabel = theme === "light" ? "dark" : theme === "dark" ? "ocean" : "light";

  return (
    <header className="sticky top-0 z-30 border-b-4 border-ink bg-paper">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-3 py-2.5 sm:px-5">
        <Link
          to="/"
          className="group flex shrink-0 items-center gap-2"
          aria-label="socialHub home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-paper border-2 border-ink bg-flag text-ink shadow-hard-xs">
            <Icon name="comment" size={18} />
          </span>
          <span className="font-display text-lg font-bold leading-none text-ink sm:text-xl">
            social
            <span className="bg-marker px-0.5">Hub</span>
          </span>
        </Link>

        {/* Tablet-only inline nav. */}
        <nav aria-label="Primary" className="ml-2 hidden md:block lg:hidden">
          <NavLinks items={items} layout="bar" />
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <UserJump className="hidden w-52 sm:flex" />

          {user && (
            <Link
              to={`/u/${user.username}`}
              className="flex items-center gap-2 rounded-paper border-2 border-transparent px-1 py-1 hover:border-ink hover:bg-paper-light"
            >
              <Avatar src={user.profilePic} username={user.username} size="sm" />
              <span className="hidden max-w-28 truncate font-mono text-xs font-bold text-bark-text lg:inline">
                @{user.username}
              </span>
            </Link>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${nextThemeLabel} theme`}
            title={`Switch to ${nextThemeLabel} theme`}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-paper border-2 border-ink bg-marker text-ink shadow-hard-xs transition-all duration-100 hover:-translate-x-px hover:-translate-y-px hover:shadow-hard-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
          >
            <Icon name={theme === "light" ? "moon" : theme === "dark" ? "droplet" : "sun"} size={17} />
          </button>

          <button
            type="button"
            onClick={onLogout}
            disabled={loggingOut}
            aria-label="Log out"
            title="Log out"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-paper border-2 border-ink bg-paper-light text-ink shadow-hard-xs transition-all duration-100 hover:-translate-x-px hover:-translate-y-px hover:bg-brick hover:text-paper-light hover:shadow-hard-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:cursor-not-allowed disabled:opacity-55"
          >
            <Icon name="logout" size={17} />
          </button>
        </div>
      </div>

      {/* Small screens lose the inline jump box above, so it gets its own row. */}
      <div className="border-t-2 border-dashed border-bark-muted/50 px-3 py-2 sm:hidden">
        <UserJump />
      </div>
    </header>
  );
}
