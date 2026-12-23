import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/app/App';
import { BREATHING, EXERCISES } from '../src/content/exercises';

function renderExercise(pathId: string) {
  return render(
    <MemoryRouter initialEntries={[`/path/${pathId}/exercise`]}>
      <App />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('mt:v1:age-ok', 'true');
});

describe('exercise screen', () => {
  it('opens private writing from the exercise without losing checked steps', () => {
    renderExercise('ask');
    fireEvent.click(screen.getAllByRole('checkbox')[0]);
    fireEvent.click(screen.getByRole('link', { name: 'Write a private note' }));
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'A sample question' } });
    fireEvent.click(screen.getByRole('button', { name: 'Return to exercise' }));
    expect(screen.getAllByRole('checkbox')[0]).toBeChecked();
    expect(screen.getByText('A sample question')).not.toBeVisible();
    fireEvent.click(screen.getByText('Read your private writing'));
    expect(screen.getByText('A sample question')).toBeVisible();
  });

  it('runs the optional two-minute timer, pauses on Help, resumes and resets', () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    try {
      renderExercise('overthinking');
      const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
      const tick = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
      click('Start timer');
      tick(3000);
      expect(screen.getByRole('timer')).toHaveTextContent('1:57');
      click('Pause timer');
      tick(3000);
      expect(screen.getByRole('timer')).toHaveTextContent('1:57');
      click('Resume timer');
      click('Help');
      tick(5000);
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(screen.getByRole('timer')).toHaveTextContent('1:57');
      click('Resume timer');
      tick(117000);
      expect(screen.getByText(/Time is up/)).toBeInTheDocument();
      click('Reset');
      expect(screen.getByRole('timer')).toHaveTextContent('2:00');
    } finally {
      vi.useRealTimers();
    }
  });

  it('shows the stage exercise, note and evidence link', () => {
    renderExercise('stage');
    expect(screen.getByRole('heading', { name: 'Call it excitement' })).toBeInTheDocument();
    expect(screen.getByText('1 min')).toBeInTheDocument();
    expect(screen.getByText('Step 3 of 5: One exercise')).toBeInTheDocument();

    for (const step of EXERCISES.stage.steps) {
      expect(screen.getByText(step)).toBeInTheDocument();
    }
    expect(
      screen.getByText(
        'This may change how you feel before speaking. It has not been shown to stop your mind going blank.',
      ),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: "What's this based on?" })[0]).toHaveAttribute(
      'href',
      '/sources#E2',
    );
    expect(screen.getByRole('heading', { name: 'Slow breathing' })).toBeInTheDocument();
    expect(screen.queryByText('Unhook the thought')).not.toBeInTheDocument();
  });

  it('shows the ask exercise with its evidence link', () => {
    renderExercise('ask');
    expect(screen.getByRole('heading', { name: 'Let the worry come with you' })).toBeInTheDocument();
    expect(screen.getByText('3 min')).toBeInTheDocument();
    for (const step of EXERCISES.ask.steps) {
      expect(screen.getByText(step)).toBeInTheDocument();
    }
    expect(screen.getAllByRole('link', { name: "What's this based on?" })[0]).toHaveAttribute(
      'href',
      '/sources#E1',
    );
  });

  it('shows the overthinking exercise with optional card and both evidence links', () => {
    renderExercise('overthinking');
    expect(screen.getByRole('heading', { name: 'Worry window' })).toBeInTheDocument();
    for (const step of EXERCISES.overthinking.steps) {
      expect(screen.getByText(step)).toBeInTheDocument();
    }
    expect(screen.getByRole('heading', { name: 'Unhook the thought' })).toBeInTheDocument();
    expect(screen.getByText(/You can stop if it feels worse/)).toBeInTheDocument();

    const links = screen.getAllByRole('link', { name: "What's this based on?" });
    expect(links.map((link) => link.getAttribute('href'))).toContain('/sources#E5');
    expect(links.map((link) => link.getAttribute('href'))).toContain('/sources#E6');
    expect(links.map((link) => link.getAttribute('href'))).toContain('/sources#E7');
  });

  it('shows slow breathing steps and caution on every path', () => {
    renderExercise('stage');
    expect(screen.getByText('Breathe in through your nose.')).toBeInTheDocument();
    expect(screen.getByText('Take one small extra sip of air.')).toBeInTheDocument();
    expect(screen.getByText('Breathe out slowly through your mouth.')).toBeInTheDocument();
    expect(screen.getByText('Stop if you feel dizzy.')).toBeInTheDocument();
    expect(BREATHING.evidenceIds).toEqual(['E7']);
  });

  it('offers next and skip links to the practice ladder', () => {
    renderExercise('ask');
    expect(screen.getByRole('link', { name: 'Next: Practice ladder' })).toHaveAttribute(
      'href',
      '/path/ask/practice',
    );
    expect(screen.getByRole('link', { name: 'Skip to practice' })).toHaveAttribute(
      'href',
      '/path/ask/practice',
    );
  });
});
