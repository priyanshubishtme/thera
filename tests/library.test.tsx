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
it('offers a recent reading in history and returns to it', () => {
  open('/lessons');
  fireEvent.click(screen.getAllByText('Read and try')[0]);
  fireEvent.click(screen.getByRole('link',{name:'Home'}));
  fireEvent.click(screen.getByRole('link',{name:'My history'}));
  expect(screen.getByRole('link',{name:'Exam pressure'})).toHaveAttribute('href','/lessons#exam-pressure');
});
it('removes a single dated entry without removing its journey', () => {
  localStorage.setItem('mt:v1:history:stage',JSON.stringify([{date:'2025-01-01',score:2},{date:'2025-01-02',score:3}]));
  open('/history');
  fireEvent.click(screen.getByRole('button',{name:'Remove 2025-01-01 from Stage Freeze'}));
  expect(screen.getByText('3 / 10')).toBeVisible();
  expect(screen.queryByText('2 / 10')).toBeNull();
});
it('finds and saves resources and restores search after returning', () => {
  open('/search');
  fireEvent.change(screen.getByRole('searchbox'),{target:{value:'Toronto'}});
  click('Save resource');
  document.documentElement.scrollTop = 245;
  fireEvent.scroll(window);
  fireEvent.click(screen.getByRole('link',{name:/Toronto/}));
  fireEvent.click(screen.getByRole('button',{name:'Back'}));
  expect(document.documentElement.scrollTop).toBe(245);
  expect(screen.getByRole('searchbox')).toHaveValue('Toronto');
  click('Remove bookmark');
});

it('stores activity only on request and clears the saved copy', () => {
  const view=open('/path/ask/exercise');
  fireEvent.click(screen.getAllByRole('checkbox')[0]);
  expect(localStorage.getItem('mt:v1:activity')).toBeNull();
  fireEvent.click(screen.getByRole('link',{name:'Home'}));
  fireEvent.click(screen.getByRole('link',{name:'My history'}));
  expect(screen.getByText(/Exercise step tried/,{selector:'span'})).toBeVisible();
  click('Keep this history on this browser');
  const data=JSON.parse(localStorage.getItem('mt:v1:activity')!);
  expect(Object.keys(data[0]).sort()).toEqual(['at','id','kind']);
  view.unmount();
  open('/history');
  expect(screen.getByText(/Exercise step tried/,{selector:'span'})).toBeVisible();
  click('Keep this history on this browser');
  expect(localStorage.getItem('mt:v1:activity')).toBeNull();
});
