import { existsSync } from 'node:fs';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, it } from 'vitest';
import { App } from '../src/app/App';
import { filmPosition, scenes } from '../src/content/lessonScenes';
import { filmCuts } from '../src/content/filmCuts';
import { lessons } from '../src/content/lessons';
import { lessonTiming } from '../src/content/lessonTiming';
import { STORY_TIMELINES } from '../src/content/storyTimeline';

beforeEach(()=>{
  localStorage.clear();
  localStorage.setItem('mt:v1:age-ok','true');
});

it.each(lessons)('maps both voices to every shot boundary in $slug', lesson=>{
  const master=lessonTiming.female[lesson.slug];
  const cuts=filmCuts[lesson.slug];
  expect(cuts.length).toBeGreaterThanOrEqual(8);
  expect(cuts.length).toBeLessThanOrEqual(12);
  expect(existsSync('public/films/'+lesson.slug+'-shots.webp')).toBe(true);
  for(const cues of [master,lessonTiming.male[lesson.slug]]){
    expect(cues.length).toEqual(master.length);
    cues.forEach((cue,i)=>{
      const shot=filmPosition(cue,cues,master);
      expect(shot.seconds).toBeCloseTo(master[i],4);
      expect(shot.scale).toBeGreaterThan(0);
      if(i<cues.length-1){
        expect(cuts.some(start=>Math.abs(start-shot.seconds)<.022)).toBe(true);
        const next=cues[i+1];
        expect(filmPosition((cue+next)/2,cues,master).seconds).toBeCloseTo((master[i]+master[i+1])/2,4);
      }
    });
  }
  expect(scenes[lesson.slug].detail[0]).toBeLessThan(master.length-4);
});

it.each(Object.entries(STORY_TIMELINES))('changes the still for every chapter in %s', (path,timeline)=>{
  localStorage.setItem('mt:v1:settings',JSON.stringify({reduceMotion:true,sound:false,captions:true}));
  render(<MemoryRouter initialEntries={['/path/'+path+'/story']}><App/></MemoryRouter>);
  expect(filmCuts[path]).toHaveLength(12);
  expect(existsSync('public/films/'+path+'-shots.webp')).toBe(true);
  timeline.starts.forEach((_,i)=>{
    if(i)fireEvent.click(screen.getByRole('button',{name:'Next scene'}));
    expect(document.querySelector('.cinema [data-shot]')).toHaveAttribute('data-shot',String(2*i));
  });
});

it('lets a reader jump to the decision, practise privately and return to the story',()=>{
  render(<MemoryRouter initialEntries={['/lessons/request']}><App/></MemoryRouter>);
  const tabs=within(screen.getByRole('navigation',{name:'Film chapters'})).getAllByRole('button');
  fireEvent.click(tabs[2]);
  expect(tabs[2]).toHaveAttribute('aria-current','step');
  expect(document.querySelector('.film-subtitle')).toHaveTextContent('Which question identifies the missing step?');
  fireEvent.click(screen.getByRole('button',{name:'Try a guided exercise'}));
  const draft=screen.getByRole('textbox',{name:/Try a line/});
  fireEvent.change(draft,{target:{value:'My temporary example'}});
  for(const action of ['Next step','Next step','Finish exercise']){
    fireEvent.click(screen.getByRole('button',{name:action}));
  }
  expect(screen.getByRole('link',{name:/Watch the related story/})).toHaveAttribute('href','/path/ask/story');
  expect(JSON.stringify(localStorage)).not.toContain('My temporary example');
});
