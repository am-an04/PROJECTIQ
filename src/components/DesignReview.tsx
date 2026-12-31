import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProjects, type Project } from '../context/ProjectContext';

export function DesignReview({
  project,
  editable = false,
  report = false,
}: {
  project: Project;
  editable?: boolean;
  report?: boolean;
}) {
  const { editProject } = useProjects();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  const data = project.snapshot.evaluation.review;
  if (!data) return null;
  const { groups, actions, comparison: prev, summary } = data;
  const visible = actions.filter((a) => filter === 'All' || filter === a.priority);
  async function edit() {
    setBusy(true);
    try {
      await editProject(project.id);
      navigate('/dashboard/create');
    } catch {
      setError('Could not load the saved project. Try again.');
      setBusy(false);
    }
  }
  return (
    <section className="space-y-5 text-sm text-slate-300 print:text-black">
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <h2 className="text-xl font-bold text-white print:text-black">Design review</h2>
            <p>
              {summary.track} · {summary.met.length} of {groups.reduce((n, g) => n + g.items.length, 0)}{' '}
              checks covered
            </p>
          </div>
          <strong className="text-3xl text-emerald-300">{summary.overall}/100</strong>
        </div>
        <div className="flex flex-wrap justify-between items-center gap-3">
          <b className="text-amber-300">{data.status}</b>
          {editable && (
            <button
              className="rounded-lg bg-emerald-300 text-slate-950 px-3 py-2 font-semibold"
              onClick={edit}
              disabled={busy}
            >
              Revise and compare
            </button>
          )}
        </div>
        {error && <p role="alert">{error}</p>}
        <p className="text-xs leading-5">{data.disclaimer}</p>
        {project.snapshot.career ? (!report&&<button className="text-emerald-300" onClick={()=>navigate('/dashboard/workspace/career')}>Career preparation · {project.snapshot.career.role} →</button>) : project.snapshot.workflow?.software && (
          <p>
            Portfolio coverage {project.evaluation.scores.resume}% · Placement preparation{' '}
            {project.evaluation.scores.placement}%
          </p>
        )}
      </div>
      {prev ? (
        <article className="glass-panel rounded-2xl p-5 space-y-3">
          <h3 className="text-lg font-semibold">Previous save vs current</h3>
          <p className="font-bold">
            {prev.before} → {summary.overall} ({prev.delta > 0 ? '+' : ''}
            {prev.delta} points)
          </p>
          <table className="w-full text-left">
            <thead>
              <tr>
                <th>Area</th>
                <th>Before</th>
                <th>Now</th>
              </tr>
            </thead>
            <tbody>
              {prev.rows.map((r) => (
                <tr key={r.label} className="border-t border-white/10">
                  <td className="py-2">{r.label}</td>
                  <td>{r.before}%</td>
                  <td
                    className={
                      r.after < r.before ? 'text-amber-300' : r.after > r.before ? 'text-emerald-300' : ''
                    }
                  >
                    {r.after}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>Newly covered — {prev.gained.join(', ') || 'None'}</p>
          <p>Reopened — {prev.lost.join(', ') || 'None'}</p>
        </article>
      ) : (
        <p>This save is the baseline. Save another revision with the same workflow to compare results.</p>
      )}
      <article className="glass-panel rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap gap-3 justify-between items-center">
          <h3 className="font-semibold text-lg">Prioritized improvements</h3>
          {!report && (
            <select
              aria-label="Improvement priority"
              className="rounded-lg bg-[#0b231e] px-3 py-2"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              {['All', 'High', 'Medium', 'Low'].map((v) => (
                <option key={v} value={v}>
                  {v} ({actions.filter((a) => v === 'All' || a.priority === v).length})
                </option>
              ))}
            </select>
          )}
        </div>
        {!visible.length && <p>No open checks in this selection.</p>}
        {visible.map((a) => (
          <div key={a.id} className="py-3 border-t border-white/10 space-y-1 break-inside-avoid">
            <b className={a.priority === 'High' ? 'text-amber-300' : 'text-emerald-300'}>
              {a.priority} · {a.title}
            </b>
            <p>{a.action}</p>
            <p className="text-xs text-slate-400">{a.evidence}</p>
          </div>
        ))}
      </article>
      <h3 className="font-semibold text-lg">How the scores were calculated</h3>
      <p>Each check has the same weight. Open an area to inspect the evidence.</p>
      {groups.map((g) => (
        <details key={g.key} open={report || undefined} className="glass-panel rounded-xl p-4 space-y-3">
          <summary className="cursor-pointer font-semibold">
            {g.label} · {g.score}%
          </summary>
          {g.items.map((c) => (
            <div key={c.id} className="border-t border-white/10 pt-3 break-words">
              <b className={c.met ? 'text-emerald-300' : 'text-amber-300'}>
                {c.met ? c.source : 'Open'} · {c.title}
              </b>
              <p>{c.evidence}</p>
            </div>
          ))}
        </details>
      ))}
    </section>
  );
}
