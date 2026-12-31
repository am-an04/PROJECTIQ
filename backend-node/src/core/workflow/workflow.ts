import type { RawProjectInput } from '../preprocessing/preprocessing.types';
import { ValidationError } from '../../utils/errors';
import { durationDays } from '../scoring/scoring.utils';

export const tracks = [
  'Auto',
  'Software',
  'AI/ML',
  'Research',
  'Business',
  'Marketing',
  'Management',
  'General',
] as const;
type Track = Exclude<(typeof tracks)[number], 'Auto'>;
type Stage = [string, string, string, string];
interface Profile {
  design: string;
  metrics: string[];
  resources: string[];
  risk: string;
  mitigation: string;
  stages: Stage[];
}
const profiles: Record<Track, Profile> = {
  Software: {
    design: 'Application architecture',
    metrics: ['Acceptance tests passed', 'Defects by severity', 'Response time'],
    resources: ['Development environment', 'Test infrastructure', 'Hosting'],
    risk: 'A late integration issue could block release.',
    mitigation: 'Test a complete user journey before expanding scope.',
    stages: [
      ['Discovery', 'Map the main journey', 'Requirements brief', 'Product lead'],
      ['Design', 'Define interfaces and data ownership', 'Interface specification', 'Technical lead'],
      ['Implementation', 'Build and integrate the first usable version', 'Working increment', 'Developer'],
      ['Verification', 'Run acceptance, access and failure tests', 'Test report', 'QA lead'],
      ['Release', 'Prepare a rollback plan and release checklist', 'Release notes', 'Release owner'],
    ],
  },
  'AI/ML': {
    design: 'Model lifecycle',
    metrics: ['Baseline comparison', 'Held-out performance', 'Input drift'],
    resources: ['Data access', 'Training compute', 'Model storage and monitoring'],
    risk: 'Training data may leak information from the evaluation set.',
    mitigation: 'Freeze the holdout and fit transformations on training data only.',
    stages: [
      [
        'Problem definition',
        'Choose a baseline and record the evaluation objective',
        'Model brief',
        'Product lead',
      ],
      [
        'Data audit',
        'Check provenance, labels, duplicates and missing values',
        'Data quality report',
        'Data steward',
      ],
      ['Experiment design', 'Define splits and train a baseline', 'Baseline results', 'Data scientist'],
      [
        'Model evaluation',
        'Compare candidate models on held-out data and inspect errors by segment',
        'Evaluation report',
        'Reviewer',
      ],
      [
        'Delivery',
        'Version model artifacts and define drift and rollback checks',
        'Model card and monitoring plan',
        'Model owner',
      ],
    ],
  },
  Research: {
    design: 'Study design',
    metrics: ['Sample coverage', 'Missing observations', 'Uncertainty and limitations'],
    resources: ['Source access', 'Participant time', 'Analysis and peer review'],
    risk: 'Sampling bias may limit the conclusions.',
    mitigation: 'Document inclusion criteria, nonresponse and limits on generalization.',
    stages: [
      [
        'Question and evidence',
        'Review prior work and define the research question',
        'Literature review',
        'Research lead',
      ],
      [
        'Protocol',
        'Specify the sampling approach, consent requirements and analysis method',
        'Study protocol',
        'Principal investigator',
      ],
      [
        'Collection',
        'Record source provenance and audit missing observations',
        'Evidence register',
        'Research assistant',
      ],
      [
        'Analysis',
        'Apply the chosen method and test alternative interpretations',
        'Analysis record',
        'Analyst',
      ],
      [
        'Peer review',
        'Separate findings from limitations and request independent review',
        'Research report',
        'Reviewer',
      ],
    ],
  },
  Business: {
    design: 'Business operating model',
    metrics: ['Pilot adoption', 'Cost per unit', 'Contribution per unit'],
    resources: ['Customer interviews', 'Pilot operations', 'Working capital'],
    risk: 'Demand or cost assumptions may fail in the pilot.',
    mitigation: 'Compare observed willingness to pay and unit costs against a break-even scenario.',
    stages: [
      [
        'Customer discovery',
        'Interview the target segment about unmet needs',
        'Customer brief',
        'Business lead',
      ],
      [
        'Value proposition',
        'Define the offer and compare alternatives',
        'Value proposition',
        'Product owner',
      ],
      [
        'Unit economics',
        'List fixed and variable costs and estimate break-even volume',
        'Financial assumptions sheet',
        'Finance lead',
      ],
      ['Pilot', 'Test the offer with a small cohort and record demand', 'Pilot results', 'Operations lead'],
      [
        'Decision',
        'Review viability and agree whether to expand, revise or stop',
        'Business case',
        'Sponsor',
      ],
    ],
  },
  Marketing: {
    design: 'Campaign journey',
    metrics: ['Qualified reach', 'Conversion rate', 'Cost per conversion'],
    resources: ['Creative production', 'Channel distribution', 'Measurement'],
    risk: 'Attribution errors could overstate the campaign impact.',
    mitigation: 'Capture a baseline, define conversion events and deduplicate responses.',
    stages: [
      ['Audience', 'Define segments and the intended action', 'Audience brief', 'Campaign lead'],
      ['Channel plan', 'Allocate effort across channels and set spend limits', 'Media plan', 'Channel owner'],
      [
        'Creative',
        'Prepare message variants and review consent and brand requirements',
        'Approved creative set',
        'Creative lead',
      ],
      [
        'Campaign pilot',
        'Launch a bounded test and verify event capture',
        'Campaign log',
        'Campaign manager',
      ],
      [
        'Measurement',
        'Compare conversions with the baseline and document uncertainty',
        'Performance report',
        'Analyst',
      ],
    ],
  },
  Management: {
    design: 'Governance and delivery process',
    metrics: ['On-time milestones', 'Open blockers', 'Approval turnaround'],
    resources: ['Staff availability', 'Review meetings', 'Training and handover'],
    risk: 'Unclear accountability can delay decisions.',
    mitigation: 'Assign a decision owner and escalation deadline for each dependency.',
    stages: [
      ['Charter', 'Agree objectives, boundaries and decision rights', 'Project charter', 'Sponsor'],
      [
        'Responsibilities',
        'Map dependencies, owners and approval authority',
        'Responsibility matrix',
        'Project manager',
      ],
      ['Scheduling', 'Allocate capacity and agree review dates', 'Resource schedule', 'Coordinator'],
      [
        'Execution review',
        'Track exceptions, due dates and corrective actions',
        'Decision and issue log',
        'Workstream lead',
      ],
      ['Handover', 'Obtain sign-off and document lessons learned', 'Closure report', 'Sponsor'],
    ],
  },
  General: {
    design: 'Operating procedure',
    metrics: ['Participation', 'Completion rate', 'Stakeholder satisfaction'],
    resources: ['People and time', 'Materials and logistics', 'Feedback collection'],
    risk: 'The proposed process may not fit day-to-day conditions.',
    mitigation: 'Pilot with a small group and revise from feedback.',
    stages: [
      ['Discovery', 'Capture needs and constraints', 'Needs assessment', 'Coordinator'],
      ['Process design', 'Map the sequence, owners and resources', 'Process map', 'Process lead'],
      ['Pilot', 'Run a small trial and record exceptions', 'Pilot notes', 'Facilitator'],
      ['Refinement', 'Review participant feedback and resolve blockers', 'Revised procedure', 'Reviewer'],
      ['Handover', 'Train the operating team and obtain approval', 'Operating guide', 'Owner'],
    ],
  },
};

