import { Component, StrictMode, type ErrorInfo, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import './styles/playful-editorial.css';

interface AppErrorBoundaryState {
  error: Error | null;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Keep the complete diagnostic in the browser console without exposing
    // internal component details in the visitor-facing page.
    console.error('[FRAMVIX] Public app render failed:', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <main
          role="alert"
          className="grid min-h-screen place-items-center bg-[#fffaf4] px-5 py-12 text-[#302a35]"
        >
          <section className="w-full max-w-lg rounded-[2rem] border border-[#e8dfea] bg-white p-8 text-center shadow-xl sm:p-10">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.24em] text-[#8a69b6]">FRAMVIX · Studio</p>
            <h1 className="mt-5 font-serif text-3xl font-semibold">We’re having a little trouble loading this page.</h1>
            <p className="mt-3 text-sm leading-7 text-[#746b79]">
              The page hit an unexpected error. Please reload once. If it keeps happening, contact the studio and share the browser console error.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-7 inline-flex min-h-11 items-center justify-center rounded-full bg-[#7652b4] px-6 py-3 text-sm font-bold text-white hover:bg-[#65439e]"
            >
              Reload FRAMVIX
            </button>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('FRAMVIX root element was not found in index.html.');
}

createRoot(rootElement).render(
  <StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </StrictMode>,
);
