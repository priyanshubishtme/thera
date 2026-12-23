import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/app/App';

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

describe('about page', () => {
  it('shows the disclaimer, what it is and is not, and links', () => {
    renderRoute('/about');
    expect(screen.getByRole('heading', { name: 'About Thera' })).toBeInTheDocument();
    expect(
      screen.getByText(
        'Thera offers self-help activities for adults. It is not therapy or medical care and does not diagnose or treat conditions. It is not an emergency service. If you are in immediate danger in India, call 112. For ongoing concerns, speak with a qualified professional.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'What this is' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'What this is not' })).toBeInTheDocument();
    expect(screen.getByText(/does not diagnose, treat, cure or heal/)).toBeInTheDocument();
    expect(screen.getByText(/no study tests this exact combination/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'See the study records' })).toHaveAttribute(
      'href',
      '/sources',
    );
    expect(screen.getByRole('link', { name: 'Read privacy and limits' })).toHaveAttribute(
      'href',
      '/privacy',
    );
  });
});

describe('privacy page', () => {
  it('explains on-device storage, limits and help numbers', () => {
    renderRoute('/privacy');
    expect(screen.getByRole('heading', { name: 'Privacy and limits' })).toBeInTheDocument();
    expect(screen.getByText(/no server, no account and no analytics/)).toBeInTheDocument();
    expect(
      screen.getByText('Saved only on this device. Anyone who uses this device can see it.'),
    ).toBeInTheDocument();
    expect(screen.getByText(/This removes every mt:v1: key/)).toBeInTheDocument();
    expect(screen.getByText(/It does not diagnose, treat, cure or heal any condition/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open settings' })).toHaveAttribute('href', '/settings');
    expect(screen.getByRole('link', { name: /Call 14416/ })).toHaveAttribute('href', 'tel:14416');
    expect(screen.getByRole('link', { name: /Call 1-800-891-4416/ })).toHaveAttribute(
      'href',
      'tel:18008914416',
    );
  });
});
