import { z } from 'zod';
import { Types } from 'mongoose';
import { extract } from './idea';
import { ProjectModel } from '../project/project.model';
import { createProjectSchema } from '../project/project.schema';
import { projectService } from '../project/project.service';
import { ConflictError, NotFoundError, ValidationError } from '../../utils/errors';
import { estimate } from '../../core/feasibility/estimate';
import { buildWorkflow } from '../../core/workflow/workflow';
import { review } from '../../core/requirement/clarification';

export const mentorSchema = z
  .object({ message: z.string().trim().min(2).max(400), applyVersion: z.string().datetime().optional() })
  .strict();
type Snapshot = {
  recommendations?: { technology: { name: string }; reasons: string[]; alternatives?: { name: string }[] }[];
  evaluation?: { review?: { actions?: { action: string }[] } };
  architecture?: {
    architecturalPattern?: string;
    databaseArchitecture?: string;
    apiArchitecture?: string;
    deploymentArchitecture?: string;
    design?: { markdown?: string };
  };
  career?: { role: string; roadmap?: { exercise: string }[] };
  mlPredictions?: { modelVersion: string; successProbability?: number; benchmark?: { source: string } };
  planning?: { learningPath?: { technology: string; steps: string[] }[] };
};
export async function mentor(
  id: string,
  user: string,
  { message, applyVersion }: z.infer<typeof mentorSchema>,
) {
  if (!Types.ObjectId.isValid(id)) throw new NotFoundError('Project not found');
  const p = await ProjectModel.findOne({ _id: id, createdBy: user }).select('+execution');
  if (!p) throw new NotFoundError('Project not found');
  if (!p.snapshot) throw new ConflictError('Analyze this project first.');
  const current = createProjectSchema.parse(p.toObject());
  const s = p.snapshot as Snapshot;
  const flow = buildWorkflow(current);
  const plan = estimate(current, flow);
  const version = p.updatedAt.toISOString();
  if (applyVersion && version !== applyVersion)
    throw new ConflictError('The plan changed. Ask again to preview the latest version.');
  if (/₹|\binr\b|rupees?|€|£/i.test(message))
    return {
      reply: 'The planner uses USD. Enter a converted amount such as “Budget $100”. No change was made.',
    };
  const patch: Record<string, unknown> = extract(message);
  const target = message.match(/^(?:set|change) (?:the )?(audience|goal|title) (?:to )?(.{3,100})$/i);
  if (target) {
    for (const k of Object.keys(patch)) delete patch[k];
    if (target[1].toLowerCase() === 'goal') patch.answers = { ...current.answers, outcome: target[2] };
    else patch[target[1].toLowerCase() === 'title' ? 'title' : 'targetUsers'] = target[2];
  }
  const command = message.match(
    /^(?:please\s+)?(add|remove|drop)\s+(?:the |a )?(?:feature[: ]+)?(.+?)\s*[.!]?$/i,
  );
  if (command && !Object.keys(patch).length) {
    const feature = command[2].trim();
    if (feature.length < 2 || feature.length > 100)
      throw new ValidationError('Use a feature name between 2 and 100 characters.');
    const rest = p.features.filter((x) => x.toLowerCase() !== feature.toLowerCase());
    if (command[1].toLowerCase() === 'add') {
      if (rest.length !== p.features.length) return { reply: 'That feature is already in the plan.' };
      patch.features = [...p.features, feature];
    } else {
      if (rest.length === p.features.length)
        return { reply: 'Use an exact feature name from this list — ' + p.features.join(', ') };
      if (!rest.length) return { reply: 'Keep at least one feature for the first release.' };
      patch.features = rest;
    }
  }
  if (/\b(?:reduce scope|simplify|smaller mvp)\b/i.test(message) && p.features.length > 1)
    patch.features = p.features.slice(0, Math.max(1, Math.ceil(p.features.length / 2)));
  if (/\bbalanced\b/i.test(message)) patch.priority = 'Balanced';
  const edits = Object.entries(patch)
    .filter(([key, v]) => JSON.stringify(current[key as keyof typeof current]) !== JSON.stringify(v))
    .map(([key, after]) => ({ key, before: current[key as keyof typeof current], after }));
  if (edits.length) {
    for (const edit of edits)
      if (edit.key === 'answers') {
        edit.key = 'answers.outcome';
        edit.before = current.answers.outcome || '';
        edit.after = (patch.answers as { outcome: string }).outcome;
      }
    const next = createProjectSchema.parse({
      ...current,
      ...patch,
      assumed: current.assumed?.filter((k) => !edits.some((e) => e.key === k)),
    });
    const checked = review(next);
    if (!checked.ready || checked.track !== flow.track)
      return {
        reply:
          'This change needs more detail. Open Edit details to review ' +
          (checked.questions.map((q) => q.prompt).join(' ') || 'the workflow') +
          '.',
      };
    const after = estimate(next);
    const summary = (v: typeof after) =>
      v.current.effort +
      ' hours · ' +
      v.current.capacity +
      ' available · ' +
      (v.complete ? '$' + v.current.total : 'costs incomplete') +
      ' · ' +
      v.current.status;
    const reply =
      'Current plan — ' +
      summary(plan) +
      '\nProposed plan — ' +
      summary(after) +
      '\n' +
      (after.current.gap
        ? 'Short by ' + after.current.gap + ' work hours. Reduce scope or extend the deadline.'
        : 'Review the new assumptions before applying.');
    if (!applyVersion) return { reply, edits, version };
    const saved = await projectService.regenerate(id, user, next, p.updatedAt);
    return {
      reply:
        'Updated ' +
        saved.title +
        '. Review the regenerated recommendations, schedule and risks. Existing progress is retained.',
      saved,
    };
  }
  if (applyVersion) throw new ConflictError('No pending change. Ask again.');
  const recommends = s.recommendations || [];
  const chosen = recommends.find((r) => message.toLowerCase().includes(r.technology.name.toLowerCase()));
  const board = p.execution?.[flow.track];
  const stage = flow.stages.find((t) => board?.entries['review-' + t.phaseIndex]?.state !== 'Done');
  let reply: string;
  if (/\b(next|first|start|progress|blocked|milestone)\b/i.test(message)) {
    const n = stage?.phaseIndex;
    const pending = board?.extra.filter((t) => t.stage === n && board.entries[t.id]?.state !== 'Done') || [];
    reply = !stage
      ? 'All approval stages are complete. Review actual hours and final acceptance.'
      : 'Week ' +
        stage.dueWeek +
        ' · ' +
        stage.name +
        ' · ' +
        stage.owner +
        '\n' +
        (board?.entries['work-' + n]?.state === 'Done' ? 'Review ' + stage.deliverable : stage.description) +
        '\n' +
        (pending.length
          ? 'Open tasks — ' + pending.map((x) => x.title).join(', ')
          : 'Deliverable — ' + stage.deliverable);
  } else if (/\b(risks?|improve|weaknesses|quality|security|safer|gaps?)\b/i.test(message))
    reply = [
      flow.risk,
      flow.mitigation,
      ...(s.evaluation?.review?.actions || []).slice(0, 3).map((x) => x.action),
    ].join('\n');
  else if (
    /\b(feasible|feasibility|afford|budget|costs?|timeline|deadline|finish|time|hours|team|realistic)\b/i.test(
      message,
    )
  )
    reply =
      current.timeline +
      ' · ' +
      current.teamSize +
      ' people · ' +
      plan.current.status +
      '\n' +
      plan.current.effort +
      ' work hours against ' +
      plan.current.capacity +
      ' available. ' +
      (plan.current.gap ? 'Short by ' + plan.current.gap + ' hours. ' : '') +
      'Budget $' +
      current.budget +
      '. ' +
      (plan.complete
        ? 'Planned cost $' + plan.current.total + '.'
        : 'Enter labor, one-time and monthly costs to estimate total spend.') +
      '\nTry “Change timeline to 12 weeks” or “Reduce scope”.';
  else if (/\b(learn|skills?|career|resume|placement|portfolio)\b/i.test(message))
    reply =
      [
        s.career?.role,
        ...(s.career?.roadmap || []).slice(0, 2).map((r) => r.exercise),
        ...(s.planning?.learningPath || []).slice(0, 2).map((l) => l.technology + ' — ' + l.steps[0]),
      ]
        .filter(Boolean)
        .join('\n') || 'Collect evidence for ' + flow.outcome;
  else if (/\b(success|forecast|prediction|chance|probability)\b/i.test(message)) {
    const ml = s.mlPredictions;
    reply =
      'Acceptance criterion — ' +
      flow.outcome +
      '\n' +
      (ml?.successProbability != null
        ? 'Estimated acceptance ' +
          (ml.successProbability * 100).toFixed(1) +
          '% · ' +
          ml.modelVersion +
          ' · ' +
          ml.benchmark?.source +
          ' training data. This estimate is experimental.'
        : 'No applicable forecast is available.');
  } else if (/\b(architecture|design|workflow)\b/i.test(message))
    reply = [flow.design, s.architecture?.architecturalPattern, flow.stages.map((t) => t.name).join(' → ')]
      .filter(Boolean)
      .join('\n');
  else if (
    chosen ||
    /\b(why|stack|recommendations?|tools?|technolog\w*|methods?|alternatives?)\b/i.test(message)
  )
    reply =
      (chosen ? [chosen] : recommends)
        .map((r) =>
          [
            r.technology.name,
            r.reasons.slice(0, 2).join(' '),
            r.alternatives?.[0] ? 'Alternative — ' + r.alternatives[0].name : '',
          ]
            .filter(Boolean)
            .join(' · '),
        )
        .join('\n') || flow.design;
  else if (/\b(scope|features?|summary|overview|idea)\b/i.test(message))
    reply = p.title + ' for ' + p.targetUsers + '\n' + p.features.join(' · ') + '\n' + flow.outcome;
  else {
    // Search only this project's design, milestones and learning resources.
    const documents = [
      s.architecture?.databaseArchitecture,
      s.architecture?.apiArchitecture,
      s.architecture?.deploymentArchitecture,
      s.architecture?.design?.markdown,
      ...flow.stages.map((t) => [t.name, t.description, t.deliverable, t.owner].join(' · ')),
      ...Object.entries(current.answers).map(([k, v]) => k + ' — ' + v),
      ...(s.planning?.learningPath || []).flatMap((item) => item.steps),
    ]
      .flatMap((v) => v?.split('\n') || [])
      .map((v) => v.trim())
      .filter((v) => v.length > 12 && !v.startsWith('#'));
    const tokens = (v: string) =>
      new Set(
        (v.toLowerCase().match(/[a-z0-9]{3,}/g) || [])
          .map((x) => x.replace(/s$/, ''))
          .filter(
            (x) =>
              ![
                'the',
                'and',
                'this',
                'that',
                'what',
                'which',
                'how',
                'does',
                'are',
                'from',
                'can',
                'you',
                'have',
                'there',
                'for',
                'show',
                'give',
                'about',
                'project',
                'should',
                'will',
                'need',
                'use',
                'our',
              ].includes(x),
          ),
      );
    const query = tokens(message);
    const vectors = documents.map(tokens);
    const ranked = documents
      .map((line, i) => ({
        line,
        weight: [...query].reduce(
          (n, t) =>
            n +
            (vectors[i].has(t)
              ? Math.log(1 + documents.length / (1 + vectors.filter((v) => v.has(t)).length))
              : 0),
          0,
        ),
      }))
      .filter((d) => d.weight > 0)
      .sort((a, b) => b.weight - a.weight);
    if (ranked.length)
      return {
        reply:
          'From your current plan —\n' +
          [...new Set(ranked.map((r) => r.line))].slice(0, 3).join('\n').slice(0, 900),
      };
    reply =
      'I can explain your stack, next milestone, risks, skills, forecast or budget. To revise this project, try “Team of 3”, “Budget $100”, “Add reminders” or “Remove ' +
      p.features[0] +
      '”.';
  }
  return { reply };
}
