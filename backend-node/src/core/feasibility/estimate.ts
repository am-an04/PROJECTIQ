import { z } from 'zod';
import type { RawProjectInput } from '../preprocessing/preprocessing.types';
import { durationDays } from '../scoring/scoring.utils';
import { buildWorkflow } from '../workflow/workflow';

const money = z.number().finite().min(0).max(10000000).multipleOf(0.01);
export const resourceSchema = z
  .object({
    hoursPerWeek: z.number().min(1).max(80),
    effortHours: z.number().int().min(1).max(1000000),
    hourlyRate: money,
    fixedCost: money,
    monthlyCost: money,
    reservePercent: z.number().min(0).max(100),
  })
  .partial()
  .strict();
export type Resources = z.infer<typeof resourceSchema>;
const round = (x: number) => Math.round(x * 100) / 100;
const usd = (n: number) => '$' + n.toFixed(2);
export function estimate(input: RawProjectInput, flow = buildWorkflow(input)) {
  const r = input.resources ?? {};
  const team = input.teamSize ?? 1,
    hours = r.hoursPerWeek ?? 15;
  const duration = durationDays(input.timeline);
  const days = Number.isFinite(duration) && duration > 0 ? duration : 56;
  const units = Math.max(1, new Set(input.features?.map((f) => f.trim().toLowerCase()).filter(Boolean)).size);
  const perUnit = {
    Software: 16,
    'AI/ML': 24,
    Research: 18,
    Business: 12,
    Marketing: 10,
    Management: 8,
    General: 10,
  }[flow.track];
  const factor = input.experienceLevel === 'Beginner' ? 1.3 : input.experienceLevel === 'Expert' ? 0.85 : 1;
  const effort = r.effortHours ?? Math.ceil((16 + units * perUnit) * factor);
  const capacityPerWeek = team * hours * 0.8;
  const budget = input.budget ?? 0,
    reserve = r.reservePercent ?? 10;
  const missing = (['hourlyRate', 'fixedCost', 'monthlyCost'] as const).filter((k) => r[k] == null);
  const complete = !missing.length && input.budget != null;
  function scenario(name: string, work: number, length: number) {
    const labor = round(work * (r.hourlyRate ?? 0)),
      fixed = r.fixedCost ?? 0,
      recurring = round(((r.monthlyCost ?? 0) * length) / 30);
    const contingency = round(((labor + fixed + recurring) * reserve) / 100);
    const total = round(labor + fixed + recurring + contingency);
    const capacity = (capacityPerWeek * length) / 7;
    const balance = round(budget - total),
      gap = Math.max(0, Math.ceil(work - capacity - 1e-8));
    const status = gap || balance < 0 ? 'Needs changes' : complete ? 'Fits assumptions' : 'Costs incomplete';
    return {
      name,
      effort: work,
      days: length,
      capacity: round(capacity),
      gap,
      labor,
      fixed,
      recurring,
      contingency,
      total,
      balance,
      status,
    };
  }
  const current = scenario('Requested plan', effort, days);
  const neededDays = Math.ceil((effort * 7) / capacityPerWeek);
  const requiredTeam = Math.ceil((effort * 7) / (days * hours * 0.8));
  const alternatives = [];
  if (current.gap) alternatives.push(scenario('Extend the deadline to fit the work', effort, neededDays));
  if (effort >= 4)
    alternatives.push(scenario('Pilot at about 70% of the work', Math.ceil(effort * 0.7), days));
  if (current.balance < 0 && !current.gap && current.recurring > 0 && neededDays < days)
    alternatives.push(scenario('Finish earlier to cut recurring costs', effort, neededDays));
  const risks: { risk: string; impact: 'High' | 'Medium' | 'Low'; mitigation: string }[] = [];
  if (current.gap)
    risks.push({
      risk: 'Short by ' + current.gap + ' work hours',
      impact: 'High',
      mitigation:
        'Allow at least ' +
        neededDays +
        ' days or confirm availability for ' +
        requiredTeam +
        ' people at the same hours.',
    });
  if (current.balance < 0)
    risks.push({
      risk: 'Budget shortfall of ' + usd(-current.balance),
      impact: 'High',
      mitigation: 'Secure additional funding or reduce scope and reprice the plan.',
    });
  if (!complete)
    risks.push({
      risk: 'Missing cost inputs',
      impact: 'High',
      mitigation: 'Confirm the budget and enter ' + missing.join(', ') + '. Use 0 for confirmed free items.',
    });
  if (!current.gap && effort > current.capacity * 0.9)
    risks.push({
      risk: 'Less than 10% spare capacity',
      impact: 'Medium',
      mitigation: 'Move optional work beyond the deadline.',
    });
  if (team === 1)
    risks.push({
      risk: 'Single owner dependency',
      impact: 'Medium',
      mitigation: 'Document handover steps and identify a backup reviewer.',
    });
  risks.push({ risk: flow.risk, impact: 'Medium', mitigation: flow.mitigation });
  if (complete && current.status === 'Fits assumptions')
    risks.push({
      risk: 'Cost changes',
      impact: current.balance < budget * 0.1 ? 'Medium' : 'Low',
      mitigation: 'Check actual spend against the remaining balance every week.',
    });
  const weights = [15, 20, 35, 20, 10];
  let cumulative = 0;
  const allocation = flow.stages.map((s, i) => {
    const before = Math.round((effort * cumulative) / 100);
    cumulative += weights[i];
    return { stage: s.name, owner: s.owner, hours: Math.round((effort * cumulative) / 100) - before };
  });
  const score = Math.floor(
    100 * Math.min(1, current.capacity / effort, current.total ? budget / current.total : 1),
  );
  const assumptions = [
    r.effortHours
      ? 'Manual work estimate'
      : 'Rough estimate from (16 setup hours + ' +
        units +
        ' items × ' +
        perUnit +
        ' h) × ' +
        factor +
        ' for experience, rounded up.',
    team +
      ' people × ' +
      hours +
      ' h/week each' +
      (r.hoursPerWeek == null ? ' (default)' : '') +
      ' × 80% focused time. Assumes parallel work.',
    'USD ' +
      (r.hourlyRate ?? '?') +
      '/work hour, ' +
      (r.fixedCost ?? '?') +
      ' one-time, ' +
      (r.monthlyCost ?? '?') +
      ' per 30 days prorated, ' +
      reserve +
      '% cost reserve.',
    complete
      ? 'Check quotes and team availability before committing.'
      : 'Only known expenses are counted. Missing costs remain unknown.',
  ];
  const markdown = [
    '## Feasibility — ' + current.status,
    'Work ' +
      effort +
      ' h · Capacity ' +
      current.capacity +
      ' h · Required team ' +
      requiredTeam +
      ' · Minimum ' +
      neededDays +
      ' days',
    'Budget ' +
      usd(budget) +
      ' · Labor ' +
      (r.hourlyRate == null ? 'unknown' : usd(current.labor)) +
      ' · Fixed ' +
      (r.fixedCost == null ? 'unknown' : usd(current.fixed)) +
      ' · Recurring ' +
      (r.monthlyCost == null ? 'unknown' : usd(current.recurring)) +
      ' · Reserve ' +
      usd(current.contingency) +
      ' · Total known ' +
      usd(current.total) +
      ' · Balance ' +
      usd(current.balance),
    ...assumptions,
    ...allocation.map((a) => '- ' + a.stage + ' · ' + a.owner + ' · ' + a.hours + ' h'),
    ...risks.map((x) => '- ' + x.impact + ' — ' + x.risk + '. ' + x.mitigation),
    ...alternatives.map(
      (x) =>
        '- ' +
        x.name +
        ' · ' +
        x.effort +
        ' h · ' +
        x.days +
        ' days · ' +
        usd(x.total) +
        ' known · ' +
        x.status,
    ),
  ].join('\n\n');
  return {
    current: {
      ...current,
      labor: r.hourlyRate == null ? null : current.labor,
      fixed: r.fixedCost ?? null,
      recurring: r.monthlyCost == null ? null : current.recurring,
    },
    budget,
    requiredTeam,
    neededDays,
    alternatives,
    assumptions,
    allocation,
    risks,
    complete,
    score,
    markdown,
  };
}
