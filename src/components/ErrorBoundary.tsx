import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  errorText: string | null;
  copied: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    errorText: null,
    copied: false,
  };

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      errorText: [
        error?.name ? `${error.name}: ${error.message}` : String(error),
        error?.stack ?? '',
      ]
        .filter(Boolean)
        .join('\n\n'),
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    const details = [
      `Error: ${error?.name ? `${error.name}: ${error.message}` : String(error)}`,
      error?.stack ? `Stack:\n${error.stack}` : '',
      info?.componentStack ? `Component Stack:\n${info.componentStack}` : '',
      `URL: ${window.location.href}`,
      `UserAgent: ${navigator.userAgent}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    this.setState({ errorText: details });
  }

  handleCopyError = async () => {
    const text = this.state.errorText;
    if (!text) return;

    let didCopy = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        didCopy = true;
      }
    } catch {
      // fallback below
    }

    if (!didCopy) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        didCopy = document.execCommand('copy');
        ta.remove();
      } catch {
        didCopy = false;
      }
    }

    if (didCopy) {
      this.setState({ copied: true });
      window.setTimeout(() => {
        this.setState({ copied: false });
      }, 2500);
    }
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.errorText) {
      return this.props.children;
    }

    return (
      <div
        dir="rtl"
        className="min-h-screen bg-[#f6f8fb] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-5"
      >
        <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900/60 rounded-2xl shadow-lg p-5 space-y-4">
          <div>
            <h1 className="text-lg font-bold text-red-600 dark:text-red-400">
              אירעה שגיאה באפליקציה
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              אפשר להעתיק את פרטי השגיאה מכאן ולשלוח לבדיקה:
            </p>
          </div>

          <pre
            dir="ltr"
            className="max-h-56 overflow-auto rounded-xl bg-slate-100 dark:bg-slate-800 p-3 text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-all font-mono"
          >
            {this.state.errorText}
          </pre>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={this.handleCopyError}
              className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
            >
              {this.state.copied ? 'השגיאה הועתקה!' : 'העתק שגיאה'}
            </button>
            <button
              type="button"
              onClick={this.handleReload}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-medium cursor-pointer"
            >
              רענן
            </button>
          </div>
        </div>
      </div>
    );
  }
}
