import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../api';
import { useProjects } from '../context/ProjectContext';

type Row = {
  id: string;
  title: string;
  workflow: string;
  scope: string[];
  budget?: number;
  timeline?: string;
  team?: number;
  tools: string[];
  effort: number | null;
  cost: number | null;
  status?: string;
  coverage: number | null;
  version?: string;
};
type Match = { title: string; score: number | null; shared: string[]; distinct: string[] };
type Idea = { title: string; description: string; features: string[]; why: string };
type Lesson = { id: string; topic: string; task: string; known: boolean; done: boolean };
type Data = {
  current: Row;
  saved: (Row & Match)[];
  references: Match[];
  referenceCount: number;
  distinctiveness: number | null;
  nearest: string;
  distinct: string[];
  priority: string;
  weights: Record<string, number>;
  brief: string;
  questions: string[];
  deferred: string[];
  suggestions: Idea[];
  lessons: Lesson[];
  decisions: {
    name: string;
    role: string;
    balanced?: string;
    reasons: string[];
    alternative?: string;
    tradeoff?: string;
  }[];
};
const card = 'glass-panel rounded-2xl p-5 space-y-4';
const tile = 'border border-white/10 rounded-xl p-4 space-y-2';
const button =
  'rounded-lg py-2 px-3 text-sm bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/20 disabled:opacity-50';
