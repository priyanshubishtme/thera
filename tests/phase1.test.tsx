import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/app/App';
import { HelpProvider } from '../src/components/HelpSheet';
import { RouteErrorBoundary } from '../src/components/RouteErrorBoundary';

function renderApp(route: string) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('age gate', () => {
  it('shows on first visit with help and the disclaimer', () => {
    renderApp('/');
    expect(screen.getByRole('heading', { name: 'Before we begin' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Help' })).toBeInTheDocument();
    expect(
      screen.getByText(/not therapy or medical care and does not diagnose or treat/i),
    ).toBeInTheDocument();
  });

  it('accepts an adult and remembers the choice on the device', async () => {
    const user = userEvent.setup();
    renderApp('/');
    await user.click(screen.getByRole('button', { name: 'I am 18 or older' }));
    expect(window.localStorage.getItem('mt:v1:age-ok')).toBe('true');
    expect(
      screen.getByRole('heading', { name: "You're not alone in going blank" }),
    ).toBeInTheDocument();
  });

  it('shows a kind message and the help numbers for under 18 and saves nothing', async () => {
    const user = userEvent.setup();
    renderApp('/');
    await user.click(screen.getByRole('button', { name: 'I am under 18' }));

    expect(window.localStorage.length).toBe(0);
    expect(screen.getByRole('heading', { name: 'Thank you for checking.' })).toBeInTheDocument();

    const primary = screen.getByRole('link', { name: /Call 14416/ });
    expect(primary).toHaveAttribute('href', 'tel:14416');
    expect(within(primary).getByText('14416')).toBeInTheDocument();

    const secondary = screen.getByRole('link', { name: /Call 1-800-891-4416/ });
    expect(secondary).toHaveAttribute('href', 'tel:18008914416');
    expect(within(secondary).getByText('1-800-891-4416')).toBeInTheDocument();

    expect(screen.getByText('If you are in immediate danger, call 112.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Help' })).toBeInTheDocument();
    window.localStorage.clear();
  });
});

describe('help sheet', () => {
  it('is reachable on every route and both call links are correct', async () => {
    window.localStorage.setItem('mt:v1:age-ok', 'true');
    const routes = [
      '/',
      '/path/stage',
      '/path/stage/story',
      '/path/stage/write',
      '/path/stage/exercise',
      '/path/stage/practice',
      '/path/stage/why',
      '/path/stage/done',
      '/path/ask',
      '/path/overthinking',
      '/sources',
      '/surveys',
      '/about',
      '/privacy',
      '/settings',
      '/missing-page',
      '/path/unknown',
    ];

    for (const route of routes) {
      const user = userEvent.setup();
      const view = renderApp(route);
      const helpButton = screen.getByRole('button', { name: 'Help' });
      await user.click(helpButton);

      const dialog = screen.getByRole('dialog', { name: 'Need to talk to someone?' });
      expect(within(dialog).getByText('Tele-MANAS (India)')).toBeInTheDocument();
      expect(within(dialog).getByText('Free · 24×7')).toBeInTheDocument();

      const primary = within(dialog).getByRole('link', { name: /Call 14416/ });
      expect(primary).toHaveAttribute('href', 'tel:14416');

      const secondary = within(dialog).getByRole('link', { name: /Call 1-800-891-4416/ });
      expect(secondary).toHaveAttribute('href', 'tel:18008914416');

      expect(within(dialog).getByText('14416')).toBeInTheDocument();
      expect(within(dialog).getByText('1-800-891-4416')).toBeInTheDocument();
      expect(
        within(dialog).getByText('If you are in immediate danger, call 112.'),
      ).toBeInTheDocument();

      await user.keyboard('{Escape}');
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(helpButton).toHaveFocus();
      view.unmount();
    }
  });

  it('traps focus inside the sheet', async () => {
    window.localStorage.setItem('mt:v1:age-ok', 'true');
    const user = userEvent.setup();
    renderApp('/');
    await user.click(screen.getByRole('button', { name: 'Help' }));
    const dialog = screen.getByRole('dialog');

    const closeButton = within(dialog).getByRole('button', { name: 'Close help' });
    expect(closeButton).toHaveFocus();

    await user.tab();
    expect(within(dialog).getByRole('link', { name: /Call 14416/ })).toHaveFocus();
    await user.tab();
    expect(within(dialog).getByRole('link', { name: /Call 1-800-891-4416/ })).toHaveFocus();
    await user.tab();
    expect(within(dialog).getByRole('button', { name: 'Close' })).toHaveFocus();
    await user.tab();
    expect(closeButton).toHaveFocus();
  });
});

describe('robustness', () => {
  it('still works when storage is blocked', async () => {
    const blocked = () => {
      throw new DOMException('blocked', 'SecurityError');
    };
    vi.spyOn(Object.getPrototypeOf(window.localStorage), 'setItem').mockImplementation(blocked);
    vi.spyOn(Object.getPrototypeOf(window.localStorage), 'getItem').mockImplementation(blocked);
    vi.spyOn(Object.getPrototypeOf(window.localStorage), 'removeItem').mockImplementation(blocked);

    const user = userEvent.setup();
    renderApp('/');

    expect(screen.getByText(/This browser can't save/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'I am 18 or older' }));
    expect(
      screen.getByRole('heading', { name: "You're not alone in going blank" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Help' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('keeps the help button when a screen throws', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    function Bomb(): never {
      throw new Error('test error');
    }
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <HelpProvider>
          <RouteErrorBoundary>
            <Bomb />
          </RouteErrorBoundary>
        </HelpProvider>
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Help' }));
    expect(screen.getByRole('dialog', { name: 'Need to talk to someone?' })).toBeInTheDocument();
  });

  it('shows a not-found screen for an unknown URL and an unknown path id', () => {
    window.localStorage.setItem('mt:v1:age-ok', 'true');
    const first = renderApp('/not-a-real-page');
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Help' })).toBeInTheDocument();
    first.unmount();

    renderApp('/path/not-a-path');
    expect(screen.getByRole('heading', { name: "We couldn't find that path" })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Help' })).toBeInTheDocument();
  });

  it('shows the draft label outside production builds', () => {
    window.localStorage.setItem('mt:v1:age-ok', 'true');
    renderApp('/');
    expect(screen.getByText('Draft, not yet expert reviewed')).toBeInTheDocument();
  });
});
