import { randomUUID } from 'node:crypto';
import { Types } from 'mongoose';
import { z } from 'zod';
import { ProjectModel } from './project.model';
import { ConflictError, NotFoundError } from '../../utils/errors';

const labels = z
  .object({
    accepted: z.union([z.literal(0), z.literal(1)]),
    days: z.number().int().positive().max(100000),
    monthly: z.number().finite().min(0).max(10000000).multipleOf(0.01),
    complexity: z.number().finite().min(0).max(100),
  })
  .strict();
const version = z.string().min(1).max(80);
export const outcomeAction = z.discriminatedUnion('action', [
  z
    .object({ action: z.literal('enroll'), version, consent: z.literal(true), beforeWork: z.literal(true) })
    .strict(),
  z.object({ action: z.literal('finish'), version, actual: labels, confirmed: z.literal(true) }).strict(),
  z.object({ action: z.literal('withdraw'), version }).strict(),
]);
const fields = [
  'difficulty',
  'experience',
  'team',
  'budget',
  'features',
  'weeks',
  'hours',
  'specialist',
  'regulated',
];
type ML = {
  inputs: Record<string, number>;
  modelVersion: string;
  successProbability: number;
  lateRisk: number;
  timelineWeeks: number;
  estimatedMonthlyCost: number;
  complexityScore: number;
  isFallback: boolean;
  benchmark?: { source: string };
};
export type Study = {
  code: string;
  track: ReturnType<typeof import('../../core/workflow/workflow').buildWorkflow>['track'];
  at: string;
  inputs: ML['inputs'];
  model: string;
  source: string;
  forecast: { accepted: number; late: number; duration: number; monthly: number; complexity: number };
  actual?: z.infer<typeof labels>;
  recorded?: string;
};
const conflict = () => new ConflictError('Project changed. Reload before saving.');
export async function outcomes(id: string, user: string, a?: z.infer<typeof outcomeAction>) {
  if (!Types.ObjectId.isValid(id)) throw new NotFoundError('Project not found');
  const owner = { _id: id, createdBy: user };
  const p = await ProjectModel.findOne(owner).select('+study +execution').lean();
  if (!p) throw new NotFoundError('Project not found');
  const s = p.snapshot as { workflow?: { track: Study['track'] }; mlPredictions?: ML } | undefined;
  const ml = s?.mlPredictions,
    track = s?.workflow?.track;
  let study: Study | undefined = p.study;
  const started = Object.values(p.execution || {}).some((b) => b?.revision);
  const reason =
    !track || !['Software', 'AI/ML'].includes(track)
      ? 'Only software and AI/ML forecasts are eligible.'
      : started
        ? 'Tracking must start before the first execution update.'
        : !ml || ml.isFallback || !ml.benchmark || fields.some((k) => !Number.isFinite(ml.inputs?.[k]))
          ? 'Reanalyze with the local ML service running.'
          : null;
  let stamp = p.updatedAt;
  if (a) {
    if (a.version !== stamp.toISOString()) throw conflict();
    if (a.action === 'enroll') {
      if (study || reason || !ml || !track) throw new ConflictError(reason || 'Already enrolled');
      study = {
        code: randomUUID(),
        track,
        at: new Date().toISOString(),
        model: ml.modelVersion,
        source: ml.benchmark!.source,
        inputs: Object.fromEntries(fields.map((k) => [k, ml.inputs[k]])),
        forecast: {
          accepted: ml.successProbability,
          late: ml.lateRisk,
          duration: ml.timelineWeeks,
          monthly: ml.estimatedMonthlyCost,
          complexity: ml.complexityScore,
        },
      };
    } else if (a.action === 'withdraw') {
      if (!study) throw conflict();
      study = undefined;
    } else {
      if (!study || track !== study.track) throw new ConflictError('Return to the enrolled workflow first.');
      study = { ...study, actual: a.actual, recorded: new Date().toISOString() };
    }
    const updated = await ProjectModel.findOneAndUpdate(
      { ...owner, updatedAt: stamp },
      study ? { $set: { study } } : { $unset: { study: 1 } },
      { new: true },
    )
      .select('updatedAt')
      .lean();
    if (!updated) throw conflict();
    stamp = updated.updatedAt;
  }
  return {
    study: study || null,
    reason,
    version: stamp.toISOString(),
    track,
    days: track ? p.execution?.[track]?.days : null,
  };
}
export async function portfolio(user: string, csv = false) {
  const rows = await ProjectModel.find({ createdBy: user, 'study.actual': { $exists: true } })
    .select('study')
    .lean();
  const studies = rows.map((r) => r.study!);
  if (csv) {
    const lines = studies.map((s) =>
      [
        s.code,
        ...fields.map((k) => s.inputs[k]),
        s.actual!.accepted,
        s.actual!.days / 7,
        s.actual!.monthly,
        s.actual!.complexity,
      ].join(','),
    );
    return (
      [['project_id', ...fields, 'accepted', 'duration', 'monthly', 'complexity'].join(','), ...lines].join(
        '\r\n',
      ) + '\r\n'
    );
  }
  const models = [...new Set(studies.map((s) => s.model))].map((model) => {
    const group = studies.filter((s) => s.model === model);
    const mean = (f: (s: Study) => number) => group.reduce((n, s) => n + f(s), 0) / group.length;
    const late = (s: Study) => Number(s.actual!.days / 7 > s.inputs.weeks);
    return {
      model,
      source: group[0].source,
      count: group.length,
      predicted: mean((s) => s.forecast.accepted),
      observed: mean((s) => s.actual!.accepted),
      acceptanceBrier: mean((s) => (s.forecast.accepted - s.actual!.accepted) ** 2),
      lateBrier: mean((s) => (s.forecast.late - late(s)) ** 2),
      durationMAE: mean((s) => Math.abs(s.forecast.duration - s.actual!.days / 7)),
      monthlyMAE: mean((s) => Math.abs(s.forecast.monthly - s.actual!.monthly)),
      complexityMAE: mean((s) => Math.abs(s.forecast.complexity - s.actual!.complexity)),
    };
  });
  return { count: studies.length, models };
}
