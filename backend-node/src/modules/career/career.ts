import { z } from 'zod';
import type { RawProjectInput } from '../../core/preprocessing/preprocessing.types';
import { buildWorkflow } from '../../core/workflow/workflow';

const roles = [
  'Backend Developer',
  'Frontend Developer',
  'Full Stack Developer',
  'Data Analyst',
  'Data Scientist',
  'ML Engineer',
  'DevOps Engineer',
  'Business Analyst',
  'Research Analyst',
  'Marketing Analyst',
  'Project Manager',
] as const;
type Role = (typeof roles)[number];
type Skill = [string, string, string, string];
const skills: Record<string, Skill> = {
  api: [
    'API design',
    'HTTP, REST, Express, FastAPI, Spring Boot',
    'Specify one request and its validation and error responses. Save a contract test.',
    'Which invalid request must your API reject, and how do clients recover?',
  ],
  db: [
    'Data modeling',
    'SQL, MongoDB, PostgreSQL, MySQL',
    'Draw relationships and test one query against duplicate records. Save the query and results.',
    'How did your schema prevent inconsistent records?',
  ],
  tests: [
    'Testing',
    'pytest, JUnit, Jest, Playwright',
    'Add a regression test for a real failure and show the before and after output.',
    'Which test caught a defect and what did it miss?',
  ],
  ui: [
    'Interface design',
    'React, Vue, Angular, Flutter',
    'Build an accessible main screen with loading, empty and error states. Record a keyboard walkthrough.',
    'How do users recover when the main action fails?',
  ],
  state: [
    'State management',
    'TypeScript, JavaScript, Redux',
    'Trace one edit from the form through storage and back. Demonstrate stale response handling.',
    'How do you keep concurrent edits consistent?',
  ],
  sql: [
    'SQL analysis',
    'SQL, DuckDB, PostgreSQL',
    'Write a grouped query, document its grain and reconcile counts independently.',
    'What changed when you removed duplicate rows?',
  ],
  metrics: [
    'Metric design',
    'Excel, statistics, pandas',
    'Define a metric, denominator and time window. Recompute it on a small sample.',
    'Which denominator would give a misleading result?',
  ],
  viz: [
    'Visualization',
    'Power BI, Tableau, matplotlib',
    'Build a chart with units and a decision threshold. Add a one-paragraph recommendation.',
    'How does the chart change a decision?',
  ],
  model: [
    'Model validation',
    'Python, scikit-learn, XGBoost',
    'Compare a simple baseline and candidate on held-out examples. Save the split and error analysis.',
    'How did you exclude target leakage?',
  ],
  data: [
    'Data preparation',
    'pandas, NumPy, Python',
    'Profile missing values, document transformations and test data quality rules.',
    'Which data assumption most affects your conclusions?',
  ],
  deploy: [
    'Release management',
    'Docker, Kubernetes, CI/CD',
    'Rehearse a release and rollback. Save the pipeline output and recovery steps.',
    'When would you roll back a release?',
  ],
  monitor: [
    'Monitoring',
    'Prometheus, Grafana, logging',
    'Choose a failure signal, define an alert and capture a recovery drill.',
    'Which alert would you investigate first and why?',
  ],
  process: [
    'Process mapping',
    'BPMN, process mapping, Jira',
    'Map the current and revised process. Mark ownership and a measurable bottleneck.',
    'Where would stakeholders disagree about the change?',
  ],
  discovery: [
    'Requirements analysis',
    'interviews, surveys, user research',
    'Test one assumption with stakeholders and capture acceptance criteria.',
    'What evidence made you change a requirement?',
  ],
  method: [
    'Research methods',
    'research, statistics, sampling',
    'Document sampling, bias and limitations. Have a peer reproduce a finding.',
    'How would selection bias affect the conclusion?',
  ],
  campaign: [
    'Campaign attribution',
    'marketing, analytics, A/B testing',
    'Compare channels with consistent attribution windows and deduplicated conversions.',
    'How would you distinguish lift from repeat attribution?',
  ],
  delivery: [
    'Delivery planning',
    'Agile, Kanban, project management',
    'Estimate workload, assign dependencies and record a recovery plan for one delay.',
    'What would you defer if the deadline moved forward?',
  ],
};
const focus: Record<Role, string[]> = {
  'Backend Developer': ['api', 'db', 'tests'],
  'Frontend Developer': ['ui', 'state', 'tests'],
  'Full Stack Developer': ['ui', 'api', 'db'],
  'Data Analyst': ['sql', 'metrics', 'viz'],
  'Data Scientist': ['data', 'metrics', 'model'],
  'ML Engineer': ['data', 'model', 'deploy'],
  'DevOps Engineer': ['deploy', 'monitor', 'tests'],
  'Business Analyst': ['discovery', 'process', 'metrics'],
  'Research Analyst': ['method', 'data', 'metrics'],
  'Marketing Analyst': ['campaign', 'metrics', 'viz'],
  'Project Manager': ['delivery', 'process', 'discovery'],
};
const artifacts = {
  readme: 'Describe the problem, your contribution and the outcome in a README.',
  setup: 'Include a dependency manifest or setup guide.',
  tests: 'Include reproducible checks or a test suite.',
  automation: 'Include a workflow for repeatable checks.',
  demo: 'Add a demo image, recording or sample output.',
  docs: 'Document the design, methods and decisions.',
};
const line = z
  .string()
  .trim()
  .max(300)
  .refine((s) => !/[\r\n]/.test(s), 'Use one line per entry.');