export function selectTrack(input: RawProjectInput): Track {
  const type = input.projectType || 'Technical';
  const allowed: Track[] =
    type === 'Research'
      ? ['Research']
      : type === 'Technical'
        ? ['Software', 'AI/ML']
        : ['Business', 'Marketing', 'Management', 'General'];
  if (input.workflow && input.workflow !== 'Auto') {
    if (!allowed.includes(input.workflow as Track))
      throw new ValidationError('Choose a workflow that matches the project type.');
    return input.workflow as Track;
  }
  const text = [input.domain, input.title, input.description, ...(input.features || [])].join(' ');
  if (type === 'Research') return 'Research';
  if (type === 'Technical')
    return /\b(artificial intelligence|machine learning|predictive|classifier|classification model|model training|deep learning|ai|ml)\b/i.test(
      text,
    )
      ? 'AI/ML'
      : 'Software';
  if (/\b(marketing|advertising|campaign|branding|outreach)\b/i.test(text)) return 'Marketing';
  if (/\b(management|governance|coordination|scheduling)\b/i.test(text)) return 'Management';
  if (/\b(business|revenue|startup|entrepreneurship|profitability)\b/i.test(text)) return 'Business';
  return 'General';
}

export function buildWorkflow(input: RawProjectInput) {
  const track = selectTrack(input),
    profile = profiles[track],
    a = input.answers || {};
  const software = track === 'Software' || track === 'AI/ML';
  const scope = (input.features || []).join(', ') || input.title;
  const outcome = a.outcome || 'Define a success criterion';
  const owner = software ? 'Project lead' : track === 'Research' ? 'Research lead' : a.owner || 'Unassigned';
  const method =
    track === 'Research'
      ? a.method
      : track === 'Marketing'
        ? a.channel
        : track === 'Business'
          ? a.offer
          : track === 'Management'
            ? a.approval
            : track === 'AI/ML'
              ? a.metric
              : track === 'Software'
                ? a.platform
                : undefined;
  const context = [input.targetUsers, method, scope, input.expectedScale, outcome];
  const stages = profile.stages.map(([name, action, deliverable, role], i) => ({
    phaseIndex: i + 1,
    name,
    deliverable,
    owner: input.teamSize === 1 ? owner : i === 4 ? owner : role,
    dependsOn: i ? [i] : [],
    description: [
      action,
      context[i],
      i === 1 && ['Research', 'AI/ML'].includes(track) ? a.dataSource : undefined,
    ]
      .filter(Boolean)
      .join(' · '),
  }));
  const days = durationDays(input.timeline);
  const weeks = Math.min(52, Math.max(1, Math.ceil((Number.isFinite(days) ? days : 35) / 7)));
  const schedule = stages.map((s, i) => ({ ...s, dueWeek: Math.ceil(((i + 1) * weeks) / stages.length) }));
  const checks = [
    { name: 'Audience defined', met: !!input.targetUsers, action: 'Name the intended audience.' },
    {
      name: 'Scope broken down',
      met: (input.features?.length || 0) >= 2,
      action: 'Split the deliverable into at least two verifiable parts.',
    },
    {
      name: 'Numeric target recorded',
      met: /\d/.test(outcome),
      action: 'Consider a numeric target if appropriate. Review qualitative acceptance tests manually.',
    },
    {
      name: 'Resource limits recorded',
      met: input.budget != null && !!input.teamSize && !!input.timeline,
      action: 'Record funding, availability and deadline.',
    },
    {
      name: 'Constraints recorded',
      met: !!input.constraints?.length || !!a.privacy,
      action: 'Record a known constraint and how to manage it.',
    },
    ...(!software && track !== 'Research' && track !== 'General'
      ? [
          {
            name:
              track === 'Marketing'
                ? 'Pilot channels specified'
                : track === 'Business'
                  ? 'Offer and funding described'
                  : 'Approval route specified',
            met: !!method,
            action: 'Specify the approach before scheduling the pilot.',
          },
        ]
      : []),
    {
      name:
        track === 'Research'
          ? 'Method and source identified'
          : track === 'AI/ML'
            ? 'Metric and data identified'
            : software
              ? 'Platform selected'
              : 'Accountable owner named',
      met:
        track === 'Research' || track === 'AI/ML'
          ? !!method && !!a.dataSource
          : software
            ? !!method
            : !!a.owner,
      action: 'Clarify the delivery approach and accountability.',
    },
  ];
  return {
    track,
    software,
    design: profile.design,
    owner,
    method,
    source: ['AI/ML', 'Research'].includes(track) ? a.dataSource : undefined,
    audience: input.targetUsers,
    scope,
    outcome,
    scale: input.expectedScale,
    budget: input.budget,
    timeline: input.timeline,
    teamSize: input.teamSize,
    stages: schedule,
    metrics: profile.metrics,
    resources: profile.resources,
    risk: profile.risk,
    mitigation: profile.mitigation,
    checks,
    readiness: Math.round((100 * checks.filter((c) => c.met).length) / checks.length),
    scheduleNote:
      days > 364
        ? 'Schedule scaled to 52 weeks for display. Review dates for longer timelines.'
        : weeks < 5
          ? 'Several stages share a week. Check team capacity.'
          : 'Target schedule based on the requested duration. Confirm effort before committing.',
  };
}
