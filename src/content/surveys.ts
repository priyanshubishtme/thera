export interface SurveyBar {
  label: string;
  value: number;
}

export interface Survey {
  id: string;
  title: string;
  who: string;
  year: string;
  sampleSize: string;
  bars: SurveyBar[];
  sourceTitle: string;
  url: string;
  note: string;
}

export interface TextStat {
  id: string;
  text: string;
  who: string;
  year: string;
  sourceTitle: string;
  url: string;
  note: string;
}

/**
 * One survey per chart. Never combine or average different surveys.
 * Values stay exactly as reported in the sources.
 */
export const SURVEYS: Survey[] = [
  {
    id: 'surveys-1',
    title: 'College students and speaking openly',
    who: 'College students (QS I-GAUGE survey)',
    year: 'Reported December 2026',
    sampleSize: 'Not reported',
    bars: [
      { label: 'Ask and share openly', value: 47 },
      { label: 'Adjust to the setting', value: 25 },
      { label: 'Hold back or stay silent', value: 28 },
    ],
    sourceTitle: 'ETV Bharat report on the QS I-GAUGE survey',
    url: 'https://www.etvbharat.com/en/bharat/fear-of-scolding-ridicule-keeps-students-from-speaking-up-in-classrooms-according-to-the-survey-enn26121905432',
    note: 'Values are percentages. A news report of a survey; method and sample size were not reported.',
  },
  {
    id: 'surveys-2',
    title: 'Some reasons for not asking in class',
    who: 'One university study',
    year: 'Survey responses',
    sampleSize: '137 survey responses',
    bars: [
      { label: 'Scared of a dumb question', value: 26.5 },
      { label: 'Fear of public speaking', value: 22 },
      { label: 'Trouble phrasing it', value: 12.1 },
    ],
    sourceTitle: 'arXiv paper on reasons for not asking',
    url: 'https://arxiv.org/pdf/1901.01061',
    note: 'Students could pick several reasons, and these are not all the reasons. The base of these percentages needs checking before the record is marked checked.',
  },
];

export const TEXT_STATS: TextStat[] = [
  {
    id: 'survey-stat-3',
    text: '63.9% of 1,135 undergraduates in Brazil reported fear of public speaking.',
    who: 'Undergraduates in Brazil',
    year: 'Published 2017',
    sourceTitle: 'PubMed record',
    url: 'https://pubmed.ncbi.nlm.nih.gov/26898522/',
    note: 'One study in Brazil. This is a text statistic, not a chart.',
  },
  {
    id: 'survey-stat-4',
    text: 'Among college students in nine Indian states, 33.6% had moderate to severe depressive symptoms and 23.2% had anxiety symptoms, as cited by a later paper.',
    who: 'College students in nine Indian states',
    year: 'As cited in a later paper',
    sourceTitle: 'PMC paper that cites the original',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13026195/',
    note: 'This is cited by a later paper. Trace the original before launch.',
  },
];
