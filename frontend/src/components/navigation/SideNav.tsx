import { Link } from "react-router-dom";
import Avatar from "@/components/ui/Avatar";
import NavLinks from "@/components/navigation/NavLinks";
import type { NavItem } from "@/components/navigation/nav-items";
import Tape from "@/components/ui/Tape";
import { useAuth } from "@/hooks/useAuth";
import { pluralize } from "@/utils/format";

export interface SideNavProps {
  items: NavItem[];
}

/** Desktop-only sidebar: a taped-up index card pinned beside the feed. */
export default function SideNav({ items }: SideNavProps) {
  const { user } = useAuth();

  return (
    <aside className="hidden w-56 shrink-0 lg:block">
      <div className="sticky top-24 flex flex-col gap-4">
        {user && (
          <div className="relative rounded-paper border-2 border-ink bg-paper-light px-4 pb-4 pt-6 shadow-hard-sm">
            <Tape angle={-4} className="-top-3 left-5">
              you
            </Tape>

            <Link
              to={`/u/${user.username}`}
              className="flex flex-col items-start gap-2 rounded-paper"
            >
              <Avatar src={user.profilePic} username={user.username} size="lg" />
              <span className="max-w-full truncate font-display text-base font-bold text-ink">
                @{user.username}
              </span>
            </Link>

            <p className="mt-1 font-mono text-[0.6875rem] uppercase tracking-wide text-bark-muted">
              {pluralize(user.following.length, "following", "following")} ·{" "}
              {pluralize(user.followers.length, "follower")}
            </p>
          </div>
        )}

        <nav aria-label="Primary">
          <NavLinks items={items} layout="sidebar" />
        </nav>
      </div>
    </aside>
  );
}
