import { useState, useEffect } from 'react';
import { isAxiosError } from 'axios';
import { apiClient } from '../api';
import { useProjects } from '../context/ProjectContext';
import { Link } from 'react-router-dom';
type Actual = { accepted: number; days: number; monthly: number; complexity: number };
type Study = {
  at: string;
  track: string;
  source: string;
  model: string;
  inputs: Record<string, number>;
  forecast: Record<string, number>;
  actual?: Actual;
  recorded?: string;
};
type Result = { study: Study | null; version: string; reason?: string; days?: number; track: string };
type Metrics = {
  count: number;
  models: {
    model: string;
    source: string;
    count: number;
    predicted: number;
    observed: number;
    acceptanceBrier: number;
    lateBrier: number;
    durationMAE: number;
    monthlyMAE: number;
    complexityMAE: number;
  }[];
};
const panel = 'glass-panel rounded-2xl p-5 space-y-4';
const button =
  'rounded-xl px-4 py-2 bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/20 disabled:opacity-50';
const input = 'block w-full bg-[#081711] text-white mt-1 p-3 rounded-xl border border-white/15';
const pct = (n: number) => (100 * n).toFixed(1) + '%';
export function WorkspaceOutcomes() {
  const { activeProject: p } = useProjects();
  return p ? (
    <Outcomes key={p.id} id={p.id} title={p.title} />
  ) : (
    <h2>Open a saved project to record outcomes.</h2>
  );
}
function Outcomes({ id, title }: { id: string; title: string }) {
  const [data, set] = useState<Result>();
  const [metrics, show] = useState<Metrics>();
  const [error, fail] = useState('');
  const [busy, wait] = useState(false);
  const [refresh, reload] = useState(0);
  const path = '/projects/' + id + '/outcome';
  useEffect(() => {
    const ac = new AbortController();
    fail('');
    wait(true);
    Promise.all([
      apiClient.get(path, { signal: ac.signal }),
      apiClient.get('/projects/outcomes/monitor', { signal: ac.signal }),
    ])
      .then(([r, m]) => {
        if (!ac.signal.aborted) {
          set(r.data.data);
          show(m.data.data);
        }
      })
      .catch(() => {
        if (!ac.signal.aborted) fail('Unable to load outcomes.');
      })
      .finally(() => {
        if (!ac.signal.aborted) wait(false);
      });
    return () => ac.abort();
  }, [path, refresh]);
  async function save(action: string, values: Record<string, unknown> = {}) {
    if (busy) return;
    wait(true);
    fail('');
    try {
      if (action === 'download') {
        const result = await apiClient.get('/projects/outcomes/export', { responseType: 'blob' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(result.data);
        link.download = 'projectiq-outcomes.csv';
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1500);
      } else {
        const res = await apiClient.post(path, { action, version: data?.version, ...values });
        set(res.data.data);
        show(undefined);
        reload((r) => r + 1);
      }
    } catch (e) {
      fail((isAxiosError(e) && e.response?.data?.message) || 'Could not complete this action.');
    } finally {
      wait(false);
    }
  }
  const s = data?.study;
  const a = s?.actual;
  return (
    <div className="space-y-5 text-sm text-slate-200 pb-12 break-words">
      <header>
        <p className="text-emerald-300">{title}</p>
        <h2 className="text-3xl font-bold">Project outcomes</h2>
      </header>
      {error && (
        <div role="alert">
          {error}{' '}
          <button className={button} onClick={() => reload((r) => r + 1)}>
            Reload
          </button>
        </div>
      )}
      {busy && <p role="status">Updating…</p>}
      {data && !s && (
        <section className={panel}>
          <h3 className="text-xl font-semibold">Freeze the original forecast</h3>
          {data.reason ? (
            <p>{data.reason}</p>
          ) : (
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                save('enroll', { beforeWork: true, consent: true });
              }}
            >
              <p>
                Before starting execution, save the current planning inputs and prediction. Later edits will
                leave this baseline unchanged. Only enroll genuine projects that you can evaluate at closure.
              </p>
              <label className="block">
                <input type="checkbox" required /> Work has not started and I do not know the outcome.
              </label>
              <label className="block">
                <input type="checkbox" required /> I agree to store this baseline and my reported results for
                personal monitoring and optional local training. I can withdraw them later.
              </label>
              <button className={button} disabled={busy}>
                Freeze forecast
              </button>
            </form>
          )}
        </section>
      )}
      {s && (
        <section className={panel}>
          <h3 className="text-xl font-semibold">Frozen forecast · {s.track}</h3>
          <p>
            {s.model} · {s.source} training data · {new Date(s.at).toLocaleDateString()}
          </p>
          <p>
            Original plan · {s.inputs.team} people · {s.inputs.weeks.toFixed(2)} weeks · ${s.inputs.budget}{' '}
            budget
          </p>
          <div className="overflow-auto">
            <table className="w-full text-left">
              <thead>
                <tr>
                  <th>Measure</th>
                  <th>Forecast</th>
                  <th>Reported</th>
                </tr>
              </thead>
              <tbody>
                {[
                  [
                    'Acceptance',
                    pct(s.forecast.accepted),
                    a ? (a.accepted ? 'Accepted' : 'Not accepted') : '—',
                  ],
                  [
                    'Overrun',
                    pct(s.forecast.late),
                    a ? (a.days / 7 > s.inputs.weeks ? 'Late' : 'On time') : '—',
                  ],
                  ['Duration', s.forecast.duration + ' weeks', a ? a.days + ' days' : '—'],
                  ['Monthly cost', '$' + s.forecast.monthly, a ? '$' + a.monthly : '—'],
                  ['Complexity', s.forecast.complexity, a?.complexity ?? '—'],
                ].map((r) => (
                  <tr key={r[0]} className="border-t border-white/10">
                    {r.map((x, i) => (
                      <td key={i} className="py-2">
                        {x}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {a && (
            <p role="status" className="text-emerald-300">
              Outcome recorded · {new Date(s.recorded!).toLocaleDateString()}
            </p>
          )}
          {s.track !== data?.track ? (
            <p>Return to the original workflow before recording results.</p>
          ) : (
            <form
              key={data?.version}
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                save('finish', {
                  confirmed: true,
                  actual: Object.fromEntries(
                    ['accepted', 'days', 'monthly', 'complexity'].map((k) => [k, Number(f.get(k))]),
                  ),
                });
              }}
            >
              <h3 className="text-lg font-semibold">
                {a ? 'Correct recorded results' : 'Record final results'}
              </h3>
              <p>
                Use the original acceptance criteria. Include unsuccessful and stopped projects. Monthly cost
                is the average operating cost per month in USD. Rate observed complexity from 0 (trivial) to
                100 (extremely complex).
              </p>
              <div className="grid sm:grid-cols-2 gap-4">
                <label>
                  Final decision
                  <select name="accepted" required className={input} defaultValue={a?.accepted ?? ''}>
                    <option value="">Select decision</option>
                    <option value="1">Accepted</option>
                    <option value="0">Not accepted</option>
                  </select>
                </label>
                <label>
                  Actual calendar days
                  <input
                    name="days"
                    className={input}
                    type="number"
                    min={1}
                    max={100000}
                    required
                    defaultValue={a?.days ?? (data?.days || '')}
                  />
                </label>
                <label>
                  Monthly cost (USD)
                  <input
                    name="monthly"
                    className={input}
                    type="number"
                    min={0}
                    step=".01"
                    max={10000000}
                    required
                    defaultValue={a?.monthly}
                  />
                </label>
                <label>
                  Complexity (0–100)
                  <input
                    name="complexity"
                    className={input}
                    type="number"
                    min={0}
                    max={100}
                    required
                    defaultValue={a?.complexity}
                  />
                </label>
              </div>
              <label className="block">
                <input required type="checkbox" /> This project has closed. These are actual results for the
                original scope.
              </label>
              <button disabled={busy} className={button}>
                {a ? 'Update outcome' : 'Save outcome'}
              </button>
            </form>
          )}
          <button
            disabled={busy}
            className="text-red-300 underline"
            onClick={() => {
              if (
                confirm(
                  'Delete this baseline and outcome from monitoring and future exports? Existing downloads and trained models remain unchanged.',
                )
              )
                save('withdraw');
            }}
          >
            Withdraw and delete record
          </button>
        </section>
      )}
      {metrics && (
        <section className={panel}>
          <h3 className="text-xl font-semibold">My model monitoring · {metrics.count} {metrics.count === 1 ? "outcome" : "outcomes"}</h3>
          <p>
            Grouped by the model used at enrollment. Brier scores measure probability error and MAE measures
            average absolute error. Lower is better. Small or self-selected samples can give misleading
            results.
          </p>
          {metrics.models.map((m) => (
            <article key={m.model} className="border border-white/10 p-4 rounded-xl space-y-2">
              <strong>
                {m.model} · {m.source} · {m.count} recorded
              </strong>
              <p>
                Average predicted acceptance {pct(m.predicted)} · observed {pct(m.observed)}
              </p>
              <p>
                Brier · acceptance {m.acceptanceBrier.toFixed(4)} · overrun {m.lateBrier.toFixed(4)}
              </p>
              <p>
                MAE · {m.durationMAE.toFixed(2)} weeks · ${m.monthlyMAE.toFixed(2)} monthly ·{' '}
                {m.complexityMAE.toFixed(2)} complexity points
              </p>
            </article>
          ))}
          <p>
            Local training needs at least 200 distinct completed records and both classes in every split. The
            CSV contains pseudonymous IDs, numeric inputs and outcomes. Keep it private. Saving a result never
            retrains a model automatically.
          </p>
          <button disabled={busy || !metrics.count} className={button} onClick={() => save('download')}>
            Export my training CSV
          </button>
          <Link className="block text-emerald-300" to="/dashboard/workspace/analytics">
            View model benchmarks and uncertainty →
          </Link>
        </section>
      )}
    </div>
  );
}
