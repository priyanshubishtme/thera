import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { existsSync, readFileSync } from 'node:fs';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nightHour } from '../src/visuals/MoonStory';
import { App } from '../src/app/App';
import { STORIES } from '../src/content/stories';
import { STORY_TIMELINES } from '../src/content/storyTimeline';
beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('mt:v1:age-ok', 'true');
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.useRealTimers(); });
function open(path = 'stage') {
  const view = render(<MemoryRouter initialEntries={[`/path/${path}/story`]}><App /></MemoryRouter>);
  return view.container.querySelector('audio')!;
}
describe('continuous local narration', () => {
  it('uses the local hour and lets a visitor set motion separately from speech', () => {
    expect([5,6,18,19].map(nightHour)).toEqual([true,false,false,true]);
    open('overthinking');
    expect(document.querySelector('[data-light="moon"]')).not.toBeNull();
    fireEvent.click(screen.getByRole('button',{name:'Lift me up'}));
    expect(document.querySelector('[data-tone="bright"]')).not.toBeNull();
    fireEvent.click(screen.getByRole('button',{name:'Slow down'}));
    expect(document.querySelector('[data-tone="settle"]')).not.toBeNull();
    expect(screen.getByLabelText('Playback speed')).toHaveValue('1');
  });
  it('plays from the picture and keeps the selected reading speed across voice changes', () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
    const audio = open();
    fireEvent.change(screen.getByLabelText('Playback speed'), {target:{value:'0.85'}});
    fireEvent.click(screen.getByRole('button', {name:'Play illustrated scene'}));
    expect(screen.getByRole('button', {name:'Pause story'})).toBeVisible();
    fireEvent.change(screen.getByLabelText('Narration voice'),{target:{value:'female'}});
    fireEvent.loadedMetadata(audio);
    expect(audio.playbackRate).toBe(0.85);
  });
  it('accepts a delayed first playback update after seeking', () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
    const audio = open();
    fireEvent.change(screen.getByRole('slider'), { target: { value: '9' } });
    fireEvent.click(screen.getByRole('button', { name: 'Play story' }));
    audio.currentTime = 13;
    fireEvent.timeUpdate(audio);
    expect(screen.getByRole('slider')).toHaveValue('13');
  });
  it('waits for a gesture, starts muted, follows media time, completes and replays', async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
    const audio = open();
    expect(play).not.toHaveBeenCalled();
    expect(audio.muted).toBe(true);
    expect(screen.getByText(/Press Play to begin/)).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Play story' }));
    expect(screen.queryByText(/Press Play to begin/)).not.toBeInTheDocument();
    expect(play).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'Pause story' })).toBeInTheDocument();
    audio.currentTime = 18.5;
    fireEvent.timeUpdate(audio);
    expect(screen.getByText('Scene 4 of 6')).toBeInTheDocument();
    expect(screen.getByRole('slider')).toHaveValue('18.5');
    expect(audio.src).toContain('/audio/male/stage-complete.mp3');
    fireEvent.ended(audio);
    expect(screen.getByRole('status')).toHaveTextContent('Story complete');
    fireEvent.click(screen.getByRole('button', { name: 'Replay story' }));
    expect(audio.currentTime).toBe(0);
    expect(screen.getByText('Scene 1 of 6')).toBeInTheDocument();
    await act(async () => {});
  });
  it('unmutes without losing position and pauses for Help and background tabs', async () => {
    const audio = open('ask');
    fireEvent.click(screen.getByRole('button', { name: 'Play story' }));
    fireEvent.change(screen.getByRole('slider'), { target: { value: '16' } });
    fireEvent.click(screen.getByRole('button', { name: 'Turn sound on' }));
    expect(audio.muted).toBe(false);
    expect(audio.currentTime).toBe(16);
    fireEvent.click(screen.getByRole('button', { name: 'Help' }));
    expect(screen.getByRole('button', { name: 'Play story' })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: 'Play story' }));
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    fireEvent(document, new Event('visibilitychange'));
    hidden.mockReturnValue(false);
    fireEvent(document, new Event('visibilitychange'));
    expect(screen.getByRole('button', { name: 'Play story' })).toBeInTheDocument();
    await act(async () => {});
  });
  it.each(['stage', 'ask', 'overthinking'])('preserves %s time when switching voices and seeking chapters', async path => {
    const audio = open(path);
    fireEvent.change(screen.getByRole('slider'), { target: { value: '9' } });
    fireEvent.click(screen.getByRole('button', { name: 'Play story' }));
    fireEvent.change(screen.getByLabelText('Narration voice'), { target: { value: 'female' } });
    expect(audio.getAttribute('src')).toBe(`/audio/female/${path}-complete.mp3`);
    expect(screen.getByRole('button', { name: 'Play story' })).toBeInTheDocument();
    audio.currentTime = 0; fireEvent.timeUpdate(audio);
    expect(screen.getByRole('slider')).toHaveValue('9');
    fireEvent.loadedMetadata(audio);
    expect(audio.currentTime).toBe(9);
    fireEvent.click(screen.getByText('Jump to a scene'));
    fireEvent.click(screen.getByRole('button', { name: /Go to scene 6:/ }));
    expect(screen.getByText('Scene 6 of 6')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next scene' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Previous scene' }));
    expect(screen.getByText('Scene 5 of 6')).toBeInTheDocument();
    await act(async () => {});
  });
  it('runs captions to completion if audio fails, and supports retry', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockRejectedValueOnce(new Error('blocked')).mockResolvedValue();
    window.localStorage.setItem('mt:v1:settings', JSON.stringify({ sound: true, captions: false }));
    open();
    fireEvent.click(screen.getByRole('button', { name: 'Play story' }));
    await act(async () => {});
    expect(screen.getByRole('status')).toHaveTextContent('Sound could not play');
    expect(screen.getAllByText(STORIES.stage.scenes[0].caption).length).toBe(2);
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    fireEvent.click(screen.getByRole('button', { name: 'Pause story' }));
    fireEvent.click(screen.getByRole('button', { name: 'Play story' }));
    // Force a source error, so fallback is independent of a playback promise.
    await act(async () => {});
    fireEvent.error(document.querySelector('audio')!);
    await act(async () => { await vi.advanceTimersByTimeAsync(5000); });
    expect(screen.getByText('Scene 1 of 6')).toBeInTheDocument();
    await act(async () => { await vi.advanceTimersByTimeAsync(1250); });
    expect(screen.getByText('Scene 2 of 6')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Retry audio' }));
    await act(async () => {});
    expect(screen.queryByText(/Sound could not play/)).not.toBeInTheDocument();
    fireEvent.error(document.querySelector('audio')!);
    await act(async () => { await vi.advanceTimersByTimeAsync(40000); });
    expect(screen.getByRole('button', { name: 'Replay story' })).toBeInTheDocument();
  });
  it('bundles both complete tracks, original clips and matching caption scripts', () => {
    const script = readFileSync('src/assets/captions/story-script.en.md', 'utf8');
    for (const story of Object.values(STORIES)) {
      const timing = STORY_TIMELINES[story.pathId];
      expect(timing.starts).toHaveLength(story.scenes.length);
      for (const voice of ['male', 'female']) {
        expect(existsSync(`public/audio/${voice}/${story.pathId}-complete.mp3`)).toBe(true);
        story.scenes.forEach((scene, i) => {
          const seconds = (timing.starts[i + 1] ?? timing.duration) - timing.starts[i];
          const label = '### Scene ' + (i + 1) + ' — `' + scene.id + '.mp3` (' + seconds + ' s)';
          expect(script.replace(/\r\n/g, '\n')).toContain(label + '\n"' + scene.caption + '"');
          expect(existsSync(`public/audio/${voice}/${scene.id}.mp3`)).toBe(true);
          expect(seconds).toBeGreaterThan(0);
          expect(seconds).toBeLessThanOrEqual(22);
        });
      }
    }
  });
});
