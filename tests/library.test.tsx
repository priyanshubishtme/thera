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
it('finds and saves resources and restores search after returning', () => {
  open('/search');
  fireEvent.change(screen.getByRole('searchbox'),{target:{value:'Toronto'}});
  click('Save resource');
  fireEvent.click(screen.getByRole('link',{name:/Toronto/}));
  fireEvent.click(screen.getByRole('button',{name:'Back'}));
  expect(screen.getByRole('searchbox')).toHaveValue('Toronto');
  click('Remove bookmark');
});
