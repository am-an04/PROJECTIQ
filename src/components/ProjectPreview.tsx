import { useState, useRef } from 'react';
import type { Project } from '../context/ProjectContext';

function fields(track: string, feature: string) {
  if (track === 'AI/ML') return ['Example input', 'Expected result', 'Save test case'];
  if (track === 'Research') return ['Research question', 'Observation', 'Record observation'];
  if (track === 'Marketing') return ['Audience segment', 'Campaign message', 'Preview campaign'];
  if (track === 'Business') return ['Customer segment', 'Offer', 'Preview offer'];
  if (track === 'Management') return ['Request', 'Approver', 'Submit for review'];
  if (/book|appointment|schedule/i.test(feature)) return ['Service', 'Preferred time', 'Request booking'];
  if (/stock|product|inventory|catalog/i.test(feature)) return ['Item', 'Quantity', 'Update inventory'];
  if (/course|enroll/i.test(feature)) return ['Course', 'Student alias', 'Request enrollment'];
  if (/expense|payment|budget/i.test(feature)) return ['Category', 'Amount', 'Record expense'];
  return ['Title', 'Details', 'Submit entry'];
}
export function ProjectPreview({ project: p }: { project: Project }) {
  const demo = useRef<HTMLFormElement>(null);
  const flow = p.snapshot.workflow!;
  const options = p.features.length ? p.features : flow.stages.map((s) => s.deliverable);
  const [mobile, size] = useState(false);
  const [tab, select] = useState(0);
  const [history, save] = useState<{ feature: string; name: string; value: string }[]>([]);
  const feature = options[tab];
  const [first, second, submit] = fields(flow.track, feature);
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap gap-3 items-center">
        <h3 className="text-lg font-semibold mr-auto">Interactive UI preview</h3>
        {['Desktop', 'Mobile'].map((v, i) => (
          <button
            key={v}
            aria-pressed={mobile === !!i}
            className="rounded-lg px-4 py-2 bg-white/5 aria-pressed:text-emerald-300 aria-pressed:ring-1"
            onClick={() => size(!!i)}
          >
            {v}
          </button>
        ))}
        <button
          onClick={() => {
            save([]);
            demo.current?.reset();
            select(0);
          }}
          className="underline"
        >
          Reset demo
        </button>
      </div>
      <p className="text-slate-400">
        A template based on your workflow and features. Use sample values only. Entries stay in this preview
        until you leave or reset it.
      </p>
      <div
        className={
          'mx-auto overflow-hidden bg-[#f2f6f5] text-slate-900 rounded-3xl border-4 border-slate-700 ' +
          (mobile ? 'max-w-[375px]' : 'w-full')
        }
      >
        <header className="p-5 bg-[#104b40] text-white">
          <p className="text-xs uppercase tracking-wider text-emerald-200">{flow.audience} · Demo</p>
          <h4 className="text-2xl font-semibold mt-2">{p.title}</h4>
          <p className="mt-2">{flow.outcome}</p>
        </header>
        <div className={'grid gap-4 p-4 ' + (mobile ? '' : 'md:grid-cols-[1fr_2fr]')}>
          <div className="space-y-2">
            {options.map((f, i) => (
              <button
                key={i}
                aria-pressed={tab === i}
                onClick={() => select(i)}
                className="w-full text-left rounded-xl p-3 bg-white aria-pressed:bg-emerald-100 aria-pressed:text-emerald-900 font-semibold"
              >
                {f}
              </button>
            ))}
          </div>
          <div className="min-w-0">
            <form
              ref={demo}
              key={tab}
              className="rounded-xl bg-white p-5 space-y-4 shadow-sm"
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const data = new FormData(form);
                save(
                  [
                    { feature, name: String(data.get('name')), value: String(data.get('value')) },
                    ...history,
                  ].slice(0, 10),
                );
                form.reset();
              }}
            >
              <h5 className="text-lg font-semibold">{feature}</h5>
              {[first, second].map((label, i) => (
                <label key={label} className="block">
                  {label}
                  <input
                    required
                    pattern=".*\S.*"
                    name={i ? 'value' : 'name'}
                    maxLength={120}
                    className="mt-1 w-full block border border-slate-300 bg-white rounded-lg p-3 text-slate-900"
                  />
                </label>
              ))}
              <button className="bg-[#104b40] text-white rounded-lg px-4 py-3">{submit}</button>
            </form>
            <div aria-live="polite" className="mt-4 space-y-2">
              <strong>Recent activity · {history.length}</strong>
              {history.map((r, i) => (
                <div key={i} className="p-3 rounded-xl bg-white">
                  <small>{r.feature}</small>
                  <p>
                    {r.name} · {r.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
