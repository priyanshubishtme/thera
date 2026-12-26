import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/app/App';
import { EXERCISES } from '../src/content/exercises';
import { LADDERS } from '../src/content/ladders';
import { copy } from '../src/content/copy.en';
import { PATH_IDS, PATHS } from '../src/content/paths';
import { STORIES } from '../src/content/stories';

function renderApp(route: string) {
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

afterEach(() => {
  vi.restoreAllMocks();
});

describe('full journey for each path', () => {
  for (const pathId of PATH_IDS) {
    const path = PATHS.find((item) => item.id === pathId)!;

    it(`connects the ${pathId} ending to an exercise and an optional plan`, async () => {
      const user = userEvent.setup();
      renderApp(`/path/${pathId}/story`);
      await user.click(screen.getByText('Jump to a scene'));
      await user.click(screen.getByRole('button', { name: /Go to scene 6:/ }));
      expect(screen.getByText('Scene 6 of 6')).toBeInTheDocument();
      expect(screen.getByText(copy.story.endings[pathId].moment)).toBeInTheDocument();
      expect(screen.getByText(copy.story.endings[pathId].example)).toBeInTheDocument();
      await user.click(screen.getByRole('link', { name: 'Go to exercise' }));
      expect(screen.getByRole('heading', { name: EXERCISES[pathId].title })).toBeInTheDocument();
      await user.click(screen.getByRole('link', { name: 'Practice' }));
      await user.click(screen.getAllByRole('button', { name: /Make this my next step/ })[1]);
      expect(screen.getAllByRole('checkbox')[1]).not.toBeChecked();
      await user.click(screen.getByRole('link', { name: 'Summary' }));
      expect(screen.getByRole('heading', { name: LADDERS[pathId].steps[1].title })).toBeInTheDocument();
    });

    it(`completes the ${pathId} path from home to Done`, async () => {
      const user = userEvent.setup();
      renderApp('/');

      await user.click(screen.getByRole('link', { name: new RegExp('^' + path.title) }));
      expect(screen.getByRole('heading', { name: "Here's what will happen" })).toBeInTheDocument();
      expect(screen.getByText(path.title)).toBeInTheDocument();

      await user.click(screen.getByRole('link', { name: 'Watch the story' }));
      expect(screen.getAllByText(STORIES[pathId].scenes[0].caption).length).toBeGreaterThan(0);

      await user.click(screen.getByRole('link', { name: 'Write a private note' }));
      expect(screen.getByRole('heading', { name: 'Your space to reflect' })).toBeInTheDocument();
      expect(screen.getByLabelText(copy.write.prompts[pathId])).toBeInTheDocument();

      await user.click(screen.getByRole('link', { name: 'Continue to exercise' }));
      expect(
        screen.getByRole('heading', { name: EXERCISES[pathId].title }),
      ).toBeInTheDocument();

      await user.click(screen.getByRole('link', { name: 'Choose a practice step' }));
      expect(screen.getByRole('heading', { name: 'Small steps, your pace' })).toBeInTheDocument();
      expect(
        screen.getByRole('heading', { name: LADDERS[pathId].steps[0].title }),
      ).toBeInTheDocument();

      await user.click(screen.getByRole('link', { name: 'Explore the research' }));
      expect(screen.getByRole('heading', { name: 'Why this may help' })).toBeInTheDocument();

      await user.click(screen.getByRole('link', { name: 'Review and finish' }));
      expect(screen.getByRole('heading', { name: 'Session summary' })).toBeInTheDocument();
    });
  }
});

describe('every step can be skipped', () => {
  it('skips story, writing, exercise, ladder and why', async () => {
    const user = userEvent.setup();
    renderApp('/path/stage');

    await user.click(screen.getByRole('link', { name: 'Go to exercise' }));
    expect(screen.getByRole('heading', { name: 'Call it excitement' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Choose a practice step' }));
    expect(screen.getByRole('heading', { name: 'Small steps, your pace' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Explore the research' }));
    expect(screen.getByRole('heading', { name: 'Why this may help' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Review and finish' }));
    expect(screen.getByRole('heading', { name: 'Session summary' })).toBeInTheDocument();
  });

  it('skips the story and writing from their own screens', async () => {
    const user = userEvent.setup();
    const first = renderApp('/path/ask/story');
    expect(screen.getByRole('button', { name: 'Play story' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Go to exercise' }));
    expect(screen.getByRole('heading', { name: 'Let the worry come with you' })).toBeInTheDocument();

    first.unmount();
    renderApp('/path/ask/write');
    await user.click(screen.getByRole('link', { name: "Continue to exercise" }));
    expect(screen.getByRole('heading', { name: 'Let the worry come with you' })).toBeInTheDocument();
  });

  it('lets the person skip both rating questions', async () => {
    const user = userEvent.setup();
    renderApp('/path/overthinking');
    await user.click(screen.getByRole('link', { name: 'Watch the story' }));
    await user.click(screen.getByRole('link', { name: 'Write a private note' }));
    await user.click(screen.getByRole('link', { name: 'Continue to exercise' }));
    await user.click(screen.getByRole('link', { name: 'Choose a practice step' }));
    await user.click(screen.getByRole('link', { name: 'Explore the research' }));
    await user.click(screen.getByRole('link', { name: 'Review and finish' }));
    expect(screen.getByText('Before: not rated. Now: not rated.')).toBeInTheDocument();
  });
});

describe('back buttons and story controls', () => {
  it('can resume from home, keeping each journey separate', async () => {
    const user = userEvent.setup();
    renderApp('/path/stage/story');
    await user.click(screen.getByRole('button', { name: 'Next scene' }));
    await user.click(screen.getByRole('link', { name: 'Home' }));
    await user.click(screen.getByRole('link', { name: /Resume Stage Freeze/ }));
    expect(screen.getByText('Scene 2 of 6')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Journey menu' }));
    await user.click(screen.getByRole('link', { name: 'Journey overview' }));
    await user.click(screen.getByRole('link', { name: 'All journeys' }));
    await user.click(screen.getByRole('link', { name: /^Overthinking/ }));
    await user.click(screen.getByRole('link', { name: /1. Watch the story/ }));
    expect(screen.getByText('Scene 1 of 6')).toBeInTheDocument();
  });

  it('jumps between activities and resumes each one on the same path', async () => {
    const user = userEvent.setup();
    renderApp('/path/stage/story');
    const progress = () => screen.getByRole('navigation', { name: 'Journey progress' });
    expect(progress().querySelector('[aria-current="step"]')).toHaveTextContent('Story');
    await user.click(screen.getByRole('button', { name: 'Next scene' }));
    await user.click(screen.getByRole('link', { name: 'Exercise' }));
    await user.click(screen.getAllByRole('checkbox')[1]);
    await user.click(screen.getByRole('link', { name: 'Story' }));
    expect(screen.getByText('Scene 2 of 6')).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Exercise' }));
    expect(screen.getAllByRole('checkbox')[1]).toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Journey menu' }));
    await user.click(screen.getByRole('link', { name: 'Journey overview' }));
    expect(screen.getByRole('link', { name: 'Watch the story' })).toHaveAttribute('href', '/path/stage/story');
  });

  it('returns to the path chooser and offers a way home from a deep link', async () => {
    const user = userEvent.setup();
    renderApp('/');
    await user.click(screen.getByRole('link', { name: 'Choose a path' }));
    expect(document.getElementById('paths')).toHaveFocus();
    await user.click(screen.getByRole('link', { name: new RegExp('^' + PATHS[0].title) }));
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(document.getElementById('paths')).toHaveFocus();
    await user.click(screen.getByRole('link', { name: new RegExp('^' + PATHS[0].title) }));
    await user.click(screen.getByRole('link', { name: /One exercise/ }));
    await user.click(screen.getByRole('link', { name: 'Home' }));
    expect(screen.getByRole('heading', { name: copy.home.headline })).toBeInTheDocument();
  });

  it('keeps checked steps across a source visit and clears them on deletion', async () => {
    const user = userEvent.setup();
    renderApp('/path/ask/exercise');
    const step = () => screen.getAllByRole('checkbox')[0];
    await user.click(step());
    await user.click(screen.getAllByRole('link', { name: copy.common.whatBasedOn })[0]);
    expect(document.activeElement?.tagName).toBe('ARTICLE');
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(step()).toBeChecked();
    await user.click(screen.getAllByRole('link', { name: 'Settings' })[0]);
    await user.click(screen.getByRole('button', { name: 'Clear browser data' }));
    await user.click(screen.getByRole('button', { name: 'Yes, clear browser data' }));
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(step()).not.toBeChecked();
  });

  it('restores a paused scene on Back but starts fresh on a new visit', async () => {
    const user = userEvent.setup();
    renderApp('/path/stage');
    await user.click(screen.getByRole('link', { name: 'Watch the story' }));
    await user.click(screen.getByRole('button', { name: 'Next scene' }));
    await user.selectOptions(screen.getByLabelText('Narration voice'), 'female');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '9' } });
    await user.click(screen.getByRole('button', { name: 'Play story' }));
    await user.click(screen.getAllByRole('link', { name: 'Settings' })[0]);
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByRole('button', { name: 'Play story' })).toBeInTheDocument();
    expect(screen.getByLabelText('Narration voice')).toHaveValue('female');
    expect(screen.getByText('Scene 2 of 6')).toBeInTheDocument();
    expect(screen.getByRole('slider')).toHaveValue('9');
    await user.click(screen.getByRole('button', { name: 'Back' }));
    await user.click(screen.getByRole('link', { name: 'Watch the story' }));
    expect(screen.getByText('Scene 1 of 6')).toBeInTheDocument();
    expect(screen.getByRole('slider')).toHaveValue('0');
  });

  it('returns to the overview after opening an exercise directly', async () => {
    const user = userEvent.setup();
    renderApp('/path/ask');
    await user.click(screen.getByRole('link', { name: /One exercise/ }));
    const step = screen.getAllByRole('checkbox')[0];
    await user.click(step);
    expect(step).toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByRole('link', { name: 'Watch the story' })).toBeInTheDocument();
  });

  it('goes back to the previous step', async () => {
    const user = userEvent.setup();
    renderApp('/path/stage/write');
    expect(screen.getByRole('heading', { name: 'Your space to reflect' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Back' }));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Play story' })).toBeInTheDocument(),
    );
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByRole('heading', { name: "Here's what will happen" })).toBeInTheDocument();
  });

  it('moves between scenes and synchronises captions to media time', async () => {
    renderApp('/path/stage/story');
    expect(screen.getByText('Scene 1 of 6')).toBeInTheDocument();
    expect(screen.getAllByText(STORIES.stage.scenes[0].caption).length).toBeGreaterThan(0);

    const audio = document.querySelector('audio')!;
    {
      fireEvent.click(screen.getByRole('button', { name: 'Play story' }));
      expect(screen.getByRole('button', { name: 'Pause story' })).toBeInTheDocument();

      await act(async () => {});
      audio.currentTime = 1;
      fireEvent.timeUpdate(audio);
      expect(screen.getByRole('slider')).toHaveValue('1');
      audio.currentTime = 6;
      fireEvent.timeUpdate(audio);
      expect(screen.getByText('Scene 2 of 6')).toBeInTheDocument();
      expect(screen.getAllByText(STORIES.stage.scenes[1].caption).length).toBeGreaterThan(0);

      fireEvent.click(screen.getByRole('button', { name: 'Next scene' }));
      expect(screen.getByText('Scene 3 of 6')).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: 'Previous scene' }));
      expect(screen.getByText('Scene 2 of 6')).toBeInTheDocument();

      expect(screen.queryByText('Story transcript')).toBeNull();
      expect(screen.getAllByText(/Go to scene 6/).length).toBeGreaterThan(0);
      expect(screen.getByRole('button', { name: /turn sound on/i })).toBeInTheDocument();
    }
  }, 15000);
});

describe('no third-party requests', () => {
  it('makes no network request while rendering any route or using writing', async () => {
    const fetchSpy = vi.spyOn(window, 'fetch').mockImplementation(() => {
      throw new Error('fetch must not be called');
    });
    const openSpy = vi.spyOn(XMLHttpRequest.prototype, 'open').mockImplementation(() => {
      throw new Error('XHR must not be called');
    });
    const sendSpy = vi.spyOn(XMLHttpRequest.prototype, 'send').mockImplementation(() => {
      throw new Error('XHR must not be called');
    });

    const routes = [
      '/',
      '/path/stage',
      '/path/stage/story',
      '/path/stage/write',
      '/path/stage/exercise',
      '/path/stage/practice',
      '/path/stage/why',
      '/path/stage/done',
      '/sources',
      '/sources#E1',
      '/surveys',
      '/about',
      '/privacy',
      '/settings',
      '/missing',
      '/path/unknown',
    ];

    for (const route of routes) {
      const view = renderApp(route);
      await waitFor(() => expect(view.container.querySelector('h1')).not.toBeNull());
      view.unmount();
    }

    const user = userEvent.setup();
    renderApp('/path/ask/write');
    await user.type(screen.getByLabelText(copy.write.prompts.ask), 'A private question');
    await screen.findByText('Saved');

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(openSpy).not.toHaveBeenCalled();
    expect(sendSpy).not.toHaveBeenCalled();
  }, 15000);
});
