import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/app/App';
import { copy } from '../src/content/copy.en';
import { LADDERS } from '../src/content/ladders';
import { STORAGE_KEYS } from '../src/lib/storage';

function renderPractice(pathId: string) {
  return render(
    <MemoryRouter initialEntries={[`/path/${pathId}/practice`]}>
      <App />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('mt:v1:age-ok', 'true');
});

describe('practice ladder', () => {
  it('shows the ladder title, lead, levels and evidence link', () => {
    renderPractice('stage');
    expect(screen.getByRole('heading', { name: 'Small steps, your pace' })).toBeInTheDocument();
    expect(screen.getByText('Start wherever feels manageable.')).toBeInTheDocument();
    expect(screen.getByText('Easy')).toBeInTheDocument();
    expect(screen.getByText('Medium')).toBeInTheDocument();
    expect(screen.getByText('Bold')).toBeInTheDocument();
    expect(screen.getByText('Step 4 of 5: Practice ladder')).toBeInTheDocument();

    for (const step of LADDERS.stage.steps) {
      expect(screen.getByRole('heading', { name: step.title })).toBeInTheDocument();
      expect(screen.getByText(step.detail)).toBeInTheDocument();
    }

    expect(screen.getByRole('link', { name: "What's this based on?" })).toHaveAttribute(
      'href',
      '/sources#E4',
    );
    expect(
      screen.getByText(
        'No score, no streak. Tick a step only if you did it. Unticked steps are not a failure.',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/percent|score:|streak:/i)).not.toBeInTheDocument();
  });

  it('shows a separate ladder for each path', () => {
    const view = renderPractice('ask');
    expect(screen.getByRole('heading', { name: 'Ask one question in class' })).toBeInTheDocument();
    view.unmount();
    renderPractice('overthinking');
    expect(
      screen.getByRole('heading', { name: 'Use the worry window once today' }),
    ).toBeInTheDocument();
  });

  it('saves ticked steps on the device and restores them after refresh', async () => {
    const user = userEvent.setup();
    const view = renderPractice('ask');

    const easy = screen.getByRole('checkbox', {
      name: `I did this: ${LADDERS.ask.steps[0].title}`,
    });
    const bold = screen.getByRole('checkbox', {
      name: `I did this: ${LADDERS.ask.steps[2].title}`,
    });
    expect(easy).not.toBeChecked();

    await user.click(easy);
    await user.click(bold);
    expect(easy).toBeChecked();
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEYS.ladder('ask')) ?? '[]')).toEqual([
      'ask-easy',
      'ask-bold',
    ]);

    view.unmount();
    renderPractice('ask');
    expect(
      screen.getByRole('checkbox', { name: `I did this: ${LADDERS.ask.steps[0].title}` }),
    ).toBeChecked();
    expect(
      screen.getByRole('checkbox', { name: `I did this: ${LADDERS.ask.steps[1].title}` }),
    ).not.toBeChecked();

    await user.click(
      screen.getByRole('checkbox', { name: `I did this: ${LADDERS.ask.steps[0].title}` }),
    );
    expect(
      JSON.parse(window.localStorage.getItem(STORAGE_KEYS.ladder('ask')) ?? '[]'),
    ).toEqual(['ask-bold']);
  });

  it('offers next and skip links to the Why step', () => {
    renderPractice('overthinking');
    expect(screen.getByRole('link', { name: 'Explore the research' })).toHaveAttribute(
      'href',
      '/path/overthinking/why',
    );
    expect(screen.getByRole('link', { name: 'Finish and reflect' })).toHaveAttribute(
      'href',
      '/path/overthinking/done',
    );
    expect(copy.practice.lead).toBe('Start wherever feels manageable.');
  });
});
