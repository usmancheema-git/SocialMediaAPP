export type ClassValue = string | false | null | undefined;

/**
 * Joins conditional class names. Deliberately tiny — we don't need `clsx`'s
 * object/array syntax or Tailwind conflict resolution here.
 *
 *   cn("border-2", isActive && "bg-marker")
 */
export function cn(...values: ClassValue[]): string {
  return values.filter(Boolean).join(" ");
}
