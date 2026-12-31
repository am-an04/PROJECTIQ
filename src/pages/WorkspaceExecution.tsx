import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { apiClient } from '../api';
import { useProjects, type Project } from '../context/ProjectContext';
import { ProjectPreview } from '../components/ProjectPreview';

const states = { Todo: 'To do', Active: 'In progress', Done: 'Done' };
type State = keyof typeof states;
type Task = {
  id: string;
  title: string;
  state: State;
  due: number;
  owner: string;
  stage: number;
  requires: string[];
  blocked: string[];
  locked: boolean;
  custom: boolean;
  hours: number;
  cost: number;
  note: string;
};
type Board = {
  version: string;
  track: string;
  tasks: Task[];
  milestones: {
    stage: number;
    name: string;
    title: string;
    due: number;
    finished: string | null;
    total: number;
    done: number;
  }[];
  done: number;
  percent: number;
  late: number;
  blocked: number;
  actual: { cost: number; hours: number; days: number | null };
  plan: { cost: number | null; hours: number; days: number; budget: number | null };
};
const btn =
  'rounded-lg px-3 py-2 text-emerald-200 bg-emerald-400/10 hover:bg-emerald-400/20 disabled:opacity-40';
const field = 'rounded-lg border border-white/15 p-2 bg-[#081711] text-white w-full min-w-0';
const panel = 'glass-panel rounded-2xl p-4 space-y-3';
const money = (v: number) => v.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
export function WorkspaceExecution() {
  const { activeProject: p } = useProjects();
  return p?.snapshot.workflow ? (
    <Execution key={p.id} project={p} />
  ) : (
    <h2>Open an analyzed project to track work.</h2>
  );
}
function Execution({ project }: { project: Project }) {
  const path = '/projects/' + project.id + '/execution';
  const [board, set] = useState<Board>();
  const [error, fail] = useState('');
  const [busy, wait] = useState(false);
  const [tab, select] = useState('Board');
  const [refresh, reload] = useState(0);
  const [editing, edit] = useState('');
  const [notice, announce] = useState('');
  useEffect(() => {
    const control = new AbortController();
    wait(true);
    fail('');
    apiClient
      .get(path, { signal: control.signal })
      .then((r) => {
        set(r.data.data);
        edit('');
      })
      .catch(() => {
        if (!control.signal.aborted) fail('Unable to load the execution board.');
      })
      .finally(() => {
        if (!control.signal.aborted) wait(false);
      });
    return () => control.abort();
  }, [path, refresh]);
  async function send(payload: Record<string, unknown>) {
    if (busy || !board) return false;
    wait(true);
    fail('');
    announce('');
    try {
      const res = await apiClient.post(path, { ...payload, version: board.version });
      set(res.data.data);
      edit('');
      announce('Changes saved');
      return true;
    } catch (e) {
      fail((isAxiosError(e) && e.response?.data?.message) || 'Unable to save. Reload and retry.');
      return false;
    } finally {
      wait(false);
    }
  }
  const warning = error && (
    <div className="sticky top-0 z-10 bg-red-950 p-3 rounded-xl" role="alert">
      {error}{' '}
      <button className={btn} onClick={() => reload(refresh + 1)}>
        Reload board
      </button>
    </div>
  );
  if (!board) return warning || <p role="status">Loading execution…</p>;
  const { tasks, milestones, plan, actual } = board;
  const name = (id: string) => tasks.find((t) => t.id === id)?.title;
  const move = (id: string, state: State) => send({ action: 'move', id, state });
  const ready = tasks.filter((t) => !t.blocked.length && t.state === 'Todo').length;
  const stats = [
    ['Tasks complete', board.percent + '%', board.done + ' of ' + tasks.length + ' tasks'],
    [
      'Milestones',
      milestones.filter((m) => m.finished).length + ' / ' + milestones.length,
      board.late + ' overdue',
    ],
    [
      'Hours logged',
      actual.hours + ' / ' + plan.hours,
      actual.hours > plan.hours ? 'Over planned effort' : 'Planned work hours',
    ],
    [
      'Spend logged',
      money(actual.cost),
      plan.cost == null ? 'Estimate incomplete' : 'Estimated ' + money(plan.cost),
    ],
    [
      'Elapsed days',
      (actual.days ?? '—') + ' / ' + plan.days,
      actual.days == null
        ? 'Enter elapsed days'
        : actual.days > plan.days
          ? 'Over plan by ' + (actual.days - plan.days) + ' days'
          : 'Within planned duration',
    ],
  ];
  return (
    <div className="space-y-5 text-sm text-slate-200 pb-10 [overflow-wrap:anywhere]">
      <header className="flex flex-wrap justify-between items-end gap-2">
        <div>
          <p className="text-emerald-300">
            {project.title} · {board.track}
          </p>
          <h2 className="text-3xl font-bold">Project execution</h2>
        </div>
        <span role="status">{busy ? 'Saving or refreshing…' : notice}</span>
      </header>
      {warning}
      <div className="grid grid-cols-2 xl:grid-cols-5 gap-3">
        {stats.map(([label, v, sub]) => (
          <div key={label} className={panel}>
            <p className="text-slate-400">{label}</p>
            <p className="text-xl font-semibold text-white">{v}</p>
            <p className="text-xs">{sub}</p>
          </div>
        ))}
      </div>
      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
        <div className="h-full bg-emerald-400" style={{ width: board.percent + '%' }} />
      </div>
      <div className="flex gap-2 flex-wrap">
        {['Board', 'Milestones & actuals', 'UI preview'].map((v) => (
          <button
            key={v}
            className={btn + ' aria-pressed:ring-1'}
            aria-pressed={tab === v}
            onClick={() => {
              select(v);
              edit('');
            }}
          >
            {v}
          </button>
        ))}
      </div>
      {tab === 'UI preview' ? (
        <ProjectPreview project={project} />
      ) : tab === 'Milestones & actuals' ? (
        <>
          <section className={panel}>
            <h3 className="font-semibold text-xl">Plan versus actuals</h3>
            <p>
              Amounts and hours are cumulative task entries. Enter total calendar days since work began,
              including weekends. Update this manually as work progresses.
            </p>
            <form
              className="flex gap-3 items-end flex-wrap"
              onSubmit={(e) => {
                e.preventDefault();
                send({ action: 'days', days: Number(new FormData(e.currentTarget).get('days')) });
              }}
            >
              <label>
                Elapsed days
                <input
                  key={board.version}
                  className={field}
                  type="number"
                  min="0"
                  max="100000"
                  name="days"
                  required
                  defaultValue={actual.days ?? ''}
                />
              </label>
              <button disabled={busy} className={btn}>
                Save days
              </button>
            </form>
            <div className="grid md:grid-cols-3 gap-4">
              <p>
                {plan.budget == null
                  ? 'Budget unspecified'
                  : money(Math.abs(plan.budget - actual.cost)) +
                    (actual.cost > plan.budget ? ' over budget' : ' budget remaining')}
              </p>
              <p>
                {plan.cost == null
                  ? 'Add cost assumptions to compare spending'
                  : money(Math.abs(plan.cost - actual.cost)) +
                    (actual.cost > plan.cost ? ' above estimate' : ' below or at estimate')}
              </p>
              <p>
                {Number(Math.abs(plan.hours - actual.hours).toFixed(2))} hours{' '}
                {actual.hours > plan.hours ? 'over plan' : 'left in plan'}
              </p>
            </div>
          </section>
          {milestones.map((m) => (
            <article key={m.stage} className={panel}>
              <div className="flex flex-wrap justify-between gap-2">
                <strong>
                  {m.stage}. {m.name} · Week {m.due}
                </strong>
                <span className="text-emerald-300">
                  {m.finished
                    ? 'Approved ' + new Date(m.finished).toLocaleDateString()
                    : actual.days != null && actual.days > Math.min(m.due * 7, plan.days)
                      ? 'Overdue'
                      : 'Pending'}{' '}
                  · {m.done}/{m.total}
                </span>
              </div>
              <p>{m.title}</p>
              <progress
                className="w-full accent-emerald-400"
                aria-label={m.title}
                value={m.done}
                max={m.total}
              />
            </article>
          ))}
        </>
      ) : (
        <>
          <p>
            {ready} ready to start · {board.blocked} blocked. Finish each stage’s work and approve its
            deliverable to unlock the next stage. Drag cards or use their status menus.
          </p>
          <form
            className="flex gap-2 flex-wrap"
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const f = new FormData(form);
              if (await send({ action: 'add', stage: Number(f.get('stage')), title: f.get('title') }))
                form.reset();
            }}
          >
            <select name="stage" aria-label="Task stage" className={field + ' sm:w-auto max-w-full'}>
              {milestones.map((m) => (
                <option
                  key={m.stage}
                  value={m.stage}
                  disabled={tasks.find((t) => t.id === 'review-' + m.stage)?.state !== 'Todo'}
                >
                  {m.stage}. {m.name}
                </option>
              ))}
            </select>
            <input
              name="title"
              aria-label="Task title"
              className={field + ' sm:w-auto flex-1'}
              required
              minLength={2}
              maxLength={120}
              placeholder="New task"
            />
            <button
              className={btn}
              disabled={busy || !tasks.some((t) => t.id.startsWith('review-') && t.state === 'Todo')}
            >
              Add task
            </button>
          </form>
          <div className="grid lg:grid-cols-3 gap-4 items-start">
            {(Object.keys(states) as State[]).map((state) => {
              const list = tasks.filter((t) => t.state === state);
              return (
                <section
                  key={state}
                  className="bg-white/[.035] rounded-2xl p-3 min-h-44 space-y-3"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const id = e.dataTransfer.getData('application/x-projectiq');
                    if (tasks.some((t) => t.id === id)) move(id, state);
                  }}
                >
                  <h3 className="font-semibold text-lg">
                    {states[state]} · {list.length}
                  </h3>
                  {list.map((t) => (
                    <article
                      key={t.id}
                      className={panel}
                      draggable={!busy && !t.blocked.length && editing !== t.id}
                      onDragStart={(e) => e.dataTransfer.setData('application/x-projectiq', t.id)}
                    >
                      <p className="text-xs text-emerald-300">
                        Stage {t.stage} · Week {t.due} · {t.owner}
                      </p>
                      <h4 className="font-semibold">{t.title}</h4>
                      {t.blocked.length > 0 ? (
                        <p className="text-amber-200 text-xs">Waiting for {t.blocked.map(name).join(', ')}</p>
                      ) : t.locked ? (
                        <p className="text-xs">Return dependent tasks to To do before reopening.</p>
                      ) : (
                        <select
                          className={field}
                          aria-label={'Status of ' + t.title}
                          disabled={busy}
                          value={t.state}
                          onChange={(e) => move(t.id, e.target.value as State)}
                        >
                          {Object.entries(states).map(([v, label]) => (
                            <option value={v} key={v}>
                              {label}
                            </option>
                          ))}
                        </select>
                      )}
                      <p>
                        {t.hours} h · {money(t.cost)}
                      </p>
                      {t.note && <p>{t.note}</p>}
                      {editing === t.id ? (
                        <form
                          className="space-y-2"
                          onSubmit={(e) => {
                            e.preventDefault();
                            const f = new FormData(e.currentTarget);
                            send({
                              action: 'log',
                              id: t.id,
                              hours: Number(f.get('hours')),
                              cost: Number(f.get('cost')),
                              note: f.get('note'),
                            });
                          }}
                        >
                          <label className="block">
                            Total hours
                            <input
                              className={field}
                              name="hours"
                              type="number"
                              min="0"
                              max="10000000"
                              step=".01"
                              required
                              defaultValue={t.hours}
                            />
                          </label>
                          <label className="block">
                            Total cost (USD)
                            <input
                              className={field}
                              name="cost"
                              type="number"
                              min="0"
                              max="10000000"
                              step=".01"
                              required
                              defaultValue={t.cost}
                            />
                          </label>
                          <label className="block">
                            Work note
                            <textarea className={field} name="note" maxLength={500} defaultValue={t.note} />
                          </label>
                          <button disabled={busy} className={btn}>
                            Save totals
                          </button>{' '}
                          <button type="button" onClick={() => edit('')}>
                            Cancel
                          </button>
                        </form>
                      ) : (
                        !t.blocked.length && (
                          <button className={btn} onClick={() => edit(t.id)}>
                            Log work
                          </button>
                        )
                      )}
                      {t.custom && t.state === 'Todo' && !t.cost && !t.hours && !t.note && (
                        <button
                          className="ml-2 underline"
                          disabled={busy}
                          onClick={() => {
                            if (confirm('Remove this task?')) send({ action: 'remove', id: t.id });
                          }}
                        >
                          Remove
                        </button>
                      )}
                    </article>
                  ))}
                </section>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
