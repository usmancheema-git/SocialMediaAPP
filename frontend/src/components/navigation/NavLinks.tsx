import { NavLink } from "react-router-dom";
import { cn } from "@/lib/cn";
import Icon from "@/components/ui/Icon";
import type { NavItem } from "./nav-items";

export interface NavLinksProps {
  items: NavItem[];
  /** `sidebar` stacks tabs vertically; `bar` lays them out inline. */
  layout?: "sidebar" | "bar";
  onNavigate?: () => void;
}

const ACTIVE = "bg-marker text-ink shadow-hard-xs -translate-x-px -translate-y-px";
const IDLE = "bg-transparent text-bark-text hover:bg-paper-light hover:text-ink";

/** Nav tabs styled as index-card tabs rather than pill buttons. */
export default function NavLinks({ items, layout = "sidebar", onNavigate }: NavLinksProps) {
  return (
    <ul
      className={cn(
        "flex gap-2",
        layout === "sidebar" ? "flex-col" : "flex-row items-center",
      )}
    >
      {items.map((item) => (
        <li key={item.to + item.label}>
          <NavLink
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-2.5 rounded-paper border-2 border-ink px-3 py-2",
                "font-mono text-xs font-bold uppercase tracking-wide transition-all duration-100",
                layout === "sidebar" && "min-h-11 w-full",
                layout === "bar" && "min-h-10",
                isActive ? ACTIVE : IDLE,
              )
            }
          >
            <Icon name={item.icon} size={17} />
            {item.label}
          </NavLink>
        </li>
      ))}
    </ul>
  );
}
