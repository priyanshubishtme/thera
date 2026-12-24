import type { PathId } from './paths';

export type EvidenceStatus = 'checked' | 'unchecked' | 'no-study';

export interface EvidenceLinkItem {
  linkTitle: string;
  url: string;
}

export interface Evidence {
  id: string;
  activity: string;
  paths: PathId[];
  finding: string;
  limit: string;
  sample: string;
  linkTitle: string | null;
  url: string | null;
  dateChecked: string | null;
  reviewer: string | null;
  status: EvidenceStatus;
  extraLinks?: EvidenceLinkItem[];
}

/**
 * Every record starts as `unchecked`. Only a person who has opened the
 * study may change the status to `checked` and fill in dateChecked and
 * reviewer. E8 has no study, so it is marked `no-study` with no link.
 */
export const EVIDENCE: Evidence[] = [
  {
    id: 'E9', activity: 'Colour pause', paths: ['stage', 'ask', 'overthinking'],
    finding: 'Carsley & Heath (2020): both colouring groups reported lower test anxiety after the activity.',
    limit: 'Mostly female university sample. A digital tile game is an untested adaptation, not the colouring task studied.',
    sample: '167 university students; mandala 57, free drawing/colouring 58, control 52',
    linkTitle: 'Read the study (2020, PubMed)', url: 'https://pubmed.ncbi.nlm.nih.gov/30908136/',
    extraLinks: [{ linkTitle: 'McGill research summary (2020)', url: 'https://ijwpc.mcgill.ca/article/download/236/278' }],
    dateChecked: null, reviewer: null, status: 'unchecked',
  },
  {
    id: 'E10', activity: 'Notice your surroundings', paths: ['stage', 'ask', 'overthinking'],
    finding: 'Galante et al. (2018): an eight-week Cambridge mindfulness course reduced exam-period distress relative to usual support.',
    limit: 'The trial tested a taught course, not this short attention activity. No direct study of this game has been traced.',
    sample: '616 Cambridge students randomised; 453 completed the exam-period outcome questionnaire',
    linkTitle: 'Read the study (2018, PubMed)', url: 'https://pubmed.ncbi.nlm.nih.gov/29422189/',
    extraLinks: [{ linkTitle: 'Read the author manuscript (University of East Anglia)', url: 'https://ueaeprints.uea.ac.uk/id/eprint/65790/1/LancetPublicHealth_Galante_etal_2017.pdf' }],
    dateChecked: null, reviewer: null, status: 'unchecked',
  },
  {
    id: 'E1',
    activity: 'Allow the feeling, act anyway',
    paths: ['ask'],
    finding: 'Self-guided online ACT: small effect on anxiety against waiting lists (g = 0.30)',
    limit: '53 trials of whole programmes; 38 had some human support',
    sample: '53 trials of self-guided online ACT programmes',
    linkTitle: 'Read the review (Taylor & Francis)',
    url: 'https://www.tandfonline.com/doi/full/10.1080/16506073.2023.2178498',
    dateChecked: null,
    reviewer: null,
    status: 'unchecked',
  },
  {
    id: 'E2',
    activity: '"I am excited"',
    paths: ['stage'],
    finding:
      'Felt more excited and rated as performing better (Brooks 2014). A 2025 replication matched self-reported feelings, not observer-rated performance',
    limit: 'One brief lab task',
    sample: 'One brief lab task with students',
    linkTitle: 'Read the study (PubMed)',
    url: 'https://pubmed.ncbi.nlm.nih.gov/24364682/',
    dateChecked: null,
    reviewer: null,
    status: 'unchecked',
    extraLinks: [
      {
        linkTitle: 'Read the 2025 replication',
        url: 'https://reference-global.com/article/10.58734/plc-2025-0011',
      },
    ],
  },
  {
    id: 'E3',
    activity: 'Private writing',
    paths: ['stage', 'ask', 'overthinking'],
    finding: 'Small effect on depression, anxiety and stress, appearing later (g = −0.12)',
    limit: 'Healthy and subclinical samples; not a quick fix',
    sample: 'Healthy and subclinical samples in a meta-analysis',
    linkTitle: 'Read the review (British Journal of Clinical Psychology)',
    url: 'https://doi.org/10.1111/bjc.12408',
    dateChecked: null,
    reviewer: null,
    status: 'unchecked',
  },
  {
    id: 'E4',
    activity: 'Practice ladder',
    paths: ['stage', 'ask', 'overthinking'],
    finding: 'Self-guided VR exposure reduced public speaking anxiety in a pilot',
    limit:
      '32 students, VR speeches. A web ladder is different. Use for ask and overthinking is extrapolation',
    sample: '32 students in a pilot study',
    linkTitle: 'Read the pilot study (PMC)',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8416913',
    dateChecked: null,
    reviewer: null,
    status: 'unchecked',
  },
  {
    id: 'E5',
    activity: 'Worry window',
    paths: ['overthinking'],
    finding: 'Small effect on worry duration (d ≈ 0.31–0.36) and frequency (d = 0.19)',
    limit:
      '7 trials, mostly women, no long-term follow-up. The paper reports two different duration values',
    sample: '7 trials in a review',
    linkTitle: 'Read the review (Leiden University repository)',
    url: 'https://scholarlypublications.universiteitleiden.nl/access/item:4105123/download',
    dateChecked: null,
    reviewer: null,
    status: 'unchecked',
  },
  {
    id: 'E6',
    activity: 'Unhooking from a thought',
    paths: ['overthinking'],
    finding: 'Lowered how believable and upsetting a thought felt',
    limit: 'Lab studies, measured right after',
    sample: 'Lab studies',
    linkTitle: 'Read the summary (ACBS)',
    url: 'https://contextualscience.org/es/node/51939',
    dateChecked: null,
    reviewer: null,
    status: 'unchecked',
  },
  {
    id: 'E7',
    activity: 'Slow breathing with long exhale',
    paths: ['stage', 'ask', 'overthinking'],
    finding: 'Exhale-focused breathing improved mood more than mindfulness',
    limit: '5 min daily for a month; not tested for blanking',
    sample: 'Month-long study with 5 min daily breathing',
    linkTitle: 'Read the study (PMC)',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9873947',
    dateChecked: null,
    reviewer: null,
    status: 'unchecked',
  },
  {
    id: 'E8',
    activity: 'Narrated story',
    paths: ['stage', 'ask', 'overthinking'],
    finding: 'No study traced',
    limit: 'Untested',
    sample: 'Not applicable',
    linkTitle: null,
    url: null,
    dateChecked: null,
    reviewer: null,
    status: 'no-study',
  },
];

export function getEvidence(id: string): Evidence | undefined {
  return EVIDENCE.find((record) => record.id === id);
}
