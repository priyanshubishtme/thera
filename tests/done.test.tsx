import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/app/App';
import { saveRatingBefore, saveWriting, saveLadderTicks } from '../src/lib/progress';
import { STORAGE_KEYS } from '../src/lib/storage';

function renderDone(pathId = 'stage') {
  return render(
    <MemoryRouter initialEntries={[`/path/${pathId}/done`]}>
      <App />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('mt:v1:age-ok', 'true');
});

describe('done screen', () => {
  it('shows the after rating, saves it and shows before and now without judging', async () => {
    saveRatingBefore('stage', 7);
    const user = userEvent.setup();
    renderDone('stage');

    expect(screen.getByRole('heading', { name: 'Session summary' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'A moment to check in' })).toBeInTheDocument();
    expect(screen.getByText('Before: 7. Now: not rated.')).toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: '6' }));
    expect(screen.getByText('Before: 7. Now: 6.')).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEYS.rating('stage')) ?? '{}')).toEqual({
      before: 7,
      after: 6,
    });
    expect(
      screen.getByText('One number does not show progress or failure. Feelings change from day to day.'),
    ).toBeInTheDocument();
  });

  it('shows both as not rated when the person skipped both questions', () => {
    renderDone('ask');
    expect(screen.getByText('Before: not rated. Now: not rated.')).toBeInTheDocument();
  });

  it('offers a ladder step and another path', () => {
    renderDone('stage');
    expect(screen.getByRole('link', { name: 'Review my practice steps' })).toHaveAttribute(
      'href',
      '/path/stage/practice',
    );
    expect(screen.getByRole('link', { name: 'Back to all journeys' })).toHaveAttribute('href', '/#paths');
  });

  it('deletes every mt:v1 key after in-page confirmation', async () => {
    saveWriting('stage', 'private words');
    saveLadderTicks('stage', ['stage-easy']);
    saveRatingBefore('stage', 5);
    window.localStorage.setItem('mt:v1:settings', '{"sound":false,"captions":true,"reduceMotion":false}');
    window.localStorage.setItem('keep-me', 'safe');

    const user = userEvent.setup();
    renderDone('stage');

    await user.click(screen.getByRole('button', { name: 'Clear browser data' }));
    expect(screen.getByText('Clear data on this browser?')).toBeInTheDocument();
    // Nothing removed before the person confirms.
    expect(window.localStorage.getItem(STORAGE_KEYS.writing('stage'))).toBe('private words');

    await user.click(screen.getByRole('button', { name: 'Keep my data' }));
    expect(screen.queryByText('Clear data on this browser?')).not.toBeInTheDocument();
    expect(window.localStorage.getItem(STORAGE_KEYS.writing('stage'))).toBe('private words');

    await user.click(screen.getByRole('button', { name: 'Clear browser data' }));
    await user.click(screen.getByRole('button', { name: 'Yes, clear browser data' }));

    const remaining: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith('mt:v1:')) remaining.push(key);
    }
    expect(remaining).toEqual([]);
    expect(window.localStorage.getItem('keep-me')).toBe('safe');
    expect(screen.getByText('Your saved data was removed from this device.')).toBeInTheDocument();
    expect(screen.getByText('Before: not rated. Now: not rated.')).toBeInTheDocument();
  });
});
