import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled error:', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex flex-col items-center justify-center gap-4 px-6 py-20 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-danger-50 text-danger-500">
            <AlertTriangle className="h-7 w-7" />
          </span>
          <h1 className="font-display text-xl font-bold text-ink">Une erreur est survenue</h1>
          <p className="max-w-sm text-sm text-muted">
            Quelque chose s'est mal passé. Vous pouvez réessayer ou revenir à l'accueil.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => this.setState({ error: null })}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-navy-900 px-5 text-sm font-semibold text-white active:scale-[0.97] dark:bg-white dark:text-navy-900"
            >
              <RotateCcw className="h-4 w-4" /> Réessayer
            </button>
            <a
              href="/"
              className="inline-flex h-11 items-center rounded-xl border border-line bg-card px-5 text-sm font-medium text-ink active:scale-[0.97]"
            >
              Accueil
            </a>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
