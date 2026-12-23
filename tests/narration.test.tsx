import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { existsSync } from 'node:fs';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/app/App';
import { STORIES } from '../src/content/stories';

describe('story narration', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem('mt:v1:age-ok', 'true');
  });
  afterEach(() => vi.restoreAllMocks());

  it('provides an audio file for every scene', () => {
    for (const story of Object.values(STORIES)) {
      for (const scene of story.scenes) {
        expect(scene.audio).toMatch(/^\/audio\/.*\.mp3$/);
        expect(existsSync(`public${scene.audio}`)).toBe(true);
      }
    }
  });

  it('starts only after sound and play are enabled, and pauses with the story', async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    render(<MemoryRouter initialEntries={['/path/stage/story']}><App /></MemoryRouter>);
    expect(play).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Turn sound on' }));
    expect(play).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Play story' }));
    await waitFor(() => expect(play).toHaveBeenCalledTimes(1));
    fireEvent.click(screen.getByRole('button', { name: 'Pause story' }));
    expect(pause).toHaveBeenCalled();
  });

  it('shows captions when playback fails', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockRejectedValue(new Error('blocked'));
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    window.localStorage.setItem('mt:v1:settings', JSON.stringify({ sound: false, captions: false, reduceMotion: false }));
    render(<MemoryRouter initialEntries={['/path/stage/story']}><App /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: 'Turn sound on' }));
    fireEvent.click(screen.getByRole('button', { name: 'Play story' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Sound could not play');
    expect(screen.getAllByText(STORIES.stage.scenes[0].caption).length).toBeGreaterThan(0);
  });

  it('clears an audio failure when the story advances to a new scene', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play')
      .mockRejectedValueOnce(new Error('blocked'))
      .mockResolvedValue();
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    render(<MemoryRouter initialEntries={['/path/stage/story']}><App /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: 'Turn sound on' }));
    fireEvent.click(screen.getByRole('button', { name: 'Play story' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Sound could not play');
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    try {
      // Restart the timer after fake timers are installed.
      fireEvent.click(screen.getByRole('button', { name: 'Pause story' }));
      fireEvent.click(screen.getByRole('button', { name: 'Play story' }));
      await act(async () => { await vi.advanceTimersByTimeAsync(22000); });
      expect(screen.getByText('Scene 2 of 6')).toBeInTheDocument();
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});
