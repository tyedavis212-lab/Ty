import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Unhandled error while rendering the app:', error, info.componentStack);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <div className="min-h-screen bg-slate-50 p-8 font-sans text-slate-900">
        <div className="max-w-xl mx-auto bg-white border border-rose-200 rounded-xl p-6 shadow-md">
          <h1 className="text-xl font-bold text-rose-700">Something went wrong</h1>
          <p className="text-slate-600 mt-2">The app hit an unexpected error and could not continue.</p>
          <pre className="mt-4 text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-lg p-3 whitespace-pre-wrap">{error.message}</pre>
          <button
            onClick={() => this.setState({ error: null })}
            className="mt-4 px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition-colors"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }
}
