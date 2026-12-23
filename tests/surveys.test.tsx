import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/app/App';
import { SURVEYS, TEXT_STATS } from '../src/content/surveys';

function renderSurveys() {
  return render(
    <MemoryRouter initialEntries={['/surveys']}>
      <App />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('mt:v1:age-ok', 'true');
});

describe('surveys page', () => {
  it('shows the lead, one chart per survey, and never combines surveys', () => {
    renderSurveys();
    expect(screen.getByRole('heading', { name: 'Surveys' })).toBeInTheDocument();
    expect(
      screen.getByText(
        'Each chart shows one survey on its own. We never combine or average different surveys.',
      ),
    ).toBeInTheDocument();

    const charts = screen.getAllByRole('img', { name: /^Bar chart:/ });
    expect(charts).toHaveLength(SURVEYS.length);
  });

  it('shows values on the bars, source details and a data table for each survey', () => {
    renderSurveys();
    for (const survey of SURVEYS) {
      const section = document.getElementById(survey.id) as HTMLElement;
      expect(section).not.toBeNull();

      const chart = within(section).getByRole('img', { name: /^Bar chart:/ });
      expect(chart.getAttribute('aria-label')).toContain(survey.bars[0].label);
      expect(chart.getAttribute('aria-label')).toContain(String(survey.bars[0].value));

      for (const bar of survey.bars) {
        expect(within(section).getByText(bar.label, { selector: 'text' })).toBeInTheDocument();
        expect(
          within(section).getByText(`${bar.value}%`, { selector: 'text' }),
        ).toBeInTheDocument();
        // Screen-reader table row
        expect(within(section).getByRole('rowheader', { name: bar.label })).toBeInTheDocument();
      }

      const table = within(section).getByRole('table');
      expect(within(table).getByRole('columnheader', { name: 'Answer' })).toBeInTheDocument();
      expect(within(table).getByRole('columnheader', { name: 'Value' })).toBeInTheDocument();
      expect(within(section).getByText(survey.sampleSize)).toBeInTheDocument();
      expect(within(section).getByText(survey.who)).toBeInTheDocument();
      expect(within(section).getByText(survey.year)).toBeInTheDocument();

      const source = within(section).getByRole('link', { name: new RegExp(survey.sourceTitle) });
      expect(source).toHaveAttribute('href', survey.url);
      expect(source).toHaveAttribute('target', '_blank');
      expect(source).toHaveAttribute('rel', 'noopener noreferrer');
      expect(within(section).getByText(survey.note)).toBeInTheDocument();
    }
  });

  it('shows the two single text statistics with their sources and notes', () => {
    renderSurveys();
    expect(screen.getByRole('heading', { name: 'Single statistics' })).toBeInTheDocument();
    for (const stat of TEXT_STATS) {
      const card = document.getElementById(stat.id) as HTMLElement;
      expect(card).not.toBeNull();
      expect(within(card).getByText(stat.text)).toBeInTheDocument();
      expect(within(card).getByText(`${stat.who} · ${stat.year}`)).toBeInTheDocument();
      expect(within(card).getByText(stat.note)).toBeInTheDocument();
      const link = within(card).getByRole('link', { name: new RegExp(stat.sourceTitle) });
      expect(link).toHaveAttribute('href', stat.url);
    }
  });
});
