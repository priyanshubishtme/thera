import {fireEvent,render,screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {App} from '../src/app/App';
import {getEntries,insight,journalKey} from '../src/lib/journal';
import {removeAllMtData} from '../src/lib/storage';

function open(path='/journal'){
  return render(<MemoryRouter initialEntries={[path]}><App/></MemoryRouter>);
}
const click=(name:string)=>fireEvent.click(screen.getByRole('button',{name}));
beforeEach(()=>{
  localStorage.clear();
  localStorage.setItem('mt:v1:age-ok','true');
});
afterEach(()=>vi.restoreAllMocks());

it('counts selected practices without sending or scoring text',()=>{
  const fetch=vi.spyOn(window,'fetch');
  const view=open();
  click('Empathy');
  click('Listening');
  click('Calm');
  fireEvent.change(screen.getByRole('textbox'),{target:{value:'A private note about a tense morning'}});
  click('Save entry');
  const entries=getEntries()!;
  expect(entries).toHaveLength(1);
  expect(insight(entries,7)).toMatchObject({days:1,empathy:1,moods:[{label:'Calm',count:1}],habits:[{label:'Listening',count:1}]});
  expect(insight([{...entries[0],day:'2001-01-01'}],30).count).toBe(0);
  view.unmount();
  open();
  fireEvent.click(screen.getByText(/· Empathy · Calm/));
  click('Edit entry');
  expect(screen.getByRole('textbox')).toHaveValue(entries[0].body);
  fireEvent.change(screen.getByRole('textbox'),{target:{value:'Updated reflection'}});
  click('Save changes');
  expect(getEntries()![0].body).toBe('Updated reflection');
  expect(fetch).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('link',{name:'Community diary'}));
  expect(screen.queryByText('Updated reflection')).toBeNull();
  expect(fetch).not.toHaveBeenCalled();
  removeAllMtData();
  expect(localStorage.getItem(journalKey)).toBeNull();
});
it('deletes one entry after confirmation',()=>{
  open();
  fireEvent.change(screen.getByRole('textbox'),{target:{value:'Test'}});
  click('Save entry');
  fireEvent.click(screen.getByText(/· My day/));
  click('Delete entry');
  expect(getEntries()).toHaveLength(1);
  click('Confirm deletion');
  expect(getEntries()).toHaveLength(0);
});
it('preserves another tab’s changes and keeps a draft on failure',()=>{
  open();
  fireEvent.change(screen.getByRole('textbox'),{target:{value:'Still here'}});
  localStorage.setItem(journalKey,'invalid');
  click('Save entry');
  expect(screen.getByRole('alert')).toHaveTextContent('Another tab');
  expect(screen.getByRole('textbox')).toHaveValue('Still here');
  expect(localStorage.getItem(journalKey)).toBe('invalid');
});
it('keeps the community closed until explicit confirmation',()=>{
  const fetch=vi.spyOn(window,'fetch');
  open('/community');
  expect(screen.getByRole('button',{name:'Open community diary'})).toBeDisabled();
  expect(fetch).not.toHaveBeenCalled();
});
