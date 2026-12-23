import { Component } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { copy } from '../content/copy.en';
import { buttonClasses } from './Button';
import { Header } from './Header';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

/** Each route is wrapped in its own boundary, so Help stays reachable after an error. */
export class RouteErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    // Local only. No network reporting and no user input is logged.
    console.error('Mind Therapy screen error:', error.name);
  }

  render() {
    if (this.state.hasError) {
      return (
        <>
          <Header backTo="/" />
          <main
            id="main"
            tabIndex={-1}
            className="mx-auto flex w-full max-w-column flex-1 flex-col justify-center px-4 pb-10 pt-8 focus:outline-none"
          >
            <h1 className="text-3xl font-extrabold leading-tight">{copy.errors.title}</h1>
            <p className="mt-3 text-base leading-relaxed text-neutralink">{copy.errors.body}</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className={buttonClasses('primary')}
              >
                {copy.errors.reload}
              </button>
              <Link to="/" className={buttonClasses('secondary')}>
                {copy.errors.goHome}
              </Link>
            </div>
          </main>
        </>
      );
    }
    return this.props.children;
  }
}
