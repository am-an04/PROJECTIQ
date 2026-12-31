import { z } from 'zod';
import type { RawProjectInput } from '../../core/preprocessing/preprocessing.types';
import { buildWorkflow } from '../../core/workflow/workflow';
import { estimate } from '../../core/feasibility/estimate';

const version = '7.1';
type Flow = ReturnType<typeof buildWorkflow>;
type Track = Flow['track'];
const dimensions = {
  technicalQuality: 'Delivery quality',
  security: 'Security and privacy',
  scalability: 'Scalability',
  maintainability: 'Maintainability',
  innovation: 'Innovation evidence',
  industry: 'Industry readiness',
  resources: 'Resource fit',
};
type Dimension = keyof typeof dimensions;
type Priority = 'High' | 'Medium' | 'Low';
type Rule = { id: string; dimension: Dimension; title: string; action: string; priority: Priority };
type Check = Rule & { met: boolean; evidence: string; source: 'Project data' | 'Self-reported' };
export function evidenceFields(track: Track): Rule[] {
  const software = track === 'Software' || track === 'AI/ML';
  const research = track === 'Research';
  const pilot = {
    Software: 'Run the main user journey and a failure case. Record the test results.',
    'AI/ML': 'Compare a baseline and the candidate model on the same held-out data. Record both results.',
    Research: 'Pilot the research protocol and record sampling limitations.',
    Marketing: 'Compare conversion against a baseline and record the attribution window.',
    Business: 'Test demand with potential buyers and record the observed willingness to pay.',
    Management: 'Run a sample approval cycle and record delays and escalation outcomes.',
    General: 'Pilot a deliverable with the intended audience and document feedback.',
  }[track];
  const rows: Rule[] = [];
  const add = (
    id: string,
    dimension: Dimension,
    title: string,
    action: string,
    priority: Priority = 'Medium',
  ) => rows.push({ id, dimension, title, action, priority });
  add('pilot', 'technicalQuality', 'Validation results', pilot, 'High');
  add(
    'access',
    'security',
    software ? 'Access checks' : 'Controlled access',
    software
      ? 'Identify protected operations and record an allowed and a denied access test.'
      : 'Document who may view, change and share project records.',
    'High',
  );
  add(
    'retention',
    'security',
    'Data handling',
    'Identify the data collected, retention period and deletion process. Document any decision to collect no personal data.',
    'High',
  );
  add(
    'recovery',
    'security',
    'Recovery exercise',
    software
      ? 'Restore a backup in a test environment and record the outcome.'
      : 'Check that a replacement owner can recover the latest approved records.',
  );
  add(
    'capacity',
    'scalability',
    software ? 'Load test' : 'Capacity trial',
    software
      ? 'Test the stated load and record latency and errors.'
      : 'Trial a larger group or sample and record the bottleneck.',
  );
  add(
    'limits',
    'scalability',
    'Overload plan',
    software
      ? 'Define capacity limits and test how the system handles excess requests.'
      : 'Set a maximum workload and name the person who handles overflow.',
  );
  add(
    'handover',
    'maintainability',
    'Handover instructions',
    software
      ? 'Document setup, configuration and test commands. Have a teammate try them.'
      : 'Write a repeatable procedure and ask another person to follow it.',
  );
  add(
    'changes',
    'maintainability',
    'Change control',
    software
      ? 'Record a reviewed change with its version and regression test.'
      : 'Document a revision, who approved it and how earlier versions are recovered.',
  );
  add(
    'ownership',
    'maintainability',
    'Ownership',
    software
      ? 'Map module boundaries and name the owner for each interface.'
      : 'Assign an owner and backup to every major deliverable.',
    'Low',
  );
  add(
    'baseline',
    'innovation',
    'Existing alternative',
    'Name an existing approach and describe one limitation for the target audience.',
  );
  add(
    'difference',
    'innovation',
    'Distinct contribution',
    'Explain what your approach changes and why it matters for the target audience.',
  );
  add(
    'comparison',
    'innovation',
    'Measured benefit',
    'Compare both approaches with the same metric and record the results.',
    'Low',
  );
  add(
    'release',
    'industry',
    software ? 'Release and rollback' : 'Approval and fallback',
    software
      ? 'Rehearse deployment and rollback. Record the release criteria and outcome.'
      : 'Name the approver and rehearse the fallback if a milestone fails.',
    'High',
  );
  add(
    'monitor',
    'industry',
    software ? 'Monitoring' : 'Outcome review',
    software
      ? 'Specify an alert threshold and document a response exercise.'
      : 'Set a review date, indicator threshold and escalation owner.',
  );
  add(
    'audit',
    'industry',
    research ? 'Reproducibility review' : 'Independent review',
    research
      ? 'Have a peer reproduce a result from the recorded method and source.'
      : 'Record reviewer feedback, the decision and remaining issues.',
    'Low',
  );
  return rows;
}
const ids = new Set(evidenceFields('Software').map((f) => f.id));
export const evidenceSchema = z
  .array(
    z.object({
      id: z.string().refine((id) => ids.has(id), 'Unknown review field'),
      note: z
        .string()
        .trim()
        .min(12, 'Provide at least 12 characters or leave the review field blank.')
        .max(600),
    }),
  )
  .max(ids.size)
  .refine((rows) => new Set(rows.map((r) => r.id)).size === rows.length, 'Duplicate review field');
