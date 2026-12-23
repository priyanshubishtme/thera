import { Component } from 'react';
import type { ReactNode } from 'react';

interface Props {
  fallback: ReactNode;
  children: ReactNode;
}

interface State {
  failed: boolean;
}

/** If an optional visual fails to load, show the still fallback and keep the screen working. */
export class VisualBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch() {
    // Visuals are optional decoration. No reporting and no user data.
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
