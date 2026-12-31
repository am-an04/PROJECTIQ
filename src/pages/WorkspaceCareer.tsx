import { useState } from 'react';
import { useProjects } from '../context/ProjectContext';
import type { Career, CareerProfile } from '../context/projectAdapter';

const card = 'glass-panel rounded-2xl p-5 space-y-4';
const field = 'block mt-2 w-full bg-[#071711] border border-white/10 rounded-xl p-3 text-sm text-white';
const button = 'rounded-lg px-4 py-2 border border-emerald-400/30 text-emerald-300 disabled:opacity-50';
function inspect(paths: string[]) {
  const files = paths
    .map((p) => p.trim().replaceAll('\\', '/'))
    .filter((p) => p && !/(^|\/)(node_modules|dist|\.git|vendor|\.venv|build)\//i.test(p));
  if (!files.length) throw Error('Provide one repository file path per line.');
  const rules = {
    readme: /(^|\/)readme(\.[\w-]+)?$/i,
    setup:
      /(^|\/)(package\.json|pom\.xml|requirements.*\.txt|pyproject\.toml|go\.mod|build\.gradle|setup\.md|environment\.yml)$/i,
    tests: /(^|\/)(__tests__|tests?|spec)\/|[.\/_](spec|test)\.|(^|\/)test_|Test\.java$/i,
    automation: /(^|\/)\.github\/workflows\/.+\.ya?ml$/i,
    demo: /(^|\/)(screenshots?|demo|examples?|samples?)\/|\.(gif|mp4|webm)$|screenshot.*\.(png|jpg|webp)$/i,
    docs: /(^|\/)(docs|documentation)\/|architecture\.md$/i,
  };
  return Object.entries(rules)
    .filter(([, re]) => files.some((p) => re.test(p)))
    .map(([id]) => id);
}
export function WorkspaceCareer() {
  const { activeProject: p } = useProjects();
  if (!p) return <p>Select a saved project to review career preparation.</p>;
  if (!p.snapshot.career)
    return <p>Open Projects and save an updated analysis to enable Career for this project.</p>;
  return <CareerPanel key={p.id} id={p.id} data={p.snapshot.career} title={p.title} />;
}
function CareerPanel({ id, data: d, title }: { id: string; data: Career; title: string }) {
  const { saveCareer } = useProjects();
  const [profile, set] = useState<CareerProfile>(d.profile);
  const [repo, setRepo] = useState(profile.repository || '');
  const [paths, setPaths] = useState('');
  const [busy, wait] = useState(false);
  const [message, tell] = useState('');
  const [dirty, mark] = useState(false);
  function change(part: Partial<CareerProfile>) {
    set((old) => ({ ...old, ...part }));
    mark(true);
    tell('');
  }
  async function scan() {
    const slug = repo
      .trim()
      .replace(/^https:\/\/github\.com\//i, '')
      .replace(/\/$/, '')
      .replace(/\.git$/, '');
    if (!/^[a-z\d-]+\/[a-z\d_][a-z\d_.-]*$/i.test(slug)) {
      tell('Enter a public GitHub owner/repository.');
      return;
    }
    wait(true);
    tell('Reading the public file list…');
    try {
      const result = await fetch('https://api.github.com/repos/' + slug + '/git/trees/HEAD?recursive=1', {
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: AbortSignal.timeout(15000),
      });
      if (!result.ok) throw Error();
      const tree = await result.json();
      if (tree.truncated) throw Error();
      change({
        repository: slug,
        flags: inspect(
          tree.tree.filter((f: { type: string }) => f.type === 'blob').map((f: { path: string }) => f.path),
        ),
      });
    } catch {
      tell('Could not read the complete public tree. Check the repository or paste file paths below.');
    } finally {
      wait(false);
    }
  }
  async function save() {
    wait(true);
    tell('');
    try {
      await saveCareer(id, profile);
      mark(false);
      tell('Career profile saved.');
    } catch {
      tell(
        'Save failed. Include a contribution with tools or results. Each skill example needs at least 12 characters.',
      );
    } finally {
      wait(false);
    }
  }
  function download() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([d.markdown], { type: 'text/markdown' }));
    a.download = 'Career-preparation.md';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  const proof = profile.proof || [];
  return (
    <div className="space-y-6 text-sm text-slate-300 max-w-5xl mx-auto">
      <header className="space-y-2">
        <p className="text-emerald-300">{title}</p>
        <h2 className="text-2xl text-white font-bold">Career preparation</h2>
        <p>{d.disclaimer}</p>
      </header>
      <section className={card}>
        <h3 className="font-bold text-lg">Saved assessment · {d.role}</h3>
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            ['Role evidence', d.roleScore],
            ['Résumé coverage', d.resumeScore],
            ['Portfolio files', d.portfolioScore],
          ].map(([name, n]) => (
            <div className="rounded-xl bg-white/5 p-4" key={name}>
              <p>{name}</p>
              <strong className="text-2xl text-emerald-300">{n == null ? 'Unassessed' : n + '%'}</strong>
            </div>
          ))}
        </div>
        <p>Role evidence counts three skill examples and three interview criteria. Each counts equally.</p>
        <button className={button} onClick={download} disabled={dirty}>
          Download career report
        </button>
      </section>
      <form
        className={card}
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <fieldset disabled={busy} className="space-y-5">
          <label className="block">
            Target role
            <select className={field} value={profile.role} onChange={(e) => change({ role: e.target.value })}>
              {d.roles.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
          <h3 className="font-semibold">Your actual work</h3>
          <p>
            Leave unfinished work blank. Describe your own actions and observed results. Avoid secrets or
            private data.
          </p>
          {(['contribution', 'tools', 'result'] as const).map((k) => (
            <label key={k} className="block">
              {
                {
                  contribution: 'Personal contribution',
                  tools: 'Tools or methods used',
                  result: 'Observed result',
                }[k]
              }
              <input
                className={field}
                name={k}
                required={k === 'contribution' && !!(profile.tools || profile.result)}
                maxLength={300}
                value={profile[k] || ''}
                placeholder={
                  k === 'contribution' ? 'Start with an action verb, such as Built or Analyzed' : ''
                }
                onChange={(e) => change({ [k]: e.target.value })}
              />
            </label>
          ))}
          <h3 className="font-semibold">Skill examples · {profile.role}</h3>
          {d.choices[profile.role].map((c) => (
            <label className="block" key={c.id}>
              {c.name}
              <span className="block text-xs text-slate-400 mt-1">{c.task}</span>
              <input
                className={field}
                name={'skill-' + c.id}
                placeholder="Optional · describe what you did"
                minLength={12}
                maxLength={300}
                value={proof.find((x) => x.skill === c.id)?.note || ''}
                onChange={(e) =>
                  change({
                    proof: [
                      ...proof.filter((x) => x.skill !== c.id),
                      ...(e.target.value ? [{ skill: c.id, note: e.target.value }] : []),
                    ],
                  })
                }
              />
            </label>
          ))}
          <h3 className="font-semibold">GitHub portfolio</h3>
          <p>
            Check a public repository or paste its file paths. Only the repository name and detected
            categories are saved. File contents are never requested.
          </p>
          <label className="block">
            Public repository
            <input
              className={field}
              placeholder="owner/repository"
              value={repo}
              onChange={(e) => setRepo(e.target.value)}
            />
          </label>
          <button className={button} type="button" onClick={scan}>
            Check public repository
          </button>
          <details>
            <summary className="cursor-pointer">Use a file list instead</summary>
            <textarea
              className={field}
              aria-label="Repository file paths"
              rows={5}
              placeholder="One relative path per line"
              value={paths}
              onChange={(e) => setPaths(e.target.value)}
            />
            <button
              className={button}
              type="button"
              onClick={() => {
                try {
                  change({ repository: undefined, flags: inspect(paths.split('\n')) });
                  setRepo('');
                } catch {
                  tell('Enter file names first.');
                }
              }}
            >
              Check file list
            </button>
          </details>
          {profile.flags && (
            <div>
              <p>
                {profile.repository || 'Pasted list'} · {profile.flags.length} of 6 categories detected
              </p>
              <button
                type="button"
                className="underline"
                onClick={() => {
                  change({ flags: undefined, repository: undefined });
                  setRepo('');
                }}
              >
                Clear portfolio check
              </button>
            </div>
          )}
        </fieldset>
        <div className="flex flex-wrap gap-4 items-center">
          <button className="bg-emerald-300 text-slate-950 rounded-lg px-4 py-2 font-bold" disabled={busy}>
            Save and assess
          </button>
          <span role="status">{message || (dirty ? 'Save changes to refresh the assessment.' : '')}</span>
        </div>
      </form>
      <section className={card}>
        <h3 className="text-lg font-bold">Interview expectations · {d.role}</h3>
        {d.expectations.map((c) => (
          <p key={c.label}>
            {c.met ? 'Covered' : 'Open'} · {c.label}
          </p>
        ))}
        <p className="text-xs">
          Add validation results and alternatives under Design review notes when editing project requirements.
        </p>
        {d.criteria.map((c) => (
          <p key={c.id}>
            <b>{c.name}</b> ·{' '}
            {c.note || (c.familiar ? 'Listed skill, example needed' : 'No example supplied')}
          </p>
        ))}
      </section>
      <section className={card}>
        <h3 className="text-lg font-bold">Learning path</h3>
        {d.roadmap.length === 0 && (
          <p>All three skills have examples. Practice defending your choices in the questions below.</p>
        )}
        {d.roadmap.map((r) => (
          <article key={r.step}>
            <b className="text-emerald-300">
              {r.step}. {r.topic}
            </b>
            <p>{r.exercise}</p>
            <p className="text-xs text-slate-400">Options · {r.tools}</p>
          </article>
        ))}
      </section>
      <section className={card}>
        <h3 className="text-lg font-bold">Résumé drafts</h3>
        {d.resumeChecks.map((x) => (
          <span key={x.label} className="inline-block mr-3">
            {x.met ? '✓' : '○'} {x.label}
          </span>
        ))}
        {!d.bullets.length && (
          <p>Add a personal contribution to generate a draft. Project targets are excluded.</p>
        )}
        {d.bullets.map((b, i) => (
          <div key={i}>
            <p className="text-xs">Option {i + 1}</p>
            <p className="break-words select-all">{b}</p>
          </div>
        ))}
      </section>
      <section className={card}>
        <h3 className="text-lg font-bold">Portfolio checklist</h3>
        {d.portfolio.map((x) => (
          <p key={x.id}>
            {d.portfolioScore === null ? 'Unchecked' : x.found ? 'Found' : 'Missing'} · {x.action}
          </p>
        ))}
      </section>
      <section className={card}>
        <h3 className="text-lg font-bold">Interview practice</h3>
        {d.questions.map((q, i) => (
          <details key={i}>
            <summary className="cursor-pointer">
              {i + 1}. {q.question}
            </summary>
            <p className="mt-2 text-emerald-300">{q.hint}</p>
          </details>
        ))}
      </section>
    </div>
  );
}
