import { useId, useState } from "react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/cn";
import Icon from "@/components/ui/Icon";

export interface UserJumpProps {
  className?: string;
  onNavigate?: () => void;
}

/**
 * Jump straight to a profile by exact username.
 *
 * This is deliberately NOT a search box: the backend has no user-search endpoint
 * (AGENTS.md §8.6), and faking one with fuzzy matching would be inventing an API.
 * The label and placeholder say "exact username" so the limitation is honest
 * rather than a broken-feeling search.
 */
export default function UserJump({ className, onNavigate }: UserJumpProps) {
  const [value, setValue] = useState("");
  const navigate = useNavigate();
  const inputId = useId();

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        const username = value.trim().replace(/^@/, "");
        if (!username) return;
        navigate(`/u/${encodeURIComponent(username)}`);
        setValue("");
        onNavigate?.();
      }}
      className={cn("flex items-stretch gap-1.5", className)}
    >
      <label htmlFor={inputId} className="sr-only">
        Go to a profile by exact username
      </label>

      <input
        id={inputId}
        type="text"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="exact username"
        autoComplete="off"
        spellCheck={false}
        className={cn(
          "min-h-10 w-full min-w-0 rounded-paper border-2 border-ink bg-paper-light px-2.5 py-1.5",
          "font-mono text-sm text-ink placeholder:text-bark-muted shadow-hard-inset",
        )}
      />

      <button
        type="submit"
        disabled={value.trim().length === 0}
        aria-label="Go to profile"
        title="Go to profile"
        className={cn(
          "inline-flex min-h-10 w-10 shrink-0 items-center justify-center rounded-paper",
          "border-2 border-ink bg-flag text-ink transition-all duration-100",
          value.trim().length === 0
            ? "translate-x-px translate-y-px cursor-not-allowed opacity-55 shadow-hard-xs"
            : "cursor-pointer shadow-hard-xs hover:-translate-x-px hover:-translate-y-px hover:shadow-hard-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-none",
        )}
      >
        <Icon name="search" size={17} />
      </button>
    </form>
  );
}
