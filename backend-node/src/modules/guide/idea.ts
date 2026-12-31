import { z } from 'zod';
import { review } from '../../core/requirement/clarification';
import { classifyDomains } from '../../core/requirement/requirement.utils';
import { createProjectSchema } from '../project/project.schema';
import { ValidationError } from '../../utils/errors';

const profiles = {
  Software: [
    'Prototype users',
    'Define the main task',
    'Complete the main task',
    'Collect feedback',
    'A pilot user completes the main task without help',
  ],
  'AI/ML': [
    'Decision makers',
    'Prepare labeled data',
    'Train a baseline',
    'Review prediction errors',
    'Beat a simple baseline on held-out examples',
  ],
  Research: [
    'Study participants',
    'Define research question',
    'Collect responses',
    'Analyze results',
    'Report findings and limitations with supporting evidence',
  ],
  Marketing: [
    'Potential customers',
    'Audience segmentation',
    'Pilot campaign',
    'Conversion tracking',
    'Measure signups by channel against a baseline',
  ],
  Business: [
    'Prospective customers',
    'Customer interviews',
    'Pricing experiment',
    'Unit economics',
    'Confirm demand and estimate break-even volume',
  ],
  Management: [
    'Project team',
    'Assign responsibilities',
    'Track dependencies',
    'Review milestones',
    'Obtain approval for each milestone',
  ],
  General: [
    'Participants',
    'Plan activities',
    'Run a pilot',
    'Gather feedback',
    'Document pilot feedback and agree on improvements',
  ],
};
type Track = keyof typeof profiles;
const tracks = Object.keys(profiles) as Track[];
// Small local multinomial Naive Bayes model. Training text is curated, never taken from accounts.
const examples: Record<Track, string[]> = {
  Software: [
    'build an app website software dashboard portal system platform service',
    'booking orders tracker database mobile application tools web APIs comparison',
  ],
  'AI/ML': [
    'predict sales demand price forecasting model prediction classify images',
    'train classifier detect sentiment fraud machine learning classification',
  ],
  Research: [
    'study effects survey participants hypothesis investigate academic research',
    'compare findings questionnaire literature review interviews dissertation',
  ],
  Marketing: [
    'campaign outreach increase signups awareness advertising brand',
    'promote engagement social media ads sales leads conversion',
  ],
  Business: [
    'startup profitability pricing market revenue business plan',
    'venture revenue costs launch store entrepreneurship viable customers',
  ],
  Management: [
    'coordinate tasks workflow manage operations process scheduling',
    'organize event budget approvals resources milestones team coordination',
  ],
  General: [
    'community workshop volunteer programme plan activities',
    'training session awareness workshop charity drive cleanup',
  ],
};
const words = (s: string) =>
  s
    .toLowerCase()
    .match(/[a-z]{3,}/g)
    ?.filter((x) => !['for', 'the', 'and', 'with', 'from', 'project', 'want', 'make', 'that'].includes(x)) ||
  [];