const pct = (n: number | null) => (n == null ? 'Unavailable' : n + '%');
const money = (n?: number | null) => (n == null ? 'Unspecified' : '$' + n.toLocaleString('en-US'));
function Comparison({ a, b }: { a: Row; b: Row & Match }) {
  const rows: [string, (r: Row) => string | number | undefined][] = [
    ['Workflow', (r) => r.workflow],
    ['Scope', (r) => r.scope.join(', ')],
    ['Team size', (r) => r.team],
    ['Timeline', (r) => r.timeline],
    ['Budget', (r) => money(r.budget)],
    ['Estimated cost', (r) => money(r.cost)],
    ['Work hours', (r) => r.effort ?? 'Unknown'],
    ['Feasibility', (r) => r.status],
    ['Tools and methods', (r) => r.tools.join(', ')],
  ];
  if (a.version && a.version === b.version && a.workflow === b.workflow)
    rows.push(['Evidence coverage', (r) => pct(r.coverage)]);
  return (
    <>
      <p>
        Shared terms · {b.shared.join(', ') || 'None'}
        <br />
        Only in the current idea · {b.distinct.join(', ') || 'None'}
      </p>
      <div className="overflow-auto">
        <table className="w-full min-w-[480px] text-left table-fixed">
          <thead>
            <tr>
              <th>Comparison</th>
              <th>Current · {a.title}</th>
              <th>Saved · {b.title}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, value]) => (
              <tr key={label} className="border-t border-white/10 align-top">
                <th className="py-3 text-slate-400">{label}</th>
                {[a, b].map((r) => (
                  <td className="py-3 pr-2" key={r.id}>
                    {value(r) ?? 'Unknown'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
export function WorkspaceInsights() {
  const { activeProject: p } = useProjects();
  return p ? (
    <Insights key={p.id} id={p.id} projectType={p.projectType} />
  ) : (
    <h2>Open an analyzed project to explore insights.</h2>
  );
}
function Insights({ id, projectType }: { id: string; projectType: string }) {
  const { resetWizard, setWizardData, editProject } = useProjects();
  const navigate = useNavigate();
  const [data, set] = useState<Data>();
  const [selected, choose] = useState('');
  const [busy, wait] = useState(false);
  const [error, fail] = useState('');
  const [attempt, retry] = useState(0);
  const base = '/projects/' + id;
  useEffect(() => {
    const controller = new AbortController();
    fail('');
    apiClient
      .get(base + '/insights', { signal: controller.signal })
      .then((r) => set(r.data.data))
      .catch(() => {
        if (!controller.signal.aborted) fail('Unable to load this project. Check your access and retry.');
      });
    return () => controller.abort();
  }, [base, attempt]);
  async function update(l?: Lesson) {
    wait(true);
    fail('');
    try {
      if (l) set((await apiClient.post(base + '/lessons', { id: l.id, done: !l.done })).data.data);
      else {
        await editProject(id);
        navigate('/dashboard/create');
      }
    } catch {
      fail('Could not update the project. Reload insights to check the latest changes.');
    } finally {
      wait(false);
    }
  }
  function draft(s: Idea) {
    if (!data) return;
    resetWizard();
    setWizardData({
      title: s.title,
      description: s.description,
      features: s.features.join(', '),
      priority: data.priority,
      projectType,
      workflow: data.current.workflow,
    });
    navigate('/dashboard/create');
  }
  const alert = error && (
    <div role="alert">
      {error}{' '}
      <button className={button} onClick={() => retry(attempt + 1)}>
        Reload insights
      </button>
    </div>
  );
  if (!data) return alert || <p role="status">Loading insights…</p>;
  const peer = data.saved.find((r) => r.id === selected) || data.saved[0];
  const remaining = data.lessons.filter((l) => !l.done);
  return (
    <div className="space-y-6 text-slate-200 text-sm break-words pb-10">
      <header>
        <p className="text-emerald-300">{data.current.title}</p>
        <h2 className="text-3xl font-bold text-white">Project insights</h2>
      </header>
      {alert}
      <section className={card}>
        <h3 className="font-semibold text-xl">Refined brief</h3>
        <p>{data.brief}</p>
        {!!data.deferred.length && <p>Consider for a later release · {data.deferred.join(', ')}</p>}
        <ul className="list-disc pl-5 text-slate-300">
          {data.questions.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ul>
        <button className={button} disabled={busy} onClick={() => update()}>
          Edit scope or priority
        </button>
        <div className="grid md:grid-cols-2 gap-4">
          {data.suggestions.map((s) => (
            <article className={tile} key={s.title}>
              <h4 className="text-lg">{s.title}</h4>
              <p>{s.description}</p>
              <p>{s.why}</p>
              <button className={button} onClick={() => draft(s)}>
                Start a new draft
              </button>
            </article>
          ))}
        </div>
        <p className="text-xs text-slate-400">
          Starting a draft replaces unsaved wizard entries. Your saved project stays unchanged.
        </p>
      </section>
      <section className={card}>
        <h3 className="font-semibold text-xl">Idea distinctiveness · {pct(data.distinctiveness)}</h3>
        <p>
          100 minus the highest wording similarity across {data.saved.length} of your other analyses (up to
          100 recent projects) and {data.referenceCount} examples. Features carry the most weight. Similar
          ideas can use different words. This score cannot establish originality.
        </p>
        {data.distinctiveness != null && data.distinctiveness < 100 && (
          <p>
            Closest wording · {data.nearest}. Different terms · {data.distinct.join(', ') || 'None'}
          </p>
        )}
        <h4>Built-in examples</h4>
        <div className="grid md:grid-cols-3 gap-3">
          {data.references.map((m) => (
            <div key={m.title} className={tile}>
              <strong>
                {m.title} · {pct(m.score)}
              </strong>
              <p>{m.shared.join(', ') || 'No shared terms'}</p>
            </div>
          ))}
        </div>
        <h3 className="font-semibold text-xl">Compare saved projects</h3>
        {peer ? (
          <>
            <select
              aria-label="Compare project"
              className="rounded-lg bg-slate-900 p-3 max-w-full"
              value={peer.id}
              onChange={(e) => choose(e.target.value)}
            >
              {data.saved.map((r) => (
                <option value={r.id} key={r.id}>
                  {r.title} · {pct(r.score)} overlap · {r.id.slice(-5)}
                </option>
              ))}
            </select>
            <Comparison a={data.current} b={peer} />
          </>
        ) : (
          <p>Analyze a second project to compare scope, effort and cost.</p>
        )}
      </section>
      <section className={card}>
        <h3 className="font-semibold text-xl">Recommendation priority · {data.priority}</h3>
        <p>
          Ranking weights ·{' '}
          {Object.entries(data.weights)
            .map(([k, v]) => k + ' ' + v + '%')
            .join(' · ')}
        </p>
        <div className="grid lg:grid-cols-2 gap-3">
          {data.decisions.map((r) => (
            <article className={tile} key={r.role}>
              <h4 className="text-emerald-300">
                {r.role} · {r.name}
              </h4>
              {r.balanced && <p>Balanced choice · {r.balanced}</p>}
              <p>{r.reasons.join(' ')}</p>
              {r.alternative && (
                <p>
                  Alternative · {r.alternative} — {r.tradeoff}
                </p>
              )}
            </article>
          ))}
        </div>
      </section>
      <section className={card}>
        <h3 className="font-semibold text-xl">
          Learning plan · {data.lessons.length - remaining.length}/{data.lessons.length} complete
        </h3>
        <p aria-live="polite">
          {remaining.length ? 'Next up · ' + remaining[0].topic : 'All current steps complete.'}
        </p>
        {[...remaining, ...data.lessons.filter((l) => l.done)].map((l) => (
          <article key={l.id} className={tile}>
            <h4 className="font-bold">
              {l.topic} {l.known ? '· Existing skill' : ''}
            </h4>
            <p>{l.task}</p>
            <button className={button} disabled={busy} onClick={() => update(l)}>
              {l.done ? 'Reopen' : 'Mark complete'}
            </button>
          </article>
        ))}
      </section>
    </div>
  );
}
