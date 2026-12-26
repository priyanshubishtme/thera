import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import * as axe from 'axe-core';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/app/App';

const AXE_OPTIONS: axe.RunOptions = {
  rules: {
    // jsdom has no layout or colour engine, so contrast is checked by design tokens.
    'color-contrast': { enabled: false },
  },
};

async function collectSerious(container: Element): Promise<string> {
  const results = await axe.run(container, AXE_OPTIONS);
  return results.violations
    .filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
    .map(
      (violation) =>
        `${violation.id} (${violation.impact}): ${violation.nodes
          .map((node) => node.target.join(' '))
          .join(', ')}`,
    )
    .join('\n');
}

function renderRoute(route: string) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('mt:v1:age-ok', 'true');
});

describe('accessibility (axe)', () => {
  it('shows no serious or critical issues on any screen', async () => {
    const routes = [
      '/',
      '/path/stage',
      '/path/stage/story',
      '/path/stage/write',
      '/path/stage/exercise',
      '/path/stage/practice',
      '/path/stage/why',
      '/path/stage/done',
      '/sources',
      '/journal',
      '/community',
      '/lessons',
      '/lessons/exam-pressure',
      '/history',
      '/search',
      '/surveys',
      '/about',
      '/privacy',
      '/settings',
      '/not-a-page',
      '/path/unknown',
      '/sources#E5',
      ...['ask', 'overthinking'].flatMap(id => ['', '/story', '/write', '/exercise', '/practice', '/why', '/done'].map(step => `/path/${id}${step}`)),
    ];

    for (const route of routes) {
      const view = renderRoute(route);
      const issues = await collectSerious(view.container);
      expect(issues, `axe issues on ${route}`).toBe('');
      view.unmount();
    }
  }, 60000);

  it('shows no serious or critical issues on the age gate', async () => {
    window.localStorage.clear();
    const view = renderRoute('/');
    expect(screen.getByRole('heading', { name: 'Before we begin' })).toBeInTheDocument();
    expect(await collectSerious(view.container)).toBe('');

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'I am under 18' }));
    expect(await collectSerious(view.container)).toBe('');
  });

  it('shows no serious or critical issues in the help sheet', async () => {
    const user = userEvent.setup();
    const view = renderRoute('/');
    await user.click(screen.getByRole('button', { name: 'Help' }));
    expect(screen.getByRole('dialog', { name: 'Need to talk to someone?' })).toBeInTheDocument();
    expect(await collectSerious(view.container)).toBe('');
  });

  it('keeps expanded activities and chart tables accessible', async () => {
    const exercise = renderRoute('/path/stage/exercise');
    fireEvent.click(screen.getByText('Colour pause'));
    fireEvent.click(screen.getByText('Notice your surroundings'));
    expect(await collectSerious(exercise.container)).toBe('');
    exercise.unmount();
    const surveys = renderRoute('/surveys');
    for (const summary of screen.getAllByText('View data table')) fireEvent.click(summary);
    expect(await collectSerious(surveys.container)).toBe('');
  });

  it('keeps every external study link safe and marks it as a new tab', async () => {
    const view = renderRoute('/sources');
    const links = Array.from(view.container.querySelectorAll('a[href^="http"]'));
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toContain('noopener');
      expect(link.getAttribute('rel')).toContain('noreferrer');
    }
  });
});