type Summary = {
  version: string;
  track: Track;
  overall: number;
  scores: Record<string, number>;
  met: string[];
};
export function assessDesign(input: RawProjectInput, previous?: Summary) {
  const flow = buildWorkflow(input),
    plan = estimate(input, flow);
  const notes = new Map(input.evidence?.map((e) => [e.id, e.note]));
  const checks: Check[] = evidenceFields(flow.track).map((rule) => {
    const note = notes.get(rule.id);
    return { ...rule, source: 'Self-reported', met: !!note, evidence: note || 'No review note supplied' };
  });
  function check(
    id: string,
    dimension: Dimension,
    title: string,
    met: boolean,
    evidence: string,
    action: string,
    priority: Priority = 'Medium',
  ) {
    checks.push({ id, dimension, title, met, evidence, action, priority, source: 'Project data' });
  }
  const count = new Set(input.features?.map((s) => s.trim().toLowerCase()).filter(Boolean)).size;
  check(
    'scope',
    'technicalQuality',
    'Scope breakdown',
    count >= 2,
    count + ' distinct deliverables',
    'Split the main deliverable into at least two independently reviewable parts.',
  );
  check(
    'outcome',
    'technicalQuality',
    'Recorded outcome',
    !!input.answers?.outcome?.trim(),
    input.answers?.outcome || 'Missing outcome',
    'Define an acceptance test for the first milestone.',
  );
  check(
    'scale',
    'scalability',
    'Numeric scale target',
    /\b[1-9]\d*(?:[.,]\d+)?\s*[a-z%]/i.test(input.expectedScale || ''),
    input.expectedScale || 'Missing scale',
    'Specify a positive quantity with a unit, such as 500 participants or 100 requests per second.',
  );
  check(
    'hours',
    'resources',
    'Team capacity',
    plan.current.gap === 0 && !!input.teamSize && !!input.timeline,
    plan.current.effort + ' h required · ' + plan.current.capacity + ' h available',
    'Confirm staffing and allow at least ' +
      plan.neededDays +
      ' days at the stated availability, or reduce scope.',
    'High',
  );
  check(
    'prices',
    'resources',
    'Cost inputs',
    plan.complete,
    plan.complete ? 'All three cost inputs supplied' : 'Incomplete pricing',
    'Enter labor, fixed and recurring costs. Enter zero only for confirmed free items.',
    'High',
  );
  check(
    'budget',
    'resources',
    'Budget fit',
    plan.complete && plan.current.balance >= 0,
    'Known cost $' + plan.current.total + ' · Budget $' + plan.budget,
    plan.current.balance < 0
      ? 'Reduce spending or fund the $' + Math.abs(plan.current.balance) + ' gap.'
      : 'Complete pricing and check the total against your budget.',
    'High',
  );
  const scores: Record<string, number> = {};
  const groups = (Object.keys(dimensions) as Dimension[]).map((key) => {
    const items = checks.filter((c) => c.dimension === key);
    const score = Math.round((100 * items.filter((c) => c.met).length) / items.length);
    scores[key] = score;
    return { key, label: dimensions[key], score, items };
  });
  const met = checks.filter((c) => c.met).map((c) => c.id);
  const overall = Math.round((100 * met.length) / checks.length);
  const summary: Summary = { version, track: flow.track, overall, scores, met };
  const order = { High: 0, Medium: 1, Low: 2 };
  const actions = checks
    .filter((c) => !c.met)
    .sort(
      (a, b) =>
        order[a.priority] - order[b.priority] ||
        Number(a.source === 'Self-reported') - Number(b.source === 'Self-reported'),
    );
  const comparison =
    previous?.version === version && previous.track === flow.track
      ? {
          before: previous.overall,
          delta: overall - previous.overall,
          rows: groups.map((g) => ({ label: g.label, before: previous.scores[g.key], after: g.score })),
          gained: checks.filter((c) => c.met && !previous.met.includes(c.id)).map((c) => c.title),
          lost: checks.filter((c) => !c.met && previous.met.includes(c.id)).map((c) => c.title),
        }
      : null;
  const high = actions.filter((c) => c.priority === 'High').length;
  const status = high
    ? high + ' high-priority gaps'
    : actions.length
      ? 'Review remaining gaps'
      : 'All checks documented';
  const disclaimer =
    'Measures documented design coverage. Notes are self-reported. Code, security, market uniqueness and production readiness have not been independently verified.';
  const markdown = [
    '## Design review · ' + overall + '/100',
    status,
    disclaimer,
    ...groups.map(
      (g) =>
        '### ' +
        g.label +
        ' · ' +
        g.score +
        '/100\n' +
        g.items
          .map((c) => '- ' + c.title + ' — ' + (c.met ? c.source + ' · ' + c.evidence : 'Open'))
          .join('\n'),
    ),
    '### Prioritized improvements',
    ...actions.map((c) => '- ' + c.priority + ' · ' + c.title + ' — ' + c.action),
    ...(comparison
      ? [
          '### Previous save compared with current design',
          comparison.before + ' → ' + overall,
          ...comparison.rows.map((r) => '- ' + r.label + ' · ' + r.before + ' → ' + r.after),
          'Newly covered — ' + (comparison.gained.join(', ') || 'None'),
          'Reopened — ' + (comparison.lost.join(', ') || 'None'),
        ]
      : []),
  ].join('\n\n');
  return { summary, groups, actions, comparison, status, disclaimer, markdown };
}
export type Baseline = Summary;