export const careerSchema = z
  .object({
    role: z.enum(roles).optional(),
    contribution: line.optional(),
    tools: line.optional(),
    result: line.optional(),
    proof: z
      .array(
        z.object({
          skill: z.string().refine((k) => Object.hasOwn(skills, k)),
          note: line.refine((s) => s.length >= 12),
        }),
      )
      .max(17)
      .refine((a) => new Set(a.map((x) => x.skill)).size === a.length)
      .optional(),
    repository: z
      .string()
      .regex(/^[\w-]+\/[\w.-]+$/)
      .max(150)
      .optional(),
    flags: z
      .array(z.enum(['readme', 'setup', 'tests', 'automation', 'demo', 'docs']))
      .max(6)
      .refine(a=>new Set(a).size===a.length,'Duplicate file category')
      .optional(),
  })
  .strict()
  .refine(
    (v) => v.contribution || (!v.tools && !v.result),
    'Describe your contribution before adding tools or outcomes.',
  );
type Profile = z.infer<typeof careerSchema>;
const percent = (count: number, total: number) => Math.round((100 * count) / total);
export function career(input: RawProjectInput, p: Profile = {}) {
  const flow = buildWorkflow(input);
  const defaults: Record<typeof flow.track, Role> = {
    Software: 'Full Stack Developer',
    'AI/ML': 'ML Engineer',
    Research: 'Research Analyst',
    Business: 'Business Analyst',
    Management: 'Project Manager',
    Marketing: 'Marketing Analyst',
    General: 'Business Analyst',
  };
  const role = p.role ?? defaults[flow.track];
  const profile = { ...p, role };
  const norm = (s: string) => s.trim().toLowerCase();
  const known = (input.existingSkills || []).map(norm);
  const evidence = new Set(input.evidence?.map((x) => x.id));
  const feature = input.features?.[0] || input.title;
  const criteria = focus[role].map((id) => {
    const [name, tools, task, question] = skills[id];
    const familiar = [name, ...tools.split(', ')].some((t) => known.includes(norm(t)));
    const note = p.proof?.find((x) => x.skill === id)?.note;
    return { id, name, tools, task, question, familiar, note };
  });
  const roadmap = criteria
    .filter((c) => !c.note)
    .sort((a, b) => Number(b.familiar) - Number(a.familiar))
    .map((c, i) => ({
      step: i + 1,
      topic: c.name,
      exercise:
        (c.familiar
          ? 'Demonstrate your existing skill. '
          : input.experienceLevel === 'Beginner'
            ? 'Start with a small guided example. '
            : 'Practice on a representative case. ') +
        c.task +
        ' Apply this to ' +
        feature +
        '.',
      tools: c.tools,
    }));
  const portfolio = Object.entries(artifacts).map(([id, action]) => ({
    id,
    action,
    found: p.flags?.some((x) => x === id) ?? false,
  }));
  const portfolioScore = p.flags ? percent(portfolio.filter((x) => x.found).length, portfolio.length) : null;
  const resumeChecks = [
    { label: 'Personal contribution', met: !!p.contribution },
    { label: 'Tools or methods actually used', met: !!p.tools },
    { label: 'Observed result', met: !!p.result },
    { label: 'Result includes a number', met: !!p.result && /\d/.test(p.result) },
  ];
  const expectations = [
    { label: 'Explain personal ownership', met: !!p.contribution },
    { label: 'Show a validation result', met: evidence.has('pilot') },
    {
      label: 'Explain an alternative or trade-off',
      met: evidence.has('baseline') || evidence.has('difference'),
    },
  ];
  const resumeScore = percent(resumeChecks.filter((x) => x.met).length, resumeChecks.length);
  const roleScore = percent(
    criteria.filter((x) => x.note).length + expectations.filter((x) => x.met).length,
    criteria.length + expectations.length,
  );
  const clean = (s: string) => s.replace(/[.!]+$/, '');
  const bullets = p.contribution
    ? [
        input.title +
          ' — ' +
          clean(p.contribution) +
          (p.tools ? ' using ' + clean(p.tools) : '') +
          '.' +
          (p.result ? ' ' + clean(p.result) + '.' : ''),
        ...(p.result
          ? [
              clean(p.result) +
                ' — ' +
                clean(p.contribution) +
                (p.tools ? ' (' + clean(p.tools) + ')' : '') +
                '.',
            ]
          : []),
      ]
    : [];
  const questions = [
    {
      question:
        'What problem does ' + input.title + ' address for ' + (input.targetUsers || 'its audience') + '?',
      hint: 'Explain the need, your personal responsibility and the first deliverable.',
    },
    ...criteria.map((c) => ({
      question: 'For ' + feature + ', ' + c.question.charAt(0).toLowerCase() + c.question.slice(1),
      hint: c.note || c.task,
    })),
    {
      question:
        'How would you validate this target — ' + (input.answers?.outcome || 'the planned outcome') + '?',
      hint: 'Separate the target from observed results. Include the baseline, method and uncertainty.',
    },
    { question: 'How would you handle this risk — ' + flow.risk, hint: flow.mitigation },
  ];
  const disclaimer =
    'These scores measure documented examples for a role. Skills and results are self-reported. File presence does not verify code quality. Hiring decisions vary.';
  const markdown = [
    '## Career preparation — ' + role,
    disclaimer,
    'Role evidence ' +
      roleScore +
      '% · Résumé coverage ' +
      resumeScore +
      '% · Portfolio ' +
      (portfolioScore == null ? 'unassessed' : portfolioScore + '%'),
    ...criteria.map((x) => '- ' + x.name + ' — ' + (x.note || 'Example needed')),
    ...resumeChecks.map(x=>'- '+x.label+' — '+(x.met?'Recorded':'Open')),
    ...expectations.map((x) => '- ' + x.label + ' — ' + (x.met ? 'Covered' : 'Open')),
    '### Résumé drafts',
    ...(bullets.length ? bullets.map(b=>'- '+b) : ['Enter your own contribution to draft a bullet.']),
    '### Portfolio review',
    ...(p.flags ? [p.repository || 'Pasted file list',...portfolio.map(x=>'- '+(x.found?'Detected':'Missing')+' · '+x.id+(x.found?'':' — '+x.action))] : ['No file list supplied.']),
    '### Learning path',
    ...(roadmap.length
      ? roadmap.map((x) => x.step + '. ' + x.topic + ' — ' + x.exercise)
      : ['Practice explaining each supplied example.']),
    '### Interview practice',
    ...questions.map((q) => '- ' + q.question + ' ' + q.hint),
  ].join('\n\n');
  return {
    track: flow.track,
    role,
    roles,
    choices: Object.fromEntries(
      roles.map((r) => [r, focus[r].map((id) => ({ id, name: skills[id][0], task: skills[id][2] }))]),
    ),
    profile,
    criteria,
    roadmap,
    expectations,
    portfolio,
    portfolioScore,
    resumeChecks,
    resumeScore,
    roleScore,
    questions,
    bullets,
    disclaimer,
    markdown,
  };
}
