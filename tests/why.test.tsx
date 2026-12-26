import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/app/App';
import { copy } from '../src/content/copy.en';
import { PATH_IDS } from '../src/content/paths';
beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('mt:v1:age-ok', 'true');
});
describe('path-specific research', () => {
  it.each(PATH_IDS)('explains only the %s exercise, includes limits and actionable examples', id => {
    const view = render(<MemoryRouter initialEntries={[`/path/${id}/why`]}><App /></MemoryRouter>);
    expect(screen.getByRole('heading', { name: 'Why this may help' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'What you practised' })).toBeInTheDocument();
    expect(screen.getByText(copy.why.byPath[id].practised)).toBeInTheDocument();
    expect(screen.getByText(copy.why.byPath[id].limits)).toBeInTheDocument();
    const links = screen.getAllByRole('link', { name: /Read source and review status/ }).map(link => link.getAttribute('href'));
    expect(links).toEqual(copy.why.byPath[id].evidenceIds.map(key => '/sources#' + key));
    for (const other of PATH_IDS.filter(item => item !== id)) expect(screen.queryByText(copy.why.byPath[other].practised)).not.toBeInTheDocument();
    const reveal = screen.getByRole('button', { name: 'See a response you could try' });
    expect(reveal).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(reveal);
    expect(screen.getByText(/An example, not a rule/)).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Hide the alternative response' }));
    expect(screen.getByText(/An example, not a rule/)).not.toBeVisible();
    expect(screen.getByRole('link', { name: 'Review and finish' })).toHaveAttribute('href', `/path/${id}/done`);
    expect(screen.getByRole('link', { name: 'Try this exercise again' })).toHaveAttribute('href', `/path/${id}/exercise`);
    expect(view.container.querySelector('[data-visual="still"]')).not.toBeNull();
  });
});