const corpus = tracks.map((track) => ({ track, terms: words(examples[track].join(' ')) }));
const vocab = new Set(corpus.flatMap((x) => x.terms));
function infer(text: string): Track {
  if (/\b(research (study|paper)|study the|investigate|dissertation|literature review)\b/i.test(text))
    return 'Research';
  if (
    /\b(ai|ml|predict\w*|forecast\w*|classif\w*|machine learning|deep learning|sentiment analysis|chatbot)\b/i.test(
      text,
    )
  )
    return 'AI/ML';
  if (
    /\b(app|application|website|web|software|platform|system|dashboard|portal|api|mobile|tool|tracker)\b/i.test(
      text,
    )
  )
    return 'Software';
  if (/\b(campaign|marketing|advertising|promote)\b/i.test(text)) return 'Marketing';
  if (/\b(business|startup|pricing|revenue)\b/i.test(text)) return 'Business';
  if (/\b(study|survey|research)\b/i.test(text)) return 'Research';
  if (/\b(management|coordinate|organize|organise|approval)\b/i.test(text)) return 'Management';
  if (/\b(workshop|volunteer|charity|community)\b/i.test(text)) return 'General';
  const terms = words(text).filter((t) => vocab.has(t));
  if (!terms.length) return 'Software';
  return corpus
    .map(({ track, terms: sample }) => ({
      track,
      score: terms.reduce(
        (sum, t) => sum + Math.log((1 + sample.filter((x) => x === t).length) / (vocab.size + sample.length)),
        0,
      ),
    }))
    .sort((a, b) => b.score - a.score)[0].track;
}
const scenarios: [RegExp, string, string, string, string, string][] = [
  [
    /price comparison|compare\w*.*price|price.*compar|price tracker/i,
    'Price comparison',
    'Online shoppers',
    'Product search',
    'Compare seller prices',
    'Price history',
  ],
  [
    /patient|hospital|clinic|doctor|medical/i,
    'Clinic appointments',
    'Patients and clinicians',
    'Find available slots',
    'Book appointments',
    'Manage visit records',
  ],
  [
    /library|borrow books/i,
    'Library manager',
    'Library members',
    'Search catalog',
    'Borrow books',
    'Track due dates',
  ],
  [
    /attendance/i,
    'Attendance tracker',
    'Students and teachers',
    'Class roster',
    'Record attendance',
    'Attendance summary',
  ],
  [
    /food delivery|courier|logistics|dispatch/i,
    'Delivery planner',
    'Customers and couriers',
    'Create order',
    'Assign delivery',
    'Track status',
  ],
  [
    /expense|spending|personal budget/i,
    'Expense tracker',
    'Budget planners',
    'Log expenses',
    'Group by category',
    'Monthly spending summary',
  ],
  [
    /job|resume|placement/i,
    'Placement workspace',
    'Job seekers',
    'Search opportunities',
    'Track applications',
    'Review progress',
  ],
  [
    /inventory|stock control/i,
    'Inventory tracker',
    'Store managers',
    'Product catalog',
    'Record stock movements',
    'Low stock alerts',
  ],
  [
    /e-?commerce|store|shopping|marketplace/i,
    'Online store',
    'Online shoppers',
    'Product catalog',
    'Shopping cart',
    'Order history',
  ],
  [
    /course|learning portal|e-learning|education/i,
    'Learning portal',
    'Students',
    'Browse courses',
    'Enroll in lessons',
    'Track learning progress',
  ],
  [/task|todo|to-do/i, 'Task planner', 'Team members', 'Create tasks', 'Assign owners', 'Track deadlines'],
  [
    /booking|reservation/i,
    'Booking portal',
    'Customers',
    'Check availability',
    'Reserve a slot',
    'Cancel a booking',
  ],
];
const numberWords = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
];
export function extract(text: string) {
  const s = text
    .toLowerCase()
    .replace(/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/g, (w) =>
      String(numberWords.indexOf(w)),
    )
    .replace(/(\d),(?=\d{3}\b)/g, '$1');
  const duration = s.match(/\b(\d{1,4}(?:\.\d+)?)\s*[- ]?(days?|weeks?|months?|years?)\b/);
  const team = s.match(
    /(?:team(?: size)?(?: of| is| to)?|we are|team[:=])\s*(\d{1,3})\b|\b(\d{1,3})[- ]+(?:person|people|members?|developers?|teammates?|engineers?)\b/,
  );
  const money = s.match(
    /(?:\$|usd\s*|\bbudget(?: is| of| to|:|=)?\s*\$?)\s*(\d+(?:\.\d{1,2})?)(k)?\b|\b(\d+(?:\.\d{1,2})?)\s*(?:usd|dollars?)\b/,
  );
  const level = s.match(/\b(beginner|intermediate|advanced|expert)\b/)?.[1];
  const solo =
    /\b(solo|alone|by myself|individual project|only me|single developer|working individually)\b/.test(s);
  const changes: Record<string, string | number> = {};
  if (duration && +duration[1] > 0) changes.timeline = duration[1] + ' ' + duration[2];
  if (solo) changes.teamSize = 1;
  else if (team && Number(team[1] || team[2]) > 0) changes.teamSize = Number(team[1] || team[2]);
  if (/\b(no budget|free only|free tools only|zero cost|free-tier|0 budget|free of cost)\b/.test(s))
    changes.budget = 0;
  else if (money && !/₹|\binr\b|rupees?|€|£/.test(s))
    changes.budget = Number(money[1] || money[3]) * (money[2] ? 1000 : 1);
  if (level) changes.experienceLevel = level[0].toUpperCase() + level.slice(1);
  const scale = s.match(/\b\d+[km]?\s+(?:users?|customers?|participants?|requests?|students?)/);
  if (scale) changes.expectedScale = scale[0];
  if (/fast delivery|fastest|quickest/.test(s)) changes.priority = 'Fast delivery';
  if (/low overhead|cheapest|lower cost/.test(s)) changes.priority = 'Low overhead';
  if (/familiar tools/.test(s)) changes.priority = 'Familiar tools';
  return changes;
}
export const ideaSchema = z
  .object({
    prompt: z
      .string()
      .trim()
      .min(3)
      .max(1600)
      .refine((s) => /[\p{L}]/u.test(s), 'Describe a project idea in words.'),
    workflow: z
      .enum(['Software', 'AI/ML', 'Marketing', 'Management', 'Research', 'Business', 'General'])
      .optional(),
  })
  .strict();
