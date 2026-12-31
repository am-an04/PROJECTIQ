import { ProjectModel } from '../project/project.model';
import { Types } from 'mongoose';
import { NotFoundError, ConflictError, ValidationError } from '../../utils/errors';
import type { RawProjectInput } from '../../core/preprocessing/preprocessing.types';
import { buildWorkflow } from '../../core/workflow/workflow';
import { requirementService } from '../../core/requirement/requirement.service';
import { scoringService } from '../../core/scoring/scoring.service';
import { z } from 'zod';

const catalog = [
  ['Clinic scheduling', 'Patient appointments, doctor availability, visit reminders'],
  ['Store inventory', 'Product catalog, order management, stock alerts'],
  ['Course portal', 'Student enrollment, assignments, progress tracking'],
  ['Expense tracker', 'Expense categories, monthly budget, spending trends'],
  ['Team task board', 'Task assignment, deadlines, status tracking'],
  ['Demand forecasting', 'Sales data, demand prediction, model evaluation'],
  ['Document classification', 'Text classification, training data, prediction errors'],
  ['Customer research', 'Survey design, interviews, thematic analysis'],
  ['Pilot business plan', 'Customer segments, pricing, unit costs'],
  ['Outreach campaign', 'Audience segmentation, channel testing, conversion tracking'],
  ['Event coordination', 'Volunteer scheduling, approval process, handover'],
  ['Community workshop', 'Participant registration, learning activities, feedback'],
];
const stop = new Set(
  'the a an to and or of in as is be will are on for by it with our from that this build create manage project app system using platform application users user'.split(
    ' ',
  ),
);
function terms(text: string) {
  return (
    text
      .normalize('NFKC')
      .toLowerCase()
      .match(/[\p{L}\p{N}]+/gu) || []
  )
    .filter((t) => t.length > 1 && !stop.has(t))
    .slice(0, 600)
    .map((t) => (t.length > 4 && !t.endsWith('ss') ? t.replace(/s$/, '') : t));
}
type Idea = Pick<RawProjectInput, 'title' | 'description' | 'features'>;
function vector(p: Idea) {
  const counts = new Map<string, number>();
  for (const [text, weight] of [
    [p.title, 2],
    [p.description, 1],
    [(p.features || []).join(' '), 3],
  ] as const)
    for (const t of terms(text)) counts.set(t, (counts.get(t) || 0) + weight);
  return counts;
}
function similarity(current: Idea, others: Idea[]) {
  const vectors = [current, ...others].map(vector);
  const freq = new Map<string, number>();
  for (const v of vectors) for (const t of v.keys()) freq.set(t, (freq.get(t) || 0) + 1);
  for (const v of vectors) {
    let sum = 0;
    for (const [t, n] of v) {
      const w = (1 + Math.log(n)) * (1 + Math.log((vectors.length + 1) / (1 + freq.get(t)!)));
      v.set(t, w);
      sum += w * w;
    }
    if (sum) for (const [t, w] of v) v.set(t, w / Math.sqrt(sum));
  }
  const [first, ...rest] = vectors;
  return rest.map((v) => {
    const words = [...first.keys()].sort((a, b) => first.get(b)! - first.get(a)!);
    const shared = words.filter((t) => v.has(t));
    const score =
      first.size && v.size
        ? Math.min(100, Math.round(100 * shared.reduce((n, t) => n + first.get(t)! * v.get(t)!, 0)))
        : null;
    return { score, shared: shared.slice(0, 6), distinct: words.filter((t) => !v.has(t)).slice(0, 6) };
  });
}
export function refine(input: RawProjectInput) {
  const flow = buildWorkflow(input);
  const items = [...new Set((input.features || []).map((f) => f.trim()).filter(Boolean))];
  const first = items[0] || input.title;
  const audience = input.targetUsers || 'the intended audience';
  const outcome = input.answers?.outcome;
  const scope = items.slice(0, 3).join(', ') || input.title;
  const brief = [
    input.title + ' serves ' + audience + '.',
    'Start with ' + scope + '.',
    flow.method ? 'Approach — ' + flow.method + '.' : '',
    outcome ? 'Acceptance criterion — ' + outcome : '',
    input.timeline
      ? 'Review delivery after ' + input.timeline + ' with a team of ' + input.teamSize + '.'
      : '',
    input.budget != null ? 'Budget ceiling — $' + input.budget + '.' : '',
    flow.mitigation,
  ]
    .filter(Boolean)
    .join(' ');
  const variants: Record<typeof flow.track, [string, string, string]> = {
    Software: ['Accessibility review', 'Accessible task flow', 'Completion and error tracking'],
    'AI/ML': ['Model reliability study', 'Baseline comparison', 'Error analysis by subgroup'],
    Research: ['Replication study', 'Independent sample', 'Compare findings and limitations'],
    Marketing: ['Channel comparison', 'Controlled channel pilot', 'Compare cost per conversion'],
    Business: ['Pricing experiment', 'Test two price points', 'Measure willingness to pay'],
    Management: ['Process improvement', 'Map approval bottlenecks', 'Compare turnaround time'],
    General: ['Impact evaluation', 'Collect participant feedback', 'Compare outcomes before and after'],
  };
  const [name, a, b] = variants[flow.track];
  const suggestions = [
    {
      title: input.title + ' pilot',
      description: 'Test ' + first + ' with a small group of ' + audience + ' before expanding the scope.',
      features: [first, 'Pilot feedback and acceptance review'],
      why: 'Reduce initial scope and test the main assumption first.',
    },
    {
      title: name + ' for ' + input.title,
      description:
        'Evaluate ' + first + ' for ' + audience + ' through a focused ' + name.toLowerCase() + '.',
      features: [a, b],
      why: 'Investigate a different question and collect evidence for ' + input.title + '.',
    },
  ];
  return {
    brief,
    suggestions,
    deferred: items.slice(3),
    questions: [
      ...(items.length < 2 ? ['What is the smallest independently testable deliverable?'] : []),
      ...(!/\d/.test(outcome || '') ? ['What observation or threshold will count as success?'] : []),
      ...(!input.constraints?.length ? ['Which limitation could prevent delivery?'] : []),
      'What does ' + first + ' improve over the current approach for ' + audience + '?',
    ],
  };
}
type Summary = {
  workflow?: { track: string };
  evaluation?: { review?: { summary: { overall: number; version: string } } };
  planning?: { estimatedCost?: number | null; feasibility?: { current: { effort: number; status: string } } };
  recommendations?: { technology: { name: string } }[];
  career?: { role: string; roadmap: { topic: string; exercise: string }[] };
};
type Row = RawProjectInput & { _id: Types.ObjectId; snapshot?: unknown; completedLessons?: string[] };
function summary(p: Row) {
  const s = p.snapshot as Summary;
  return {
    id: String(p._id),
    title: p.title,
    workflow: s.workflow?.track || p.projectType,
    scope: p.features || [],
    budget: p.budget,
    timeline: p.timeline,
    team: p.teamSize,
    tools: s.recommendations?.map((r) => r.technology.name) || [],
    effort: s.planning?.feasibility?.current.effort ?? null,
    cost: s.planning?.estimatedCost ?? null,
    status: s.planning?.feasibility?.current.status,
    coverage: s.evaluation?.review?.summary.overall ?? null,
    version: s.evaluation?.review?.summary.version,
  };
}
export const lessonSchema = z.object({ id: z.string().min(1).max(120), done: z.boolean() }).strict();
export async function insights(id: string, userId: string, change?: z.infer<typeof lessonSchema>) {
  if (!Types.ObjectId.isValid(id)) throw new NotFoundError('Project not found');
  const owner = { createdBy: userId };
  const doc = await ProjectModel.findOne({ ...owner, _id: id }).lean();
  if (!doc) throw new NotFoundError('Project not found');
  if (!doc.snapshot) throw new ConflictError('Analyze your project first.');
  const p = doc as Row;
  const flow = buildWorkflow(p);
  const inputs = refine(p);
  const ranking = scoringService.rank(p, requirementService.analyzeRequirements(p));
  const balanced =
    p.priority && p.priority !== 'Balanced'
      ? scoringService.rank({ ...p, priority: 'Balanced' }, requirementService.analyzeRequirements(p))
      : ranking;
  const decisions = ranking.recommendations.map((r) => {
    const old = balanced.recommendations.find((x) => x.category === r.category);
    return {
      name: r.technology.name,
      role: r.category,
      balanced: old?.technology.name,
      reasons: r.reasons,
      alternative: r.comparisons[0]?.name,
      tradeoff: r.comparisons[0]?.tradeoff,
    };
  });
  const career = (p.snapshot as Summary).career;
  const lessons = ranking.recommendations
    .map((r, i) => {
      const known = r.factors.skills === 100 && r.evidence.skills.startsWith('Matches');
      const prefix = known
        ? 'Apply your existing knowledge'
        : p.experienceLevel === 'Beginner'
          ? 'Complete a guided example'
          : 'Build a small independent prototype';
      const example = p.features?.[i % Math.max(1, p.features.length)] || p.title;
      return {
        id: flow.track + '-' + r.technology.id,
        topic: r.technology.name,
        task:
          prefix +
          ' with ' +
          r.technology.name +
          ' for ' +
          example +
          '. ' +
          (flow.software
            ? 'Demonstrate one success and one failure case.'
            : 'Record the method and obtain feedback on the deliverable.'),
        known,
      };
    })
    .sort((a, b) => Number(a.known) - Number(b.known));
  for (const item of career?.roadmap || [])
    lessons.push({
      id: flow.track + '-career-' + career!.role + '-' + item.topic,
      topic: item.topic,
      task: item.exercise,
      known: false,
    });
  const completed = new Set(p.completedLessons || []);
  if (change) {
    if (!lessons.some((l) => l.id === change.id)) throw new ValidationError('Unknown learning task');
    const ok = await ProjectModel.updateOne(
      { ...owner, _id: id, updatedAt: doc.updatedAt },
      change.done
        ? { $addToSet: { completedLessons: change.id } }
        : { $pull: { completedLessons: change.id } },
    );
    if (!ok.matchedCount) throw new ConflictError('Reload the learning plan before changing progress.');
    if (change.done) completed.add(change.id);
    else completed.delete(change.id);
  }
  const peers = await ProjectModel.find({
    ...owner,
    _id: { $ne: id },
    'snapshot.requirement': { $exists: true },
  })
    .select(
      'title description features projectType budget teamSize timeline snapshot.workflow.track snapshot.recommendations.technology.name snapshot.evaluation.review.summary snapshot.planning.estimatedCost snapshot.planning.feasibility.current',
    )
    .sort({ updatedAt: -1, _id: 1 })
    .limit(100)
    .lean();
  const examples = catalog.map(([title, description]) => ({
    title,
    description: '',
    features: description.split(', '),
  }));
  const matches = similarity(p, [...peers, ...examples]);
  const saved = peers
    .map((row, i) => ({ ...summary(row as Row), ...matches[i] }))
    .sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
  const references = examples
    .map((row, i) => ({ ...row, ...matches[i + saved.length] }))
    .sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
  const nearest = [...saved, ...references].sort((a, b) => (b.score ?? -1) - (a.score ?? -1))[0];
  return {
    ...inputs,
    current: summary(p),
    saved,
    references: references.slice(0, 3),
    referenceCount: examples.length,
    distinctiveness: nearest.score == null ? null : 100 - nearest.score,
    nearest: nearest.title,
    distinct: nearest.distinct,
    priority: p.priority || 'Balanced',
    weights: ranking.weights,
    decisions,
    lessons: lessons.map((l) => ({ ...l, done: completed.has(l.id) })),
    career: career?.role,
  };
}
