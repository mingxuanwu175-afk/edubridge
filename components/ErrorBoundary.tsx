"use client";

import { Component, type ReactNode } from "react";
import { clearSession } from "@/hooks/useQuickCheck";

interface Props {
  title: string;
  /** a first crash */
  body: string;
  /** the reloaded page crashed again before it mounted */
  bodyRepeat: string;
  restartLabel: string;
  clearLabel: string;
  /**
   * The page has finished restoring its saved session. The session is restored in an
   * effect after the first mount, so a corrupt snapshot breaks the page only after the
   * boundary has mounted; the mark comes off only once the restored page has rendered.
   */
  ready?: boolean;
  markKey?: string;
  onClear?: () => void;
  /**
   * A function child is handed a callback and calls it once it has rendered its restored
   * session; until then the boundary counts as not ready (section 7 close-out, item 1: the
   * boundary around the whole screen cannot see the screen's own state).
   */
  children: ReactNode | ((ready: () => void) => ReactNode);
}

interface State {
  crashed: boolean;
}

/**
 * Marks a crash in this tab. A page that renders its restored session cleanly takes
 * the mark off, so the mark is only still there on a crash when the previous load
 * crashed too and this one never got as far as showing the restored page.
 */
export const CRASH_MARK_KEY = "edubridge.crashed.v1";

function readMark(key = CRASH_MARK_KEY): boolean {
  try {
    return sessionStorage.getItem(key) !== null;
  } catch {
    return false;
  }
}

/**
 * Last line of the never-crash guarantee for the demo path: any render error
 * lands here instead of a white screen.
 *
 * Fix round R35-R53 (R50): the screen says the text is still there, so its button
 * only reloads; the session stays (the page's save effect still runs, since the
 * crash is caught below the hook's owner). Clearing every board's session, the
 * caches and the selection is a second button, shown only when the reloaded page
 * crashes again before it shows the restored session, so a corrupt snapshot can still be got rid of
 * without a reload loop.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { crashed: false };
  /** the mark was there when this page loaded and nothing has mounted since */
  private repeat = readMark(this.props.markKey);
  /** a function child has said it rendered its restored session */
  private childReady = false;
  private markChildReady = () => {
    this.childReady = true;
    this.clearMarkIfReady();
  };

  static getDerivedStateFromError(): State {
    return { crashed: true };
  }

  componentDidMount() {
    this.clearMarkIfReady();
  }

  componentDidUpdate() {
    this.clearMarkIfReady();
  }

  private clearMarkIfReady() {
    if (this.state.crashed || this.props.ready === false || !this.repeat) return;
    if (typeof this.props.children === "function" && !this.childReady) return;
    this.repeat = false;
    try {
      sessionStorage.removeItem(this.props.markKey ?? CRASH_MARK_KEY);
    } catch {
      // ignore
    }
  }

  componentDidCatch(error: unknown) {
    console.error("[boundary]", error);
    try {
      sessionStorage.setItem(this.props.markKey ?? CRASH_MARK_KEY, "1");
    } catch {
      // ignore
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  handleClear = () => {
    if (this.props.onClear) this.props.onClear();
    else clearSession();
    try {
      sessionStorage.removeItem(this.props.markKey ?? CRASH_MARK_KEY);
    } catch {
      // ignore
    }
    window.location.reload();
  };

  render() {
    if (!this.state.crashed) {
      const c = this.props.children;
      return typeof c === "function" ? c(this.markChildReady) : c;
    }
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <div className="max-w-md text-center">
          <h1 className="text-xl font-extrabold text-ink">
            {this.props.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {this.repeat ? this.props.bodyRepeat : this.props.body}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={this.handleReload}
              className="btn btn-primary"
            >
              {this.props.restartLabel}
            </button>
            {this.repeat && (
              <button
                type="button"
                onClick={this.handleClear}
                className="btn btn-secondary"
              >
                {this.props.clearLabel}
              </button>
            )}
          </div>
        </div>
      </main>
    );
  }
}
