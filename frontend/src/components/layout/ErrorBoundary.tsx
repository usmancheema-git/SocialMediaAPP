import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * Last line of defence against a render crash taking down the whole page.
 *
 * This has to be a class component — React has no hook equivalent of
 * `componentDidCatch`. It is the only class in the codebase.
 */
export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // No error-reporting service is wired up, so the console is the only sink.
    console.error("Unhandled render error:", error, info.componentStack);
  }

  render(): ReactNode {
    const { error } = this.state;

    if (!error) return this.props.children;

    return (
      <main className="flex min-h-screen items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-paper border-4 border-ink bg-paper px-6 py-8 shadow-hard-lg">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.3em] text-brick">
            something broke
          </p>

          <h1 className="mt-2 font-display text-3xl font-bold leading-tight text-ink">
            The page crashed
          </h1>

          <p className="mt-3 font-body leading-7 text-bark-text">
            This is a bug on our side, not something you did. Reloading usually clears it.
          </p>

          <pre className="mt-4 max-h-32 overflow-auto rounded-paper border-2 border-dashed border-bark-muted bg-paper-light px-3 py-2 font-mono text-xs text-bark-text">
            {error.message}
          </pre>

          <div className="mt-6">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-paper border-2 border-ink bg-flag px-4 py-2 font-mono text-sm font-bold uppercase tracking-wide text-ink shadow-hard-sm transition-all duration-100 hover:-translate-x-px hover:-translate-y-px hover:shadow-hard active:translate-x-0.5 active:translate-y-0.5 active:shadow-hard-xs"
            >
              Reload the page
            </button>
          </div>
        </div>
      </main>
    );
  }
}
