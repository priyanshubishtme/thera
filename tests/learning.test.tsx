import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, it } from 'vitest';
import { App } from '../src/app/App';
import { removeAllMtData } from '../src/lib/storage';

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('mt:v1:age-ok','true');
});
function open(to: string) {
  return render(<MemoryRouter initialEntries={[to]}><App /></MemoryRouter>);
}
it('offers direct practice and lessons from the homepage', () => {
  open('/');
  expect(screen.getByRole('link', { name: 'Practise Stage Freeze' })).toHaveAttribute('href','/path/stage/exercise');
  fireEvent.click(screen.getByRole('link', { name: 'Browse lessons' }));
  const search = screen.getByRole('searchbox');
  fireEvent.change(search,{target:{value:'deadline  exams'}});
  expect(screen.getByText('Exam pressure')).toBeVisible();
  expect(screen.queryByText('Feeling left out')).toBeNull();
  fireEvent.click(screen.getByText('Read and try'));
  expect(screen.getByRole('heading',{level:1})).toHaveTextContent('Exam pressure');
  fireEvent.click(screen.getByText('Open one practice question'));
  expect(screen.getByText(/clear place to begin/)).toBeVisible();
  fireEvent.click(screen.getByText('Try again'));
  expect(screen.queryByText(/clear place to begin/)).toBeNull();
  fireEvent.click(screen.getByRole('button',{name:'Back'}));
  expect(screen.getByRole('searchbox')).toHaveValue('deadline  exams');
});
it('matches study metadata in any order', () => {
  open('/sources');
  fireEvent.change(screen.getByLabelText('Search sources'),{target:{value:'2018 CAMBRIDGE'}});
  expect(document.getElementById('E10')).toBeTruthy();
  expect(document.getElementById('E1')).toBeNull();
});
it('keeps optional history across reloads and removes it with local data', () => {
  const view = open('/path/stage/done');
  fireEvent.click(screen.getByRole('radio',{name:'4'}));
  fireEvent.click(screen.getByText('Save check-in'));
  view.unmount();
  const history = open('/history');
  expect(screen.getByText('4 / 10')).toBeVisible();
  history.unmount();
  removeAllMtData();
  localStorage.setItem('mt:v1:age-ok','true');
  open('/history');
  expect(screen.queryByText('4 / 10')).toBeNull();
});
it('can finish directly after the main exercise', () => {
  open('/path/ask/exercise');
  expect(screen.getByRole('link',{name:'Finish here'})).toHaveAttribute('href','/path/ask/done');
});

it('runs guided steps inside the selected lesson and preserves the answer', () => {
  open('/lessons/exam-pressure');
  fireEvent.click(screen.getByText('Open one practice question'));
  fireEvent.click(screen.getByText('Try a guided exercise'));
  fireEvent.click(screen.getByText('Next step'));
  fireEvent.click(screen.getByText('Close exercise'));
  fireEvent.click(screen.getByText('Try a guided exercise'));
  expect(screen.getByText('Step 2 of 3')).toBeVisible();
  fireEvent.click(screen.getByText('Next step'));
  fireEvent.click(screen.getByText('Finish exercise'));
  expect(screen.getByText('Exercise complete')).toBeVisible();
  expect(screen.getByText(/clear place to begin/)).toBeVisible();
  expect(screen.getByRole('heading',{level:1})).toHaveTextContent('Exam pressure');
});
