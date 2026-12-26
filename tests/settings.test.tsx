import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/app/App';
import { saveLadderTicks, saveRatingBefore, saveWriting } from '../src/lib/progress';
import { STORAGE_KEYS } from '../src/lib/storage';

function renderSettings() {
  return render(
    <MemoryRouter initialEntries={['/settings']}>
      <App />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('mt:v1:age-ok', 'true');
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('settings', () => {
  it('starts with sound off and captions on, and saves changes on the device', async () => {
    const user = userEvent.setup();
    const view = renderSettings();

    const sound = screen.getByRole('checkbox', { name: /Sound/ });
    const captions = screen.getByRole('checkbox', { name: /Captions/ });
    const motion = screen.getByRole('checkbox', { name: /Reduce motion/ });

    expect(sound).not.toBeChecked();
    expect(captions).toBeChecked();
    expect(motion).not.toBeChecked();

    await user.click(sound);
    await user.click(captions);
    await user.click(motion);

    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEYS.settings) ?? '{}')).toEqual({
      sound: true,
      captions: false,
      reduceMotion: true,
    });

    view.unmount();
    renderSettings();
    expect(screen.getByRole('checkbox', { name: /Sound/ })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: /Captions/ })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: /Reduce motion/ })).toBeChecked();
  });

  it('deletes every mt:v1 key after in-page confirmation', async () => {
    saveWriting('stage', 'private words');
    saveLadderTicks('stage', ['stage-easy']);
    saveRatingBefore('stage', 4);
    const user = userEvent.setup();
    renderSettings();

    await user.click(screen.getByRole('button', { name: 'Clear browser data' }));
    expect(screen.getByText('Clear data on this browser?')).toBeInTheDocument();
    expect(window.localStorage.getItem(STORAGE_KEYS.writing('stage'))).toBe('private words');

    await user.click(screen.getByRole('button', { name: 'Keep my data' }));
    expect(window.localStorage.getItem(STORAGE_KEYS.writing('stage'))).toBe('private words');

    await user.click(screen.getByRole('button', { name: 'Clear browser data' }));
    await user.click(screen.getByRole('button', { name: 'Yes, clear browser data' }));

    const remaining: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith('mt:v1:')) remaining.push(key);
    }
    expect(remaining).toEqual([]);
    expect(screen.getByText('Your saved data was removed from this device.')).toBeInTheDocument();
  });

  it('works when storage is blocked', async () => {
    window.localStorage.clear();
    vi.spyOn(Object.getPrototypeOf(window.localStorage), 'setItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    vi.spyOn(Object.getPrototypeOf(window.localStorage), 'getItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });

    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/settings']}>
        <App />
      </MemoryRouter>,
    );
    await user.click(screen.getByRole('button', { name: 'I am 18 or older' }));
    expect(
      screen.getByText(
        "This browser can't save. Your writing will be gone when you close the page.",
      ),
    ).toBeInTheDocument();

    const sound = screen.getByRole('checkbox', { name: /Sound/ });
    await user.click(sound);
    expect(sound).toBeChecked();
    expect(screen.getByRole('button', { name: 'Help' })).toBeInTheDocument();
  });
});
