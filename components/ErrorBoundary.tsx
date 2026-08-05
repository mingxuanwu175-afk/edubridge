"use client";

import { Component, type ReactNode } from "react";
import { clearSession } from "@/hooks/useQuickCheck";

interface Props {
  title: string;
  body: string;
  restartLabel: string;
  children: ReactNode;
}

interface State {
  crashed: boolean;
}

/**
 * Last line of the never-crash guarantee for the demo path: any render error
 * lands here instead of a white screen. Restart clears the session snapshot
 * (a corrupt snapshot is the most likely repeat-crash source) and reloads.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { crashed: false };

  static getDerivedStateFromError(): State {
    return { crashed: true };
  }

  componentDidCatch(error: unknown) {
    console.error("[boundary]", error);
  }

  handleRestart = () => {
    clearSession();
    window.location.reload();
  };

  render() {
    if (!this.state.crashed) return this.props.children;
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <div className="max-w-md text-center">
          <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-50">
            {this.props.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-neutral-500">
            {this.props.body}
          </p>
          <button
            type="button"
            onClick={this.handleRestart}
            className="mt-5 inline-flex items-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            {this.props.restartLabel}
          </button>
        </div>
      </main>
    );
  }
}
