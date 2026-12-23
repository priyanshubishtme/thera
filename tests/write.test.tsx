import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/app/App';
import { copy } from '../src/content/copy.en';
import { STORAGE_KEYS } from '../src/lib/storage';

function renderWrite(pathId = 'stage') {
  return render(
    <MemoryRouter initialEntries={[`/path/${pathId}/write`]}>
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

describe('private writing', () => {
  it('shows the prompt, required privacy wording and helpline', () => {
    renderWrite('stage');
    expect(screen.getByRole('heading', { name: 'Your space to reflect' })).toBeInTheDocument();
    expect(
      screen.getByLabelText('What did you want to say when your mind went blank?'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Saved only on this device. Anyone who uses this device can see it.'),
    ).toBeInTheDocument();
    expect(screen.getByText('Thinking about harming yourself? Call 14416.')).toBeInTheDocument();
    expect(screen.getByText('0 / 1000')).toBeInTheDocument();
    expect(screen.getByText('Step 2 of 5: Private writing')).toBeInTheDocument();
    expect(screen.queryByText('No one else can see this')).not.toBeInTheDocument();
  });

  it('shows each path its own prompt', () => {
    const ask = renderWrite('ask');
    expect(screen.getByLabelText(copy.write.prompts.ask)).toBeInTheDocument();
    ask.unmount();
    renderWrite('overthinking');
    expect(screen.getByLabelText(copy.write.prompts.overthinking)).toBeInTheDocument();
  });

  it('autosaves, survives refresh, clears after confirmation, and sends no network request', async () => {
    const fetchSpy = vi.spyOn(window, 'fetch').mockImplementation(() => {
      throw new Error('network request must not happen');
    });
    const openSpy = vi.spyOn(XMLHttpRequest.prototype, 'open');
    const sendSpy = vi.spyOn(XMLHttpRequest.prototype, 'send');
    const beaconSpy =
      typeof navigator.sendBeacon === 'function'
        ? vi.spyOn(navigator, 'sendBeacon').mockImplementation(() => {
            throw new Error('beacon must not happen');
          })
        : null;

    const user = userEvent.setup();
    const view = renderWrite('stage');
    const textarea = screen.getByLabelText(copy.write.prompts.stage);

    await user.type(textarea, 'My first line');
    expect(textarea).toHaveValue('My first line');
    expect(screen.getByText('13 / 1000')).toBeInTheDocument();
    expect(await screen.findByText('Saved')).toBeInTheDocument();
    expect(window.localStorage.getItem(STORAGE_KEYS.writing('stage'))).toBe('My first line');

    // Simulated refresh: unmount and render again from saved device data.
    view.unmount();
    const refreshed = renderWrite('stage');
    expect(screen.getByLabelText(copy.write.prompts.stage)).toHaveValue('My first line');

    // Clear needs an in-page confirmation.
    await user.click(screen.getByRole('button', { name: 'Clear and start over' }));
    expect(screen.getByText('Clear your writing?')).toBeInTheDocument();
    expect(window.localStorage.getItem(STORAGE_KEYS.writing('stage'))).toBe('My first line');

    await user.click(screen.getByRole('button', { name: 'Keep my writing' }));
    expect(screen.getByLabelText(copy.write.prompts.stage)).toHaveValue('My first line');

    await user.click(screen.getByRole('button', { name: 'Clear and start over' }));
    await user.click(screen.getByRole('button', { name: 'Yes, clear it' }));
    expect(screen.getByLabelText(copy.write.prompts.stage)).toHaveValue('');
    expect(window.localStorage.getItem(STORAGE_KEYS.writing('stage'))).toBeNull();
    expect(screen.getByText('0 / 1000')).toBeInTheDocument();
    refreshed.unmount();

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(openSpy).not.toHaveBeenCalled();
    expect(sendSpy).not.toHaveBeenCalled();
    if (beaconSpy) expect(beaconSpy).not.toHaveBeenCalled();
  });

  it('reports blocked deletion instead of claiming that a saved note was cleared', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(STORAGE_KEYS.writing('stage'), 'Sample note');
    renderWrite();
    vi.spyOn(Object.getPrototypeOf(window.localStorage), 'removeItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    await user.click(screen.getByRole('button', { name: 'Clear and start over' }));
    await user.click(screen.getByRole('button', { name: 'Yes, clear it' }));
    expect(screen.getByText(copy.write.clearFailed)).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveValue('Sample note');
  });

  it('still lets the person write when storage is blocked', async () => {
    vi.spyOn(Object.getPrototypeOf(window.localStorage), 'setItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    vi.spyOn(Object.getPrototypeOf(window.localStorage), 'getItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });

    const user = userEvent.setup();
    renderWrite('ask');
    // Storage cannot hold the age choice either, so accept it in memory.
    await user.click(screen.getByRole('button', { name: 'I am 18 or older' }));
    expect(
      screen.getByText(
        "This browser can't save. Your writing will be gone when you close the page.",
      ),
    ).toBeInTheDocument();

    const textarea = screen.getByLabelText(copy.write.prompts.ask);
    await user.type(textarea, 'Can I ask about the reading?');
    expect(textarea).toHaveValue('Can I ask about the reading?');
    expect(screen.getByText('Done writing')).toBeInTheDocument();
  });

  it('offers skip and done links to the exercise', () => {
    renderWrite('stage');
    expect(screen.getByRole('link', { name: 'Done writing' })).toHaveAttribute(
      'href',
      '/path/stage/exercise',
    );
    expect(screen.getByRole('link', { name: "I'll skip this" })).toHaveAttribute(
      'href',
      '/path/stage/exercise',
    );
  });
});
