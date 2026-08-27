import { Link } from "react-router-dom";
import { buttonClasses } from "@/components/ui/button-classes";
import Icon from "@/components/ui/Icon";

/** Catch-all route. Sits outside the app shell so it also covers unauthenticated 404s. */
export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="relative w-full max-w-md -rotate-[0.6deg] rounded-paper border-4 border-ink bg-paper px-6 py-8 text-center shadow-hard-lg">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.3em] text-bark-muted">
          error 404
        </p>

        <h1 className="mt-2 font-display text-4xl font-bold leading-tight text-ink">
          Page not found
        </h1>

        <p className="mt-3 font-body leading-7 text-bark-text">
          That link does not go anywhere. It may have been deleted, or the address has a typo.
        </p>

        <div className="mt-6 flex justify-center">
          <Link to="/" className={buttonClasses({ size: "lg" })}>
            <Icon name="home" size={17} />
            Back to the feed
          </Link>
        </div>
      </div>
    </main>
  );
}
