import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = error?.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(readable);
      if (parsed && parsed.error) {
        readable = `${parsed.error} (${parsed.operationType || 'operation'} on ${parsed.path || 'database'})`;
      }
    } catch {
      // Keep raw message if not JSON
    }
    return { hasError: true, message: readable };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#090B0E] text-[#F1F5F9] p-6">
          <div className="max-w-md w-full rounded-xl border border-[#222935] bg-[#11151B] p-6 space-y-4">
            <div className="flex items-center gap-2.5 text-[#E5A93B]">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h1 className="font-display text-lg font-semibold text-[#F1F5F9]">
                Something interrupted the connection
              </h1>
            </div>
            <p className="text-sm text-[#94A3B8] leading-relaxed break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#E5A93B] px-4 py-2 text-sm font-semibold text-[#090B0E] hover:bg-[#F0B94E] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reload Joat Wix
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
