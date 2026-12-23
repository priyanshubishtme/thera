import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { existsSync, readFileSync } from 'node:fs';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/app/App';
import { STORIES } from '../src/content/stories';

describe('story narration', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem('mt:v1:age-ok', 'true');
  });
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('waits by default, follows the voice when requested, then replays from scene one', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    const view = render(<MemoryRouter initialEntries={['/path/stage/story']}><App /></MemoryRouter>);
    const audio = view.container.querySelector('audio')!;
    fireEvent.click(screen.getByRole('button', { name: 'Listen from start of scene' }));
    Object.defineProperty(audio, 'duration', { configurable: true, value: 3.4 });
    fireEvent.loadedMetadata(audio);
    expect(screen.getByRole('slider')).toHaveAttribute('max', '22');
    fireEvent.change(screen.getByLabelText('Scene timing'), { target: { value: 'voice' } });
    expect(screen.getByRole('slider')).toHaveAttribute('max', '4');
    fireEvent.change(screen.getByLabelText('Scene timing'), { target: { value: 'fixed' } });
    fireEvent.ended(audio);
    expect(screen.getByText('Scene 1 of 6')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Scene timing'), { target: { value: 'voice' } });
    for (let i = 2; i <= 6; i++) {
      expect(screen.getByText(`Scene ${i} of 6`)).toBeInTheDocument();
      expect(audio).toHaveAttribute('src', `/audio/male/stage-${i}.mp3`);
      fireEvent.ended(audio);
    }
    expect(screen.getByRole('status')).toHaveTextContent('Story complete');
    fireEvent.click(screen.getByRole('button', { name: 'Replay story' }));
    expect(screen.getByText('Scene 1 of 6')).toBeInTheDocument();
    expect(screen.getByRole('slider')).toHaveValue('0');
    await act(async () => {});
  });

  it('starts the line when sound is enabled late and pauses for Help and a hidden tab', async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    const view = render(<MemoryRouter initialEntries={['/path/ask/story']}><App /></MemoryRouter>);
    const audio = view.container.querySelector('audio')!;
    Object.defineProperty(audio, 'duration', { configurable: true, value: 4 });
    fireEvent.click(screen.getByRole('button', { name: 'Play story' }));
    fireEvent.change(screen.getByRole('slider'), { target: { value: '16' } });
    fireEvent.click(screen.getByRole('button', { name: 'Turn sound on' }));
    expect(play).toHaveBeenCalledOnce();
    expect(audio.currentTime).toBe(0);
    fireEvent.click(screen.getByRole('button', { name: 'Help' }));
    expect(pause).toHaveBeenCalledOnce();
    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: 'Play story' }));
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    fireEvent(document, new Event('visibilitychange'));
    hidden.mockReturnValue(false);
    fireEvent(document, new Event('visibilitychange'));
    expect(screen.getByRole('button', { name: 'Play story' })).toBeInTheDocument();
    expect(pause).toHaveBeenCalledTimes(2);
    expect(play).toHaveBeenCalledTimes(2);
  });

  it('provides an audio file for every scene', () => {
    const script = readFileSync('src/assets/captions/story-script.en.md', 'utf8');
    const captions = new Map(Array.from(script.matchAll(/### Scene \d+ — `([^`]+)\.mp3` \(22 s\)\s*\r?\n"(.*?)"/g),
      ([, id, caption]) => [id, caption]));
    for (const story of Object.values(STORIES)) {
      for (const scene of story.scenes) {
        expect(captions.get(scene.id)).toBe(scene.caption);
        for (const voice of ['male', 'female']) {
          expect(existsSync(`public/audio/${voice}/${scene.id}.mp3`)).toBe(true);
        }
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

  it('switches local narration voices and follows scene navigation', async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    const view = render(<MemoryRouter initialEntries={['/path/stage/story']}><App /></MemoryRouter>);
    const audio = view.container.querySelector('audio')!;
    expect(audio.getAttribute('src')).toBe('/audio/male/stage-1.mp3');
    fireEvent.change(screen.getByLabelText('Narration voice'), { target: { value: 'female' } });
    expect(audio.getAttribute('src')).toBe('/audio/female/stage-1.mp3');
    expect(play).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Turn sound on' }));
    fireEvent.click(screen.getByRole('button', { name: 'Play story' }));
    await waitFor(() => expect(play).toHaveBeenCalled());
    fireEvent.click(screen.getByRole('button', { name: 'Next scene' }));
    expect(audio.getAttribute('src')).toBe('/audio/female/stage-2.mp3');
    fireEvent.change(screen.getByLabelText('Narration voice'), { target: { value: 'male' } });
    expect(audio.getAttribute('src')).toBe('/audio/male/stage-2.mp3');
  });

  it.each(['stage', 'ask', 'overthinking'])('offers both voices in the %s story', (path) => {
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    const view = render(<MemoryRouter initialEntries={[`/path/${path}/story`]}><App /></MemoryRouter>);
    const audio = view.container.querySelector('audio')!;
    expect(audio.getAttribute('src')).toBe(`/audio/male/${path}-1.mp3`);
    fireEvent.change(screen.getByLabelText('Narration voice'), { target: { value: 'female' } });
    expect(audio.getAttribute('src')).toBe(`/audio/female/${path}-1.mp3`);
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

  it('clears a previous failure when another voice is selected', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockRejectedValueOnce(new Error('blocked')).mockResolvedValue();
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    render(<MemoryRouter initialEntries={['/path/stage/story']}><App /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: 'Turn sound on' }));
    fireEvent.click(screen.getByRole('button', { name: 'Play story' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Sound could not play');
    fireEvent.change(screen.getByLabelText('Narration voice'), { target: { value: 'female' } });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('aligns a newly loaded voice with the selected scene position', () => {
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    const view = render(<MemoryRouter initialEntries={['/path/ask/story']}><App /></MemoryRouter>);
    const audio = view.container.querySelector('audio')!;
    Object.defineProperty(audio, 'duration', { configurable: true, value: 5 });
    fireEvent.change(screen.getByRole('slider', { name: 'Scene progress' }), { target: { value: '2' } });
    fireEvent.change(screen.getByLabelText('Narration voice'), { target: { value: 'female' } });
    audio.currentTime = 0;
    fireEvent.loadedMetadata(audio);
    expect(audio.currentTime).toBe(2);
    expect(audio.getAttribute('src')).toBe('/audio/female/ask-1.mp3');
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
