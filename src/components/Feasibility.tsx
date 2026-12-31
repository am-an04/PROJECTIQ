import type { Project } from '../context/ProjectContext';
const usd = (amount: number) => amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
export function Feasibility({ project, compact = false }: { project: Project; compact?: boolean }) {
  const data = project.snapshot.planning.feasibility;
  if (!data) return null;
  const { current: p, complete, allocation, risks, alternatives, assumptions } = data;
  const label = complete ? 'Estimated cost' : 'Known costs only';
  return (
    <section className="glass-panel rounded-2xl p-5 space-y-5 text-sm text-slate-300 print:text-black">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <h2 className="font-bold text-lg text-white print:text-black">Project feasibility</h2>
        <strong className={p.status === 'Fits assumptions' ? 'text-emerald-300' : 'text-amber-300'}>
          {p.status}
        </strong>
      </div>
      <div className="grid sm:grid-cols-3 gap-3">
        {[
          [label, usd(p.total) + ' / ' + usd(data.budget)],
          ['Work / capacity', p.effort + ' / ' + p.capacity + ' h'],
          ['Minimum duration', data.neededDays + ' days'],
        ].map(([title, text]) => (
          <div key={title} className="rounded-xl p-3 bg-white/5">
            <div className="text-xs text-slate-400">{title}</div>
            <b className="block mt-1">{text}</b>
          </div>
        ))}
      </div>
      <p>
        {p.gap ? 'Short by ' + p.gap + ' work hours. ' : 'Work fits the available hours. '}Minimum team at
        these hours — {data.requiredTeam}.{' '}
        {p.balance < 0
          ? 'Budget shortfall ' + usd(-p.balance)
          : complete
            ? 'Remaining budget ' + usd(p.balance)
            : 'Add missing expenses to confirm budget fit.'}
      </p>
      {!compact && (
        <>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-2">Cost breakdown · USD</h3>
              {Object.entries({
                Labor: p.labor,
                'One-time costs': p.fixed,
                'Recurring costs': p.recurring,
                Reserve: p.contingency,
              }).map(([k, v]) => (
                <div key={k} className="flex justify-between py-2 border-t border-white/10">
                  <span>{k}</span>
                  <b>{v === null ? 'Unknown' : usd(v)}</b>
                </div>
              ))}
            </div>
            <div>
              <h3 className="font-semibold mb-2">Suggested work allocation</h3>
              {allocation.map((a) => (
                <div key={a.stage} className="flex justify-between gap-2 border-t border-white/10 py-2">
                  <span>
                    {a.stage} · {a.owner}
                  </span>
                  <b className="whitespace-nowrap">{a.hours} h</b>
                </div>
              ))}
            </div>
          </div>
          <h3 className="font-semibold">Risks and mitigations</h3>
          {risks.map((r) => (
            <div key={r.risk}>
              <b>
                {r.impact} · {r.risk}
              </b>
              <p>{r.mitigation}</p>
            </div>
          ))}
          {alternatives.length > 0 && (
            <>
              <h3 className="font-semibold">Alternative plans</h3>
              {alternatives.map((s) => (
                <div key={s.name} className="p-3 rounded-xl bg-white/5">
                  <b>
                    {s.name} · {s.status}
                  </b>
                  <p>
                    {s.effort} h · {s.days} days · {usd(s.total)} known costs · {s.gap} h short
                  </p>
                </div>
              ))}
            </>
          )}
          <div className="text-xs leading-5 text-slate-400">
            <h3 className="font-semibold">Calculation assumptions</h3>
            {assumptions.map((a) => (
              <p key={a}>{a}</p>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
