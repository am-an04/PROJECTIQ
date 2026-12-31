import type { Snapshot } from '../context/projectAdapter';
type Forecast = Snapshot['mlPredictions'];
const names: Record<string, string> = {
  accepted: 'Acceptance',
  late: 'Deadline overrun',
  duration: 'Duration (weeks)',
  monthly: 'Monthly cost (USD)',
  complexity: 'Complexity (points)',
  features: 'Deliverables',
  team: 'Team size',
  budget: 'Budget (USD)',
  hours: 'Hours per person/week',
  weeks: 'Deadline (weeks)',
};
const pct = (n: number) => (100 * n).toFixed(1) + '%';
const signed = (n: number) => (n > 0 ? '+' : '') + n;
const card = 'glass-panel p-5 space-y-4 rounded-2xl text-sm text-slate-300 print:text-black';
export function ForecastPanel({ data, compact = false }: { data: Forecast; compact?: boolean }) {
  const b = data.benchmark;
  if (data.isFallback || !b || data.lateRisk == null) return null;
  return (
    <div className="space-y-5">
      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-bold">Deadline overrun risk</h3>
          <strong className="text-2xl text-amber-300">{pct(data.lateRisk)}</strong>
        </div>
        <p>
          Estimated chance of taking longer than {Number(data.inputs?.weeks.toFixed(2))} weeks. A project can
          finish late and still meet its acceptance criteria.
        </p>
        <p className="text-xs text-amber-200">
          Experimental estimates ·{' '}
          {b.source === 'synthetic'
            ? 'Trained and tested on simulated software projects. Real-world accuracy is unknown.'
            : 'Trained on user-supplied project records. Verify their coverage before relying on estimates.'}
        </p>
        {data.warnings?.map((w) => (
          <p key={w} className="text-sm text-amber-300">
            {w}
          </p>
        ))}
        {compact && (
          <p>
            Acceptance {pct(data.successProbability)} · {data.timelineWeeks} weeks · $
            {data.estimatedMonthlyCost} / month
          </p>
        )}
      </section>
      {!compact && (
        <>
          <section className={card}>
            <h3 className="text-lg font-bold">What changes the forecast?</h3>
            <p>
              Each row reruns the models with one input changed. Probability differences are in percentage
              points. These comparisons show model behavior and cannot establish cause and effect.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs whitespace-nowrap">
                <thead>
                  <tr>
                    {['Input', 'Change', 'Acceptance', 'Late risk', 'Weeks', 'USD/month'].map((v) => (
                      <th key={v} className="pr-5 py-3">
                        {v}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.sensitivity?.map((s) => (
                    <tr key={s.field} className="border-t border-white/10">
                      <td className="pr-4 py-3">{names[s.field]}</td>
                      <td className="pr-4">
                        {+s.before.toFixed(2)} → {+s.after.toFixed(2)}
                      </td>
                      <td>{signed(s.acceptance)} pp</td>
                      <td>{signed(s.risk)} pp</td>
                      <td>{signed(s.weeks)}</td>
                      <td>{signed(s.cost)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <section className={card}>
            <h3 className="text-lg font-bold">Model performance</h3>
            {b.calibration && (
              <details className="space-y-3">
                <summary className="cursor-pointer text-emerald-300">
                  Calibration and uncertainty · {data.modelVersion}
                </summary>
                <p>
                  Probability bands group held-out examples by forecast. Compare each average prediction with
                  the observed rate. Small groups are less reliable.
                </p>
                {Object.entries(b.results).map(([key, v]) => {
                  const model = v.models.find((m) => m.name === v.selected);
                  const interval = data.intervals?.[key];
                  return (
                    <div key={key} className="rounded-xl border border-white/10 p-3">
                      <strong>{names[key]}</strong>
                      {v.reliability && (
                        <>
                          <p>
                            Brier error before calibration {model?.rawBrier?.toFixed(4)} · after{' '}
                            {model?.testLoss.toFixed(4)}
                          </p>
                          {v.reliability.map((r) => (
                            <p key={r.index}>
                              {r.index * 20}–{r.index * 20 + 20}% · {r.n} cases · predicted {pct(r.forecast)}{' '}
                              · observed {pct(r.observed)}
                            </p>
                          ))}
                        </>
                      )}
                      {interval && v.coverage != null && (
                        <p>
                          90% prediction interval · {interval[0]}–{interval[1]} · test coverage{' '}
                          {pct(v.coverage)}
                        </p>
                      )}
                    </div>
                  );
                })}
                <p>
                  Intervals use calibration errors. Coverage can change on different projects. Outside the
                  training range, treat all estimates with extra caution.
                </p>
              </details>
            )}
            <p>
              {b.calibration && <>{b.calibration.toLocaleString()} calibration · </>}
              {b.train.toLocaleString()} training · {b.validation.toLocaleString()} validation ·{' '}
              {b.test.toLocaleString()} held-out test projects
            </p>
            <p>
              Selection uses the lowest validation error for each target. Brier score measures probability
              error. MAE is the average absolute error in the target’s units. Lower is better for both.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left whitespace-nowrap text-xs">
                <thead>
                  <tr>
                    {[
                      'Target',
                      'Model',
                      'Error',
                      'Validation',
                      'Test',
                      'Test baseline',
                      'Accuracy',
                      'AUC / R²',
                    ].map((h) => (
                      <th key={h} className="pr-5 py-3">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(b.results).flatMap(([key, r]) =>
                    r.models.map((m) => (
                      <tr key={key + m.name} className="border-t border-white/10">
                        <td className="py-3 pr-4">{names[key]}</td>
                        <td className="pr-5">
                          {m.name}
                          {m.name === r.selected && <b className="ml-2 text-emerald-300">Selected</b>}
                        </td>
                        <td>{r.metric}</td>
                        <td>{m.validationLoss.toFixed(4)}</td>
                        <td>{m.testLoss.toFixed(4)}</td>
                        <td>{r.baseline.toFixed(4)}</td>
                        <td>{m.accuracy == null ? '—' : pct(m.accuracy)}</td>
                        <td>{m.auc != null ? 'AUC ' + m.auc.toFixed(3) : 'R² ' + m.r2?.toFixed(3)}</td>
                      </tr>
                    )),
                  )}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-400">
              The baseline always predicts the training event rate or median. Classification accuracy uses a
              50% cutoff. AUC measures ranking and R² measures explained variation on the test set.
            </p>
          </section>
        </>
      )}
    </div>
  );
}
