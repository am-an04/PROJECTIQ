import type { Project } from '../context/ProjectContext';

const headings = {
  brief: 'Requirements',
  recommendations: 'Recommended methods',
  design: 'Process design',
  planning: 'Action plan',
  evaluation: 'Brief readiness',
  analytics: 'What to measure',
  report: 'Project brief',
};
type View = keyof typeof headings;

export function WorkflowView({ project, view }: { project: Project; view: View }) {
  const w = project.snapshot.workflow;
  if (!w) return null;
  const show = (...views: View[]) => view === 'report' || views.includes(view);
  const card = 'glass-panel rounded-2xl p-5 space-y-3 break-inside-avoid';
  return (
    <section className="space-y-5 text-sm leading-relaxed text-slate-300 break-words print:text-black">
      <header>
        <p className="text-emerald-400 font-semibold">
          {w.track} · {project.title}
        </p>
        <h2 className="text-2xl font-bold text-white print:text-black">{headings[view]}</h2>
      </header>
      {show('brief') && (
        <article className={card}>
          <p>{project.description}</p>
          <dl className="grid sm:grid-cols-2 gap-4">
            {Object.entries({
              Audience: w.audience,
              Scope: w.scope,
              'Success criterion': w.outcome,
              'Accountable lead': w.owner,
              Approach: w.method,
              'Data source': w.source,
              Budget: '$' + w.budget,
              'Team size': w.teamSize,
              Timeline: w.timeline,
              Scale: w.scale,
            }).map(
              ([k, v]) =>
                v != null && (
                  <div key={k}>
                    <dt className="text-slate-400">{k}</dt>
                    <dd className="font-semibold">{v}</dd>
                  </div>
                ),
            )}
          </dl>
        </article>
      )}
      {show('recommendations') &&
        project.snapshot.recommendations.map((r) => (
          <article key={r.category} className={card}>
            <h3 className="font-bold text-lg text-emerald-300">{r.technology.name}</h3>
            <p>{r.reasons.join(' · ')}</p>
            <p>{r.technology.strengths.join(' · ')}</p>
            <p>Trade-offs — {r.technology.weaknesses.join(' · ')}</p>
            {r.alternatives.map((a) => (
              <p key={a.name}>
                <b>Alternative · {a.name}</b> — {a.strengths.join(', ')}. Consider {a.weaknesses.join(', ')}.
              </p>
            ))}
          </article>
        ))}
      {show('design', 'planning') && (
        <>
          <h3 className="text-lg font-bold">{w.design}</h3>
          <p>{w.scheduleNote}</p>
          <ol className="space-y-3">
            {w.stages.map((s) => (
              <li key={s.phaseIndex} className={card}>
                <div className="flex flex-wrap justify-between gap-2">
                  <b className="text-emerald-300">
                    {s.phaseIndex}. {s.name}
                  </b>
                  <span>
                    Week {s.dueWeek} · {s.owner}
                  </span>
                </div>
                <p>{s.description}</p>
                <p>
                  <b>{s.deliverable}</b>
                  {s.dependsOn.length > 0 && ' · After stage ' + s.dependsOn.join(', ')}
                </p>
              </li>
            ))}
          </ol>
          <article className={card}>
            <h3 className="font-bold">Resources</h3>
            <p>{w.resources.join(' · ')}</p>
            <h3 className="font-bold text-amber-300">{w.risk}</h3>
            <p>{w.mitigation}</p>
          </article>
        </>
      )}
      {show('planning') && (
        <article className={card}>
          <h3 className="font-bold">Weekly tasks</h3>
          {project.planning.sprintPlanning.map((s) => (
            <p key={s.sprint}>
              <b>{s.sprint}</b> · {s.tasks.join(' · ')}
            </p>
          ))}
          <h3 className="font-bold">Learning path</h3>
          {project.planning.learningPath.map((l) => (
            <p key={l.topic}>
              {l.topic} · {l.resource}
            </p>
          ))}
        </article>
      )}
      {show('analytics', 'evaluation') && (
        <article className={card}>
          <h3 className="font-bold">Success criterion — {w.outcome}</h3>
          <p>Suggested indicators for tracking progress</p>
          <ul className="list-disc pl-5">
            {w.metrics.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
          <h3 className="font-bold">Brief readiness · {w.readiness}%</h3>
          <p>
            This score measures how many planning checks the brief meets. Actual results still need to be
            measured.
          </p>
          {w.checks.map((c) => (
            <p key={c.name}>
              <b className={c.met ? 'text-emerald-300' : 'text-amber-300'}>
                {c.met ? '✓' : 'Review'} {c.name}
              </b>
              {!c.met && ' — ' + c.action}
            </p>
          ))}
        </article>
      )}
    </section>
  );
}
