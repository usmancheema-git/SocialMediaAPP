import Spinner from "@/components/ui/Spinner";

export interface FullPageLoaderProps {
  label?: string;
}

/** Whole-screen loading state, used while the session resolves on boot. */
export default function FullPageLoader({ label = "Loading" }: FullPageLoaderProps) {
  return (
    <div
      aria-live="polite"
      aria-busy="true"
      className="flex min-h-screen items-center justify-center px-4"
    >
      <div className="flex items-center gap-3 rounded-paper border-4 border-ink bg-paper px-5 py-4 shadow-hard">
        <Spinner size={20} label={null} />
        <span className="font-mono text-xs font-bold uppercase tracking-widest text-ink">
          {label}
        </span>
      </div>
    </div>
  );
}
