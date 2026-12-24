import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/app/App';
import { EVIDENCE } from '../src/content/evidence';

function renderSources(route = '/sources') {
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

describe('sources page', () => {
  it('shows the note, all records, cards with every field and status text', () => {
    renderSources();
    expect(screen.getByRole('heading', { name: 'Sources' })).toBeInTheDocument();
    expect(
      screen.getByText(
        'A study link shows where an idea comes from. It does not promise it will work for you.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(`Showing ${EVIDENCE.length} of ${EVIDENCE.length} records.`)).toBeInTheDocument();

    for (const record of EVIDENCE) {
      const card = document.getElementById(record.id);
      expect(card).not.toBeNull();
      expect(within(card as HTMLElement).getByText(record.activity)).toBeInTheDocument();
      expect(within(card as HTMLElement).getByText(record.finding)).toBeInTheDocument();
      expect(within(card as HTMLElement).getByText(record.limit)).toBeInTheDocument();
      expect(within(card as HTMLElement).getByText(record.sample)).toBeInTheDocument();
    }

    // E1 shows "Not yet checked" as both its status badge and its date field.
    expect(within(document.getElementById('E1') as HTMLElement).getAllByText('Not yet checked')).toHaveLength(2);
    expect(within(document.getElementById('E8') as HTMLElement).getAllByText('No study').length).toBeGreaterThan(0);
    expect(within(document.getElementById('E8') as HTMLElement).getByText('No study traced for this activity.')).toBeInTheDocument();
    expect(within(document.getElementById('E1') as HTMLElement).getByText('Not yet assigned')).toBeInTheDocument();
  });

  it('shows real study links with safe new-tab attributes', () => {
    renderSources();
    const card = document.getElementById('E2') as HTMLElement;
    const mainLink = within(card).getByRole('link', { name: /Read the study \(PubMed\)/ });
    expect(mainLink).toHaveAttribute('href', 'https://pubmed.ncbi.nlm.nih.gov/24364682/');
    expect(mainLink).toHaveAttribute('target', '_blank');
    expect(mainLink).toHaveAttribute('rel', 'noopener noreferrer');

    const replication = within(card).getByRole('link', { name: /Read the 2025 replication/ });
    expect(replication).toHaveAttribute('href', 'https://reference-global.com/article/10.58734/plc-2025-0011');
  });

  it('searches over activity, finding and path', async () => {
    const user = userEvent.setup();
    renderSources();
    const search = screen.getByLabelText('Search sources');

    await user.type(search, 'excited');
    expect(document.getElementById('E2')).not.toBeNull();
    expect(document.getElementById('E1')).toBeNull();
    expect(screen.getByText('Showing 1 of 10 records.')).toBeInTheDocument();

    await user.clear(search);
    await user.type(search, 'Stage Freeze');
    expect(document.getElementById('E2')).not.toBeNull();
    expect(document.getElementById('E3')).not.toBeNull();
    expect(document.getElementById('E1')).toBeNull();
  });

  it('filters by path and status, combines them, and clears', async () => {
    const user = userEvent.setup();
    renderSources();

    await user.selectOptions(screen.getByLabelText('Filter by path'), 'overthinking');
    expect(document.getElementById('E5')).not.toBeNull();
    expect(document.getElementById('E2')).toBeNull();
    expect(screen.getByText('Showing 8 of 10 records.')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Filter by status'), 'no-study');
    expect(document.getElementById('E8')).not.toBeNull();
    expect(screen.getByText('Showing 1 of 10 records.')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Search sources'), 'zzz');
    expect(screen.getByText('No records match your search.')).toBeInTheDocument();
    const clearButtons = screen.getAllByRole('button', { name: 'Clear filters' });
    await user.click(clearButtons[clearButtons.length - 1]);
    expect(screen.getByText('Showing 10 of 10 records.')).toBeInTheDocument();
    expect(screen.getByLabelText('Search sources')).toHaveValue('');
  });

  it('scrolls to and focuses the record from the URL hash', () => {
    renderSources('/sources#E5');
    expect(document.getElementById('E5')).toHaveFocus();
  });
});
