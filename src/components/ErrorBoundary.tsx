import React from "react";

type Props = { children: React.ReactNode };
type State = { error: Error | null };

/**
 * Last line of defence for a live demo: a render error shows a recoverable screen
 * instead of a blank page. Profile and progress stay in localStorage.
 */
export default class ErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("PathForge render error", error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="grid min-h-screen place-items-center px-4">
        <div className="card max-w-md p-6 text-center">
          <div className="text-3xl">🧭</div>
          <h1 className="h1 mt-2">This screen hit an error</h1>
          <p className="muted mt-2">
            Your profile, roadmap and progress are still saved in this browser. Try the screen again, or reload the app.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button className="btn-primary" onClick={() => this.setState({ error: null })}>
              Try again
            </button>
            <button className="btn-ghost" onClick={() => window.location.reload()}>
              Reload
            </button>
          </div>
        </div>
      </div>
    );
  }
}
