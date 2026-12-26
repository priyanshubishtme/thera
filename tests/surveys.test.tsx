import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/app/App';
import { SURVEYS } from '../src/content/surveys';
beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('mt:v1:age-ok', 'true');
});
function open() { return render(<MemoryRouter initialEntries={['/surveys']}><App /></MemoryRouter>); }
describe('survey context and charts', () => {
  it('combines topic, institution, year and location', () => {
    open();
    fireEvent.change(screen.getByLabelText('Search surveys'),{target:{value:'Karwar stress'}});
    fireEvent.change(screen.getByLabelText('Publication year'),{target:{value:'2018'}});
    expect(screen.getAllByRole('img')).toHaveLength(1);
    expect(screen.getByRole('img',{name:/33.8%/})).toBeVisible();
    fireEvent.click(screen.getByText('Reset filters'));
    expect(screen.getAllByRole('img')).toHaveLength(11);
  });
  it('shows participation separately and keeps the chosen location', () => {
    open();
    fireEvent.click(screen.getByText('Participation'));
    expect(screen.getAllByRole('img')).toHaveLength(3);
    expect(screen.getByRole('img',{name:/72.9%/})).toBeVisible();
    fireEvent.change(screen.getByLabelText('Filter by location'),{target:{value:'India'}});
    expect(screen.getByRole('img',{name:/98%/})).toBeVisible();
    fireEvent.click(screen.getByText('Findings'));
    expect(screen.getAllByRole('img')).toHaveLength(4);
  });
  it('shows individual sources, dates, denominators and accessible data', () => {
    open();
    expect(screen.getAllByRole('img', { name: /^Bar chart:/ })).toHaveLength(11);
    expect(screen.getByText(/unsuitable for ranking countries/)).toBeInTheDocument();
    for (const survey of SURVEYS) {
      const card = within(document.getElementById(survey.id)!);
      expect(card.getByText(survey.year)).toBeInTheDocument();
      expect(card.getByText(survey.sampleSize)).toBeInTheDocument();
      expect(card.getByText(survey.note)).toBeInTheDocument();
      expect(card.getByRole('link')).toHaveAttribute('href', survey.url);
      fireEvent.click(card.getByText('View data table'));
      const table = card.getByRole('table');
      for (const bar of survey.bars) {
        expect(within(table).getByRole('rowheader', { name: bar.label })).toBeInTheDocument();
        expect(within(table).getByText(bar.value + '%')).toBeInTheDocument();
      }
      const chart = card.getByRole('img', { name: /^Bar chart:/ });
      expect(within(chart).getByText('100%')).toBeInTheDocument();
    }
  });
  it('filters India independently and can return to all locations', () => {
    open();
    fireEvent.change(screen.getByLabelText('Filter by location'), { target: { value: 'India' } });
    expect(screen.getByRole('status')).toHaveTextContent('4 charts shown');
    expect(screen.getByRole('heading', { name: /India · Symptoms/ })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /United States ·/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getAllByText('Coverage and method')[0]);
    expect(screen.getByText(/Karnataka, Tamil Nadu/)).toBeVisible();
    fireEvent.change(screen.getByLabelText('Filter by location'), { target: { value: 'All locations' } });
    expect(screen.getByRole('status')).toHaveTextContent('11 charts shown');
  });
  it('keeps the cited India values and distinguishes a trial from survey prevalence', () => {
    expect(SURVEYS.find(item => item.id === 'india-students')?.bars.map(bar => bar.value)).toEqual([33.6, 23.2]);
    expect(SURVEYS.find(item => item.id === 'india-nmhs')?.bars.map(bar => bar.value)).toEqual([10.6, 13.7]);
    expect(SURVEYS.find(item => item.id === 'uk-mindfulness')?.kind).toBe('Randomised trial');
    for (const survey of SURVEYS) for (const bar of survey.bars) {
      expect(bar.value).toBeGreaterThanOrEqual(0);
      expect(bar.value).toBeLessThanOrEqual(100);
    }
  });
});
