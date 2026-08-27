import { useCallback, useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import IconButton from "./IconButton";

export type ModalSize = "sm" | "md" | "lg";

const SIZES: Record<ModalSize, string> = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
};

const FOCUSABLE =
  'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Optional line under the title. */
  description?: string;
  size?: ModalSize;
  /** Footer actions. Rendered inside a dashed-top strip. */
  footer?: ReactNode;
  /** Set false while a submit is in flight so the user cannot dismiss mid-write. */
  dismissable?: boolean;
  children?: ReactNode;
}

/**
 * Accessible dialog: rendered in a portal, labelled by its title, focus-trapped,
 * Escape-closable, and it restores focus to the trigger on close (AGENTS.md §18).
 *
 * Rendered as a taped-down sheet of paper rather than a floating rounded card.
 */
export default function Modal({
  open,
  onClose,
  title,
  description,
  size = "md",
  footer,
  dismissable = true,
  children,
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const descriptionId = `${baseId}-description`;

  const requestClose = useCallback(() => {
    if (dismissable) onClose();
  }, [dismissable, onClose]);

  // Remember the trigger so focus can go back where it came from.
  useEffect(() => {
    if (!open) return;
    restoreFocusRef.current = document.activeElement as HTMLElement | null;
    return () => restoreFocusRef.current?.focus?.();
  }, [open]);

  // Lock background scroll while the dialog owns the screen.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  // Initial focus: first focusable control, or the panel itself.
  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    if (!panel) return;
    const first = panel.querySelector<HTMLElement>(FOCUSABLE);
    (first ?? panel).focus();
  }, [open]);

  // Escape to dismiss, Tab to cycle inside the panel.
  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        requestClose();
        return;
      }

      if (event.key !== "Tab") return;

      const panel = panelRef.current;
      if (!panel) return;
      const targets = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (element) => element.offsetParent !== null,
      );
      if (targets.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }

      const first = targets[0];
      const last = targets[targets.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && (active === first || active === panel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, requestClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto p-0 sm:items-center sm:p-6"
      // Backdrop: solid ink wash, not a blur.
      style={{ backgroundColor: "rgba(61, 38, 24, 0.58)" }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={cn(
          "w-full rounded-paper border-4 border-ink bg-paper shadow-hard-lg outline-none",
          "max-h-[92vh] overflow-y-auto",
          SIZES[size],
        )}
      >
        <div className="flex items-start justify-between gap-3 border-b-4 border-ink bg-marker px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <h2 id={titleId} className="font-display text-lg font-bold text-ink sm:text-xl">
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="mt-0.5 font-mono text-xs text-bark-text">
                {description}
              </p>
            )}
          </div>

          {dismissable && (
            <IconButton icon="close" label="Close dialog" onClick={onClose} className="shrink-0" />
          )}
        </div>

        <div className="px-4 py-4 sm:px-5 sm:py-5">{children}</div>

        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-2 border-t-2 border-dashed border-ink px-4 py-3 sm:px-5">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
