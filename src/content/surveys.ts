export interface SurveyBar { label: string; value: number }
export interface Survey {
  published?: number;
  id: string;
  country: string;
  kind: 'Student survey' | 'Population survey' | 'Randomised trial';
  title: string;
  who: string;
  year: string;
  sampleSize: string;
  bars: SurveyBar[];
  sourceTitle: string;
  url: string;
  note: string;
  detail?: string;
  participation?: SurveyBar;
}
// One source and denominator per chart. Percent axes are always 0–100.
// Screen-positive symptoms, diagnoses and trial outcomes are different measures.
export const SURVEYS: Survey[] = [
  {
    id: 'karwar', country: 'India', kind: 'Student survey', published: 2018,
    title: 'Karnataka · Stress in the first year',
    who: 'First-year medical students at Karwar Institute of Medical Sciences',
    year: 'December 2016 · Published 2018', sampleSize: '121 students',
    bars: [{label: 'PSS-14 score above 28', value: 33.8}],
    sourceTitle: 'Rebello et al. · Karwar study', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6172897/',
    note: 'The threshold describes perceived stress in one class a few months into medical school. It cannot estimate a statewide rate.',
  },
  {
    id: 'puducherry', country: 'India', kind: 'Student survey', published: 2017,
    title: 'Puducherry · Depression screening',
    who: 'Medical students at one tertiary care institution in coastal South India',
    year: 'January 2012 to June 2013 · Published 2017', sampleSize: '444 students',
    bars: [{label: 'Mild range', value: 33.6}, {label: 'Moderate range', value: 13.5},
      {label: 'Severe or very severe', value: 1.4}],
    sourceTitle: 'Kumar et al. · Student study', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5810174/',
    note: 'Beck Depression Inventory score bands. The last bar combines two groups of three students each (6 of 444, rounded). The chart omits scores below 10. Screening alone cannot establish a diagnosis.',
  },
  {
    id: 'toronto', country: 'Canada', kind: 'Student survey', published: 2019,
    title: 'Toronto · Undergraduate experiences', who: 'Undergraduates at one university in Toronto, ages 19–54',
    year: 'January 2017 · Published 2019', sampleSize: '148 respondents',
    bars: [{label:'Depressive symptoms',value:39.5},{label:'Anxiety symptoms',value:23.8},{label:'Perceived stress',value:80.3}],
    sourceTitle:'Othman et al. · Toronto study', url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC6434867/',
    note:'Moderate to severe ranges on three different self-report scales. The groups can overlap. This small sample cannot represent all Canadian students.',
  },
  {
    id:'sydney', country:'Australia', kind:'Student survey', published:2022,
    title:'Sydney · Distress during the pandemic', who:'Domestic and international students at Macquarie University',
    year:'July to September 2020 · Published 2022', sampleSize:'105 survey participants. Item responses can differ.',
    bars:[{label:'High or very high distress',value:52.2}],
    sourceTitle:'Mihrshahi et al. · Macquarie survey', url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC9658209/',
    note:'The paper reports psychological distress during early pandemic disruptions. This is one university at a particular moment.',
  },
  {
    id:'germany', country:'Germany', kind:'Student survey', published:2021,
    title:'Germany · University life in lockdown', who:'University students surveyed during the first German lockdown',
    year:'First COVID-19 lockdown · Published 2021', sampleSize:'2,548 students',
    bars:[{label:'Depressive symptoms',value:35.9},{label:'Anxiety symptoms',value:27.7},{label:'High perceived stress',value:25.1}],
    sourceTitle:'Karing · University student survey', url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC8497174/',
    note:'The first two bars describe moderate to severe symptoms. High stress was measured separately. These overlapping categories cannot be added together.',
  },
  {
    id: 'india-students', published: 2025, country: 'India', kind: 'Student survey',
    title: 'India · Symptoms among college students',
    who: 'Students aged 18+ at 30 colleges across nine states',
    year: 'Data: February–September 2019 · Published online 2024; issue 2025',
    sampleSize: '8,542 respondents; 98% response rate',
    participation: { label: 'Survey response rate', value: 98 },
    bars: [{ label: 'Depressive symptoms', value: 33.6 }, { label: 'Anxiety symptoms', value: 23.2 }],
    sourceTitle: 'Cherian et al. · Original study',
    url: 'https://journals.sagepub.com/doi/10.1177/02537176241244775',
    note: 'Moderate-to-severe symptoms on PHQ-9 and GAD-7 screens, not diagnoses. The groups can overlap. Selected colleges are not a nationally representative student sample.',
    detail: 'Coverage: Karnataka, Tamil Nadu, Andhra Pradesh, Uttar Pradesh, Jharkhand, Tripura, Nagaland, Arunachal Pradesh and Meghalaya. Median age 19. An English questionnaire was completed in class before the pandemic. No all-India or state-by-state estimates are inferred here.',
  },
  {
    id: 'india-nmhs', published: 2017, country: 'India', kind: 'Population survey',
    title: 'India · Adult mental health, beyond campuses',
    who: 'Adults aged 18+ in households across 12 states; NMHS',
    year: 'Data: 2015–2016 · Survey review published 2017',
    sampleSize: '34,802 adults interviewed',
    bars: [{ label: 'Current mental morbidity', value: 10.6 }, { label: 'Lifetime mental morbidity', value: 13.7 }],
    sourceTitle: 'Murthy · National Mental Health Survey review',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5419008/',
    note: 'Weighted estimates reported in the survey review. Includes the assessed mental and substance-use disorders, excluding tobacco-use disorder. Different methods and ages from the college survey; these bars cannot be used to estimate student risk.',
    detail: 'Coverage: Assam, Chhattisgarh, Gujarat, Jharkhand, Kerala, Madhya Pradesh, Manipur, Punjab, Rajasthan, Tamil Nadu, Uttar Pradesh and West Bengal. Multistage household sampling and structured interviews. These are historical estimates, not a claim about current prevalence.',
  },
  {
    id: 'us-hms', published: 2024, country: 'United States', kind: 'Student survey',
    title: 'United States · Healthy Minds Study',
    who: 'Students at participating colleges and universities',
    year: 'Academic year 2023–2024 · Report published 2024',
    sampleSize: '104,729 respondents at 196 institutions',
    bars: [{ label: 'Depressive symptoms', value: 38 }, { label: 'Anxiety symptoms', value: 34 }],
    sourceTitle: 'Healthy Minds Network · National report, pages 4–6',
    url: 'https://healthymindsnetwork.org/wp-content/uploads/2024/09/HMS_national_report_090924.pdf',
    note: 'Moderate or severe symptoms: PHQ-9 ≥10 and GAD-7 ≥10. Responses are weighted for non-response. Participating institutions are not a random sample of all US colleges; categories overlap.',
  },
  {
    id: 'china-students', published: 2020, country: 'China', kind: 'Student survey',
    title: 'China · Anxiety during the early pandemic',
    who: 'Students at Changzhi Medical College',
    year: 'Early COVID-19 outbreak · Published 2020',
    sampleSize: '7,143 respondents',
    bars: [{ label: 'Mild anxiety symptoms', value: 21.3 }, { label: 'Moderate symptoms', value: 2.7 }, { label: 'Severe symptoms', value: 0.9 }],
    sourceTitle: 'Cao et al. · Original study',
    url: 'https://pubmed.ncbi.nlm.nih.gov/32229390/',
    note: 'GAD-7 symptom categories in one college during a public-health emergency. The chart omits the group without these symptom levels. This is not an estimate for all students in China or for today.',
  },
  {
    id: 'international-students', published: 2018, country: 'Eight-country study', kind: 'Student survey',
    title: 'Eight countries · First-year student mental health',
    who: 'Full-time first-year students in 19 colleges',
    year: 'Published 2018 · Collection dates vary by site',
    sampleSize: '13,984 respondents; pooled response rate 45.5%',
    participation: { label: 'Pooled response rate', value: 45.5 },
    bars: [{ label: 'Positive screen, lifetime', value: 35 }, { label: 'Positive screen, past year', value: 31 }],
    sourceTitle: 'Auerbach et al. · WHO WMH-ICS study',
    url: 'https://scholars.mssm.edu/en/publications/who-world-mental-health-surveys-international-college-student-pro/',
    note: 'At least one of six assessed disorders; rounded percentages from the abstract. Self-report screening is not clinical diagnosis. The original study pools its participating sites, not national populations.',
    detail: 'Australia, Belgium, Germany, Mexico, Northern Ireland, South Africa, Spain and the United States. This app does not merge the study with other surveys or rank these countries.',
  },
  {
    id: 'uk-mindfulness', published: 2018, country: 'United Kingdom', kind: 'Randomised trial',
    title: 'Cambridge · A course studied during exam season',
    who: 'University of Cambridge students in the Mindful Student Study',
    year: 'Enrolled 2015–2016 · Online publication 2017; issue 2018',
    sampleSize: '616 randomised; threshold figures available for 449 respondents',
    participation: { label: 'Threshold data available', value: Math.round(449 / 616 * 1000) / 10 },
    bars: [{ label: 'Usual support', value: 57 }, { label: 'Course + usual support', value: 37 }],
    sourceTitle: 'Galante et al. · Author manuscript, summary',
    url: 'https://ueaeprints.uea.ac.uk/id/eprint/65790/1/LancetPublicHealth_Galante_etal_2017.pdf',
    note: 'Trial outcome, not prevalence: 123/214 versus 88/235 had exam-period distress above the CORE-OM clinical threshold. The intervention was an eight-week taught course. This does not establish the effect of a short Thera activity.',
  },
];
