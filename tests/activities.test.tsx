import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, it } from 'vitest';
import { App } from '../src/app/App';
beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('mt:v1:age-ok', 'true');
});
function open(route: string) { render(<MemoryRouter initialEntries={[route]}><App /></MemoryRouter>); }
it('dismisses mobile navigation with Escape and restores focus', () => {
  open('/');
  const menu = screen.getByLabelText('Menu');
  fireEvent.click(menu);
  const nav = screen.getByRole('navigation', { name: 'Mobile navigation' });
  expect(nav).toBeVisible();
  fireEvent.keyDown(within(nav).getAllByRole('link')[0], { key: 'Escape' });
  expect(nav).not.toBeVisible();
  expect(menu).toHaveFocus();
});
it('colours, recolours, undoes and clears petals without a score, preserving the visit', () => {
  open('/path/ask/exercise');
  fireEvent.click(screen.getByText('Colour pause'));
  fireEvent.click(screen.getByRole('radio', { name: 'Peach' }));
  fireEvent.click(screen.getByRole('button', { name: 'Petal 1, unpainted' }));
  expect(screen.getByRole('button', { name: 'Petal 1, Peach' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('radio', { name: 'Teal' }));
  fireEvent.click(screen.getByRole('button', { name: 'Petal 1, Peach' }));
  fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
  expect(screen.getByRole('button', { name: 'Petal 1, Peach' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Clear garden' }));
  expect(screen.getByRole('button', { name: 'Petal 1, unpainted' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
  fireEvent.click(screen.getByRole('link', { name: 'Story' }));
  fireEvent.click(screen.getByRole('link', { name: 'Exercise' }));
  fireEvent.click(screen.getByText('Colour pause'));
  expect(screen.getByRole('button', { name: 'Petal 1, Peach' })).toBeInTheDocument();
  expect(document.querySelector('a[href="/sources#E9"]')).not.toBeNull();
});
it('finishes and restarts the attention activity, preserving its place across navigation', () => {
  open('/path/stage/exercise');
  fireEvent.click(screen.getByText('Notice your surroundings'));
  fireEvent.click(screen.getByRole('button', { name: 'Next moment' }));
  fireEvent.click(screen.getByRole('link', { name: 'Story' }));
  fireEvent.click(screen.getByRole('link', { name: 'Exercise' }));
  fireEvent.click(screen.getByText('Notice your surroundings'));
  expect(screen.getByText('Moment 2 of 3')).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Next moment' }));
  fireEvent.click(screen.getByRole('button', { name: 'Finish this pause' }));
  expect(screen.getByText('A pause, complete')).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Start again' }));
  expect(screen.getByText('Moment 1 of 3')).toBeVisible();
  expect(document.querySelector('a[href="/sources#E10"]')).not.toBeNull();
});
it('updates the visual difficulty meter and offers an optional relevant starting point', () => {
  open('/path/overthinking');
  fireEvent.click(screen.getByRole('radio', { name: '7' }));
  expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '7');
  fireEvent.change(screen.getByLabelText('What would help most today?'), { target: { value: 'write' } });
  fireEvent.change(screen.getByLabelText('When does this tend to happen?'), { target: { value: 'after' } });
  expect(screen.getByRole('status')).toHaveTextContent('one remembered moment');
  fireEvent.click(screen.getByRole('link', { name: /Write a private note/ }));
  expect(screen.getByRole('textbox')).toHaveAccessibleDescription(/Describe one moment/);
});
it('keeps Back tied to the actual origin through the resources tabs', () => {
  open('/path/ask/exercise');
  fireEvent.click(screen.getAllByRole('link', { name: "What's this based on?" })[0]);
  fireEvent.click(within(screen.getByRole('navigation', { name: 'About and research' })).getByRole('link', { name: 'Survey charts' }));
  fireEvent.click(screen.getByRole('button', { name: 'Back' }));
  expect(screen.getByRole('heading', { name: 'Sources' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Back' }));
  expect(screen.getByRole('heading', { name: 'Let the worry come with you' })).toBeInTheDocument();
});
