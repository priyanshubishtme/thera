import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, it } from 'vitest';
import { App } from '../src/app/App';

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('mt:v1:age-ok','true');
});
function open(to: string) {
  return render(<MemoryRouter initialEntries={[to]}><App /></MemoryRouter>);
}
const click = (text:string) => fireEvent.click(screen.getByText(text));
it('keeps an unsaved draft separate from a saved note', () => {
  open('/path/ask/write');
  const note = screen.getByRole('textbox');
  fireEvent.change(note,{target:{value:'existing'}});
  click('Write without saving');
  fireEvent.change(note,{target:{value:'scratch'}});
  expect(JSON.stringify(localStorage)).not.toContain('scratch');
  click('Return to saved note');
  expect(note).toHaveValue('existing');
  click('Write without saving');
  expect(note).toHaveValue('scratch');
});
it('keeps exercise versions separate and summarises the selected one', () => {
  open('/path/ask/exercise');
  click('Little time');
  fireEvent.click(screen.getAllByRole('checkbox')[0]);
  click('No speaking');
  expect(screen.getAllByRole('checkbox')[0]).not.toBeChecked();
  click('Little time');
  expect(screen.getAllByRole('checkbox')[0]).toBeChecked();
  click('Finish here');
  expect(screen.getByText('1 of 2 exercise steps tried')).toBeVisible();
  expect(screen.getByText('One missing piece')).toBeVisible();
});
it('appends starters to the active draft without overwriting a note', () => {
  open('/path/stage/write');
  const box = screen.getByRole('textbox');
  fireEvent.change(box,{target:{value:'my saved note'}});
  click('Write without saving');
  fireEvent.change(box,{target:{value:'first'}});
  fireEvent.click(screen.getByRole('button',{name:/My first word/}));
  expect(box).toHaveValue('first\nMy first word could be ');
  expect(box).toHaveFocus();
  click('Return to saved note');
  expect(box).toHaveValue('my saved note');
});
it('supports focused steps, summary and the quick route', () => {
  open('/path/stage/exercise');
  click('One step at a time');
  fireEvent.click(screen.getByRole('checkbox'));
  click('Next instruction');
  expect(screen.getByText('Step 2 of 3')).toBeVisible();
  click('All instructions');
  expect(screen.getAllByRole('checkbox')[0]).toBeChecked();
  click('Finish here');
  expect(screen.getByText('1 of 3 exercise steps tried')).toBeVisible();
});
it('keeps chapters hidden until requested', () => {
  open('/path/ask/story');
  expect(screen.getByText('Jump to a scene')).toHaveAttribute('aria-expanded','false');
  expect(screen.queryByRole('button',{name:/Go to scene 2/})).toBeNull();
  click('Jump to a scene');
  expect(screen.getByRole('button',{name:/Go to scene 2/})).toBeVisible();
});
