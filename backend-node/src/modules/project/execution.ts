import { Types } from 'mongoose';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { ProjectModel } from './project.model';
import { ConflictError, NotFoundError, ValidationError } from '../../utils/errors';
import type { buildWorkflow } from '../../core/workflow/workflow';

type Flow = ReturnType<typeof buildWorkflow>;
type Snapshot = {
  workflow: Flow;
  planning: { estimatedCost: number | null; feasibility: { current: { days: number; effort: number } } };
};
const version = z.string().min(1).max(100);
const id = z.string().min(1).max(50);
const amount = z.number().finite().min(0).max(10000000).multipleOf(0.01);
const state = z.enum(['Todo', 'Active', 'Done']);
export const actionSchema = z.discriminatedUnion('action', [
  z.object({ version, action: z.literal('move'), id, state }).strict(),
  z
    .object({
      version,
      action: z.literal('log'),
      id,
      hours: amount,
      cost: amount,
      note: z.string().trim().max(500),
    })
    .strict(),
  z.object({ version, action: z.literal('days'), days: z.number().int().min(0).max(100000) }).strict(),
  z
    .object({
      version,
      action: z.literal('add'),
      stage: z.number().int().positive(),
      title: z.string().trim().min(2).max(120),
    })
    .strict(),
  z.object({ version, action: z.literal('remove'), id }).strict(),
]);
type Entry = {
  state: z.infer<typeof state>;
  hours: number;
  cost: number;
  note: string;
  finished: string | null;
};
type Board = {
  revision: number;
  days: number | null;
  entries: Record<string, Entry>;
  extra: { id: string; stage: number; title: string }[];
};
export type Boards = Partial<Record<Flow['track'], Board>>;
const empty = (): Entry => ({ state: 'Todo', hours: 0, cost: 0, note: '', finished: null });
function build(flow: Flow, b: Board) {
  const tasks = flow.stages.flatMap((s) => {
    const stage = s.phaseIndex;
    const task = (id: string, title: string, requires: string[], custom = false) => ({
      id,
      title,
      stage,
      owner: s.owner,
      due: s.dueWeek,
      requires,
      custom,
      ...(b.entries[id] || empty()),
    });
    const required = s.dependsOn.map((n) => 'review-' + n);
    const work = [
      task('work-' + stage, s.description, required),
      ...b.extra.filter((t) => t.stage === stage).map((t) => task(t.id, t.title, required, true)),
    ];
    return [
      ...work,
      task(
        'review-' + stage,
        'Approve ' + s.deliverable,
        work.map((t) => t.id),
      ),
    ];
  });
  return tasks.map((t) => ({
    ...t,
    blocked: t.requires.filter((k) => tasks.find((x) => x.id === k)?.state !== 'Done'),
    locked: tasks.some((x) => x.requires.includes(t.id) && x.state !== 'Todo'),
  }));
}
export async function execution(id: string, user: string, a?: z.infer<typeof actionSchema>) {
  if (!Types.ObjectId.isValid(id)) throw new NotFoundError('Project not found');
  const owner = { createdBy: user, _id: id };
  const p = await ProjectModel.findOne(owner).select('+execution').lean();
  if (!p) throw new NotFoundError('Project not found');
  const snap = p.snapshot as Snapshot | undefined;
  if (!snap?.workflow?.stages?.length || !snap.planning?.feasibility)
    throw new ConflictError('Analyze the project before tracking work.');
  const { workflow: flow, planning } = snap;
  const track = flow.track;
  const b: Board = p.execution?.[track] ?? { revision: 0, days: null, entries: {}, extra: [] };
  let stamp = p.updatedAt;
  const token = () => stamp.toISOString() + '-' + b.revision;
  const stale = () => new ConflictError('This board has changed. Reload and try again.');
  if (a) {
    if (a.version !== token()) throw stale();
    const tasks = build(flow, b);
    if (a.action === 'days') b.days = a.days;
    else if (a.action === 'add') {
      const review = tasks.find((t) => t.id === 'review-' + a.stage);
      if (!review || b.extra.length >= 50)
        throw new ValidationError('Choose a valid stage with fewer than 50 extra tasks across this board.');
      if (review.state !== 'Todo')
        throw new ConflictError('Return the approval task to To do before adding work.');
      b.extra.push({ id: randomUUID(), stage: a.stage, title: a.title });
    } else {
      const t = tasks.find((x) => x.id === a.id);
      if (!t) throw new ValidationError('Unknown task');
      const e = b.entries[t.id] ?? empty();
      if (a.action === 'remove') {
        if (!t.custom || t.state !== 'Todo' || t.hours || t.cost || t.note)
          throw new ConflictError('Only empty custom tasks in To do can be removed.');
        b.extra = b.extra.filter((x) => x.id !== t.id);
        delete b.entries[t.id];
      } else {
        if (a.action === 'move') {
          if (t.blocked.length && a.state !== 'Todo')
            throw new ConflictError('Complete the prerequisites first.');
          if (t.locked && a.state !== 'Done')
            throw new ConflictError('Return dependent tasks to To do first.');
          e.state = a.state;
          e.finished = a.state === 'Done' ? (e.finished ?? new Date().toISOString()) : null;
        } else {
          if (t.blocked.length) throw new ConflictError('Complete the prerequisites first.');
          Object.assign(e, { cost: a.cost, hours: a.hours, note: a.note });
        }
        b.entries[t.id] = e;
      }
    }
    const prior = b.revision++;
    const key = 'execution.' + track;
    const saved = await ProjectModel.findOneAndUpdate(
      { ...owner, updatedAt: p.updatedAt, [key + '.revision']: prior || { $exists: false } },
      { $set: { [key]: b } },
      { new: true },
    )
      .select('updatedAt')
      .lean();
    if (!saved) throw stale();
    stamp = saved.updatedAt;
  }
  const tasks = build(flow, b);
  const milestones = flow.stages.map((s) => {
    const items = tasks.filter((t) => t.stage === s.phaseIndex);
    return {
      stage: s.phaseIndex,
      name: s.name,
      title: s.deliverable,
      due: s.dueWeek,
      finished: items[items.length - 1].finished,
      done: items.filter((t) => t.state === 'Done').length,
      total: items.length,
    };
  });
  const done = tasks.filter((x) => x.state === 'Done').length;
  const sum = (k: 'cost' | 'hours') => tasks.reduce((n, t) => n + Math.round(t[k] * 100), 0) / 100;
  const cost = sum('cost'),
    hours = sum('hours');
  const { days, effort } = planning.feasibility.current;
  const late = milestones.filter(
    (m) => !m.finished && b.days != null && b.days > Math.min(days, m.due * 7),
  ).length;
  return {
    version: token(),
    track,
    tasks,
    milestones,
    done,
    percent: Math.round((done * 100) / tasks.length),
    late,
    blocked: tasks.filter((t) => t.blocked.length).length,
    actual: { cost, hours, days: b.days },
    plan: { cost: planning.estimatedCost ?? null, hours: effort, days, budget: p.budget ?? null },
  };
}
