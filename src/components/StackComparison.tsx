import { useState } from 'react';
import type { Snapshot } from '../context/projectAdapter';

export function StackComparison({ snapshot }: { snapshot: Snapshot }) {
  const [role, setRole] = useState(0);
  const [index, setIndex] = useState(0);
  const { explanation: e, recommendations } = snapshot;
  const winner = recommendations[role] ?? recommendations[0];
  if (!e.weights || !winner?.factors || !winner.evidence)
    return (
      <p className="text-sm text-slate-400">
        This analysis predates detailed scoring. Edit the project requirements and save again to compare
        options.
      </p>
    );
  const swaps = winner.comparisons || [];
  const alt = swaps[index] ?? swaps[0];
  return (
    <section className="glass-panel rounded-2xl border border-emerald-500/20 p-5 space-y-5 text-sm">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold">Compare stack choices</h3>
          <p className="mt-1 text-xs text-slate-400">
            {e.evaluated} eligible combinations · {e.version} · weighted fit
          </p>
        </div>
        <div className="text-emerald-300 text-2xl font-bold tabular-nums">
          {e.stackScore}
          <span className="text-xs text-slate-400"> / 100</span>
        </div>
      </header>
      {!!e.warnings?.length && (
        <ul className="bg-amber-500/5 p-3 rounded-lg text-xs space-y-2 text-amber-200">
          {e.warnings.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap gap-2" aria-label="Stack roles">
        {recommendations.map((item, i) => (
          <button
            key={item.category}
            type="button"
            aria-pressed={i === role}
            className={
              'rounded-lg px-3 py-2 text-xs font-semibold ' +
              (i === role ? 'bg-emerald-300 text-black' : 'bg-white/5 text-slate-300 hover:bg-white/10')
            }
            onClick={() => {
              setRole(i);
              setIndex(0);
            }}
          >
            {item.category}
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="p-4 rounded-xl border border-emerald-400/25 bg-emerald-500/5">
          <div className="text-xs text-emerald-300">Selected · {winner.score}/100 for this role</div>
          <h4 className="mt-2 font-bold">{winner.technology.name}</h4>
          <p className="text-xs text-slate-300 mt-2">{winner.technology.strengths[0]}</p>
          <p className="text-xs text-amber-200 mt-1">{winner.technology.weaknesses[0]}</p>
        </div>
        <div className="rounded-xl bg-white/5 p-4">
          {alt ? (
            <>
              <label className="text-xs text-slate-300">
                Alternative · {alt.score}/100 for this role
                <select
                  aria-label="Alternative technology"
                  value={index}
                  onChange={(event) => setIndex(Number(event.target.value))}
                  className="mt-2 p-2 rounded-lg block w-full text-sm bg-[#101f18] text-white"
                >
                  {swaps.map((choice, i) => (
                    <option key={choice.id} value={i}>
                      {choice.name}
                    </option>
                  ))}
                </select>
              </label>
              <p className="mt-2 text-xs text-slate-300">Stack fit after swap · {alt.stackScore}/100</p>
            </>
          ) : (
            <p className="text-slate-300">
              Only one eligible option for this role. Check the constraints and catalog coverage.
            </p>
          )}
        </div>
      </div>
      {alt && (
        <div className="space-y-1 text-xs">
          <p>{alt.reason}</p>
          <p className="text-emerald-300">{alt.tradeoff}</p>
        </div>
      )}
      <div className="overflow-auto">
        <table className="w-full text-xs text-left">
          <thead className="text-slate-400">
            <tr>
              <th className="py-2">Factor</th>
              <th>Weight</th>
              <th>Selected</th>
              {alt && <th>Alternative</th>}
            </tr>
          </thead>
          <tbody>
            {Object.entries(e.weights).map(([factor, weight]) => (
              <tr key={factor} className="border-t border-white/10 align-top">
                <th className="capitalize py-3 pr-3 font-medium">{factor}</th>
                <td className="py-3 pr-3">{weight}%</td>
                {[winner, alt].filter(Boolean).map((item, i) => (
                  <td key={i} className="py-3 pr-3 min-w-36 max-w-64">
                    <span className="font-semibold tabular-nums">{item.factors?.[factor]}</span>
                    <p className="text-slate-400 leading-relaxed mt-1">{item.evidence?.[factor]}</p>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs leading-relaxed text-slate-400">
        The stack score averages role scores. A swap also changes integration scores for related roles. Budget
        fit estimates relative effort. Actual hosting prices and success probabilities are separate.
      </p>
      {!!e.exclusions?.length && (
        <details className="text-xs">
          <summary className="cursor-pointer font-semibold text-emerald-300">
            Constraints and deferred tools
          </summary>
          {e.exclusions.map((note) => (
            <p className="mt-2 text-slate-300" key={note}>
              {note}
            </p>
          ))}
        </details>
      )}
    </section>
  );
}