export function propose({ prompt, workflow }: z.infer<typeof ideaSchema>) {
  const track = workflow || infer(prompt);
  const technical = track === 'Software' || track === 'AI/ML';
  const profile = profiles[track];
  const match = track === 'Software' ? scenarios.find(([r]) => r.test(prompt)) : undefined;
  const plain = prompt
    .replace(
      /^(?:i (?:want|need|would like) (?:to )?)?(?:build|create|make|develop|design|plan)?\s*(?:a |an )?/i,
      '',
    )
    .trim();
  const short = plain
    .split(/[.,;!?]|\s+with\s+|\s+using\s+/i)[0]
    .split(/\s+/)
    .slice(0, 10)
    .join(' ')
    .replace(/\s+(for|and|a|an|to|in|on|the)$/i, '');
  const title =
    match?.[1] || (short.length >= 3 ? short[0].toUpperCase() + short.slice(1) : track + ' project');
  const mobile = /\b(mobile|android|ios)\b/i.test(prompt);
  const web = /\bweb(site)?\b/i.test(prompt);
  const platform = mobile
    ? web
      ? 'Web and mobile'
      : 'Mobile'
    : /\bapi only\b/i.test(prompt)
      ? 'API only'
      : /\bdesktop\b/i.test(prompt)
        ? 'Desktop'
        : /\b(embedded|iot)\b/i.test(prompt)
          ? 'Embedded'
          : 'Web';
  const hint = classifyDomains(prompt)[0].domain;
  const domain =
    track === 'AI/ML'
      ? 'Machine Learning'
      : !technical
        ? track === 'General'
          ? 'Non-Technical'
          : track
        : match?.[1] === 'Price comparison'
          ? 'E-Commerce'
          : hint === 'General'
            ? mobile
              ? 'Mobile Development'
              : 'Web Development'
            : hint;
  const explicit = extract(prompt);
  const audience = prompt.match(
    /\bfor (?:the )?(?:\d+\s+)?((?:local |college |school |small |online )?(?:students|teachers|farmers|patients|doctors|shoppers|businesses|customers|developers|researchers|restaurants|retailers|job seekers|freelancers|schools|libraries|travelers))\b/i,
  )?.[1];
  const scope = match ? (match.slice(3) as string[]) : profile.slice(1, 4);
  if (track === 'Software' && !match) {
    const task = plain.match(/\b(?:to|that|can|lets? users)\s+([^.,;!?]{3,75})/i)?.[1];
    scope[0] = task ? task[0].toUpperCase() + task.slice(1) : 'Create a first entry for ' + title;
    scope[1] = 'Find and update saved entries';
    scope[2] = 'Review activity and collect feedback';
  }
  if (track === 'AI/ML' && /forecast|sales|price|demand|predict.*amount/i.test(prompt)) {
    scope.splice(
      0,
      3,
      'Prepare historical records',
      'Forecast on a chronological split',
      'Compare errors against a simple baseline',
    );
  }
  if (track === 'Research' && /survey|questionnaire/i.test(prompt))
    scope[0] = 'Design and pilot a questionnaire';
  if (match?.[1] === 'Price comparison' && /alerts?|notifi/i.test(prompt)) scope.push('Price alerts');

  const extras =
    prompt
      .match(/\b(?:features?\s*[:=]|including |with )([^.;!?]+)/i)?.[1]
      ?.split(/,|\s+and\s+/i)
      .map((x) => x.trim())
      .filter(
        (x) => x.length >= 3 && x.length <= 70 && !/\d|budget|\bteam\b|\busing\b|\bdevelopers?\b/i.test(x),
      ) || [];
  const requested = extras.filter(
    (x) =>
      !/(?:(?:one|two|three|four|five|six|seven|eight|nine|ten|twelve)[- ](?:months?|weeks?|days?)|^(?:React|Python|Java|TypeScript|Django|MongoDB|Redis)$)/i.test(
        x,
      ),
  );
  const features = [...new Map([...requested, ...scope].map((f) => [f.toLowerCase(), f])).values()].slice(
    0,
    6,
  );
  const offline = /offline[- ]only|no internet|no network/i.test(prompt);
  const tools = [
    'Python',
    'React',
    'Java',
    'TypeScript',
    'MongoDB',
    'PostgreSQL',
    'MySQL',
    'FastAPI',
    'Node.js',
    'Django',
    'Docker',
    'Flutter',
    'Vue',
    'Redis',
  ].filter((t) => new RegExp('\\b' + t.replace('.', '\\.') + '\\b', 'i').test(prompt));
  const excluded = tools.filter((t) =>
    ['without ', 'avoid ', 'exclude ', 'no '].some((prefix) =>
      prompt.toLowerCase().includes(prefix + t.toLowerCase()),
    ),
  );
  const skills = tools.filter((t) =>
    ['know ', 'familiar with ', 'experienced in ', 'skilled in '].some((prefix) =>
      prompt.toLowerCase().includes(prefix + t.toLowerCase()),
    ),
  );
  const answers: Record<string, string> = {
    outcome:
      match?.[1] === 'Price comparison'
        ? 'A shopper can compare at least two sellers for the same product'
        : match
          ? 'A pilot user can complete this task without help — ' + features[0]
          : profile[4],
    platform,
    payments:
      !offline && /online payment|payment gateway|pay online/i.test(prompt) ? 'Online' : 'No payments',
    tracking: !offline && /live gps/i.test(prompt) ? 'Live GPS' : 'Status updates',
    privacy: 'Use fictional data for the prototype and restrict access by role',
    metric: /sales|price|demand|regression|forecast/i.test(prompt)
      ? 'Mean absolute error on a held-out sample'
      : 'F1 score on a held-out sample',
    dataSource: 'Identify an authorized sample and verify its coverage before use',
    channel: prompt.match(/instagram|email|campus radio|social media/i)?.[0] || 'Pilot one audience channel',
    owner: 'Project lead',
    approval: 'Project sponsor',
    offer: 'Test a paid pilot with potential customers',
    method: 'Pilot survey with voluntary participation',
  };
  const initial = createProjectSchema.parse({
    title,
    description: prompt.length >= 10 ? prompt : 'Project idea — ' + prompt,
    features,
    domain,
    workflow: track,
    projectType: technical ? 'Technical' : track === 'Research' ? 'Research' : 'Non-Technical',
    budget: 0,
    teamSize: 1,
    timeline: '8 weeks',
    experienceLevel: 'Beginner',
    expectedScale: 'Small',
    targetUsers: audience || match?.[2] || profile[0],
    constraints: offline ? ['Offline only'] : [],
    preferredTechnologies: technical ? tools.filter((t) => !excluded.includes(t)) : [],
    excludedTechnologies: technical ? excluded : [],
    existingSkills: technical ? skills : [],
    answers,
    ...explicit,
  });
  const checked = review(initial);
  const fields = checked.fields.filter((x) => x.field.startsWith('answers.')).map((x) => x.field.slice(8));
  initial.answers = Object.fromEntries(fields.map((k) => [k, answers[k]]));
  if (!review(initial).ready)
    throw new ValidationError('Open the detailed form to resolve conflicting requirements.');
  const assumed = [
    'title',
    'features',
    'domain',
    ...(!workflow ? ['workflow'] : []),
    ...(!audience ? ['targetUsers'] : []),
    ...['budget', 'timeline', 'teamSize', 'experienceLevel', 'expectedScale'].filter((k) => !(k in explicit)),
    ...fields.filter((k) => !(k === 'platform' && (mobile || web))).map((k) => 'answers.' + k),
  ];
  const questions = checked.fields
    .filter((q) => assumed.includes(q.field) && ['timeline', 'budget', 'teamSize'].includes(q.field))
    .slice(0, 3);
  const notes = [
    'Suggestions are editable. Review scope, data access and acceptance criteria before committing.',
  ];
  if (/₹|\binr\b|rupees?|€|£/i.test(prompt))
    notes.push(
      'Only USD budgets are supported. No currency conversion was applied. Enter a USD amount or keep the free-only plan.',
    );
  if (offline && /online payment|live gps/i.test(prompt))
    notes.push(
      'Offline-only conflicts with online payments or GPS sharing. The draft omits those integrations.',
    );
  return { input: { ...initial, assumed }, notes, questions };
}
