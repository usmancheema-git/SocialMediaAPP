import { NavLink } from "react-router-dom";
import { cn } from "@/lib/cn";
import Icon from "@/components/ui/Icon";
import type { NavItem } from "./nav-items";

export interface MobileTabBarProps {
  items: NavItem[];
}

/**
 * Fixed bottom navigation for phones only (hidden from `md` up, where the top bar
 * takes over). Each target is a full-height 44px+ tap area.
 *
 * `AppLayout` adds matching bottom padding to the main region so the bar never
 * covers the last post.
 */
export default function MobileTabBar({ items }: MobileTabBarProps) {
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-30 border-t-4 border-ink bg-paper md:hidden"
    >
      <ul className="flex items-stretch">
        {items.map((item) => (
          <li key={item.to + item.label} className="flex-1">
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  "flex min-h-14 flex-col items-center justify-center gap-1 border-r-2 border-dashed border-bark-muted/50 px-1 py-2 last:border-r-0",
                  "font-mono text-[0.625rem] font-bold uppercase tracking-wide transition-colors duration-100",
                  isActive ? "bg-marker text-ink" : "text-bark-text",
                )
              }
            >
              <Icon name={item.icon} size={19} />
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
