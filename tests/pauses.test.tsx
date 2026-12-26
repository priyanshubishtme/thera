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
it('matches patterns without scores', () => {
  open('/path/ask/exercise');
  click('River patterns');
  fireEvent.click(screen.getByRole('button',{name:'Leaf'}));
  fireEvent.click(screen.getByRole('button',{name:'Moon'}));
  fireEvent.click(screen.getByRole('button',{name:'Leaf'}));
  expect(screen.getByText('Pattern complete')).toBeVisible();
});
