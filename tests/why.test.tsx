import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/app/App';

function renderWhy(pathId: string) {
  return render(
    <MemoryRouter initialEntries={[`/path/${pathId}/why`]}>
      <App />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('mt:v1:age-ok', 'true');
});

describe('why it works', () => {
  it('shows three cautious sections for the stage path with its evidence', () => {
    renderWhy('stage');
    expect(screen.getByRole('heading', { name: 'Why it works' })).toBeInTheDocument();
    expect(screen.getByText('Step 5 of 5: Why it works')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'What you practised' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'What research found' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'What it does not show' })).toBeInTheDocument();
    expect(screen.getByText(/No study we found tests this exact combination/)).toBeInTheDocument();
    expect(screen.getByText(/It does not show this will stop your mind going blank/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: "What's this based on?" })).toHaveAttribute(
      'href',
      '/sources#E2',
    );
    expect(screen.getByRole('button', { name: 'Help' })).toBeInTheDocument();
  });

  it('shows the ask section and the E1 link', () => {
    renderWhy('ask');
    expect(screen.getByText(/small effect on anxiety/)).toBeInTheDocument();
    expect(screen.getByText(/It does not show that one exercise will make asking easy/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: "What's this based on?" })).toHaveAttribute(
      'href',
      '/sources#E1',
    );
  });

  it('shows the overthinking section and links both E5 and E6', () => {
    renderWhy('overthinking');
    expect(screen.getByText(/worry window on how long people worried/)).toBeInTheDocument();
    expect(screen.getByText(/mostly with women and had no long-term follow-up/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: "What's this based on?" })).toHaveAttribute(
      'href',
      '/sources#E5',
    );
    expect(screen.getByRole('link', { name: 'E6' })).toHaveAttribute('href', '/sources#E6');
  });

  it('offers continue and skip links to Done', () => {
    renderWhy('stage');
    expect(screen.getByRole('link', { name: 'Continue to Done' })).toHaveAttribute(
      'href',
      '/path/stage/done',
    );
    expect(screen.getByRole('link', { name: 'Skip to Done' })).toHaveAttribute(
      'href',
      '/path/stage/done',
    );
    expect(screen.getByRole('link', { name: 'Back to practice' })).toHaveAttribute(
      'href',
      '/path/stage/practice',
    );
  });

  it('shows a still brain when WebGL is not available and keeps all controls working', () => {
    const view = renderWhy('stage');
    const still = view.container.querySelector('[data-visual="still"]');
    expect(still).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Help' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Continue to Done' })).toBeInTheDocument();
  });
});
