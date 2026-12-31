import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock3,
  Layers,
  PenLine,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import { isAxiosError } from 'axios';
import { apiClient } from '../api';
import { useProjects, type WizardData } from '../context/ProjectContext';

const examples = [
  ['Price comparison', 'Build a website that compares product prices across online stores for shoppers.'],
  ['Demand forecast', 'Predict weekly sales for local retailers using Python and historical sales data.'],
  ['Research study', 'Study how screen time affects sleep for college students.'],
  ['Marketing campaign', 'Run a six week campus outreach campaign on Instagram for students.'],
];
const tracks = ['Software', 'AI/ML', 'Research', 'Marketing', 'Business', 'Management', 'General'];
const controls = {
  timeline: { label: 'When do you need it?', options: ['4 weeks', '8 weeks', '12 weeks'], icon: Clock3 },
  teamSize: { label: 'How many people will work on it?', options: ['1', '2', '4'], icon: Users },
  budget: { label: 'What can you spend in USD?', options: ['0', '100', '500'], icon: Wallet },
};
type Field = keyof typeof controls;
type Brief = {
  title: string;
  description: string;
  workflow: string;
  domain: string;
  projectType: string;
  features: string[];
  assumed: string[];
  timeline: string;
  teamSize: number;
  budget: number;
  targetUsers: string;
  experienceLevel: string;
  answers: Record<string, string>;
};
type Proposal = { input: Brief; notes: string[]; questions: { field: Field }[] };
const accent =
  'inline-flex items-center justify-center gap-2 bg-emerald-300 hover:bg-emerald-200 text-[#06261c] font-semibold px-5 py-3 rounded-xl disabled:opacity-60';
const chip =
  'px-3 py-2 text-sm rounded-xl border border-white/15 hover:border-emerald-300/70 text-slate-200 aria-pressed:bg-emerald-300/10 aria-pressed:border-emerald-300';
function toWizard(b: Brief) {
  const form: WizardData = {};
  for (const [key, val] of Object.entries(b)) {
    if (key === 'answers') for (const [k, v] of Object.entries(b.answers)) form['answers.' + k] = v;
    else if (key !== 'assumed') form[key] = Array.isArray(val) ? val.join(', ') : String(val);
  }
  return form;
}
export function IdeaHome({ createOnly = false }: { createOnly?: boolean }) {
  const { projects, resetWizard, setWizardData, acceptProject, setActiveProject } = useProjects();
  const navigate = useNavigate();
  const [text, type] = useState('');
  const [draft, setDraft] = useState<Proposal>();
  const [busy, wait] = useState(false);
  const [error, fail] = useState('');
  const [answers, answer] = useState<Partial<Record<Field, string>>>({});
  const [index, step] = useState(0);
  const box = useRef<HTMLTextAreaElement>(null);
  const b = draft?.input;
  const active = draft?.questions[index]?.field;
  const question = active ? controls[active] : undefined;
  const filled = (input: Brief) => {
    const result = { ...input, assumed: input.assumed.filter((k) => !answers[k as Field]?.trim()) };
    for (const k of ['budget', 'teamSize', 'timeline'] as const) {
      const raw = answers[k]?.trim();
      if (raw && k === 'budget' && /₹|\binr\b|rupees?|€|£/i.test(raw))
        throw new Error('Provide a budget in USD.');
      const v =
        raw &&
        (k === 'timeline'
          ? raw.match(/\d+(?:\.\d+)?\s*(?:days?|weeks?|months?|years?)/i)?.[0] || raw
          : k === 'teamSize' && /^(?:solo|alone|just me)$/i.test(raw)
            ? '1'
            : k === 'budget' && /^(?:free|no budget)$/i.test(raw)
              ? '0'
              : raw.replace(/(\d),(?=\d{3})/g, '$1').match(/-?\d+(?:\.\d+)?/)?.[0] || raw);
      if (!v) continue;
      if (k === 'timeline') {
        if (!/^\d+(?:\.\d+)?\s*(days?|weeks?|months?|years?)$/i.test(v) || parseFloat(v) <= 0)
          throw new Error('Enter a positive duration such as 6 weeks.');
        result.timeline = v;
      } else {
        const n = Number(v);
        if (!Number.isFinite(n) || n < 0 || (k === 'teamSize' && (!Number.isInteger(n) || n < 1)))
          throw new Error('Enter a valid budget or whole team size.');
        result[k] = n;
      }
    }
    return result;
  };
  function change(v: string) {
    type(v);
    setDraft(undefined);
    answer({});
    step(0);
    fail('');
  }
  function detailed() {
    try {
      const form = b ? toWizard(filled(b)) : { description: text, projectType: 'Technical' };
      resetWizard();
      setWizardData(form);
      navigate('/dashboard/create?mode=details');
    } catch (e) {
      fail((e as Error).message);
    }
  }
  async function run(save: boolean, workflow?: string) {
    if (busy) return;
    if (text.trim().length < 3) {
      fail('Describe your idea in at least three characters.');
      box.current?.focus();
      return;
    }
    wait(true);
    fail('');
    try {
      const proposal: Proposal =
        draft && !workflow
          ? draft
          : (await apiClient.post('/projects/idea', { prompt: text, workflow })).data.data;
      if (!save) {
        setDraft(proposal);
        step(0);
        return;
      }
      const ready = filled(proposal.input);
      const response = await apiClient.post('/projects/analyze', ready);
      acceptProject(response.data.data);
      navigate('/dashboard/workspace/blueprint');
    } catch (e) {
      fail(
        isAxiosError(e)
          ? e.response?.data?.message || 'Could not reach ProjectIQ. Check Projects before retrying.'
          : (e as Error).message,
      );
    } finally {
      wait(false);
    }
  }
  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-10">
      <section className="relative overflow-hidden rounded-[28px] border border-emerald-300/20 bg-gradient-to-br from-[#113429] via-[#091b15] to-[#09120f] p-5 sm:p-9">
        <div className="absolute right-[-100px] top-[-130px] rounded-full size-96 border border-emerald-300/10 shadow-[0_0_0_42px_#6ee7b707,0_0_0_84px_#6ee7b704] pointer-events-none" />
        <div className="relative space-y-5">
          <div className="text-emerald-200 flex items-center gap-2 text-xs font-bold uppercase tracking-[.18em]">
            <Sparkles size={16} />
            Project planner
          </div>
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              What would you like to build?
            </h2>
            <p className="mt-2 text-slate-300 text-sm sm:text-base">
              One sentence is enough. You can change every suggestion later.
            </p>
          </div>
          <div className="bg-[#06130f] rounded-2xl border border-white/15 p-4 shadow-xl focus-within:border-emerald-300/70">
            <textarea
              ref={box}
              disabled={busy}
              aria-label="Describe your idea"
              placeholder="I want to build a website that compares prices across online stores…"
              rows={3}
              value={text}
              onChange={(e) => change(e.target.value)}
              maxLength={1600}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) run(true);
              }}
              className="w-full resize-y bg-transparent min-h-24 text-lg placeholder:text-slate-500 text-white focus-visible:!outline-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
              <button
                className="text-sm flex items-center gap-2 text-emerald-200"
                onClick={detailed}
                disabled={busy}
              >
                <PenLine size={16} />
                Use detailed form
              </button>
              <div className="flex flex-wrap gap-2">
                {!b && (
                  <button className={chip} disabled={busy} onClick={() => run(false)}>
                    Personalize first
                  </button>
                )}
                <button className={accent} disabled={busy} onClick={() => run(true)}>
                  {busy ? 'Working…' : b ? 'Build with these choices' : 'Build blueprint'}{' '}
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </div>
          {!b && (
            <div className="flex flex-wrap gap-2">
              {examples.map(([label, sample]) => (
                <button
                  key={label}
                  className={chip}
                  disabled={busy}
                  onClick={() => {
                    change(sample);
                    box.current?.focus();
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          <p className="text-xs text-slate-400">
            Building saves a new project. Missing details start with a solo, eight-week plan and a $0 budget.
            Use USD for cost estimates. No external AI key needed.
          </p>
          {b && draft && (
            <section className="space-y-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold text-xl">{b.title}</h3>
                <label>
                  Workflow{' '}
                  <select
                    aria-label="Suggested workflow"
                    value={b.workflow}
                    disabled={busy}
                    className="bg-[#10291e] border border-white/20 p-2 rounded-lg"
                    onChange={(e) => run(false, e.target.value)}
                  >
                    {tracks.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
              </div>
              <p>
                {b.targetUsers} · {b.features.join(' · ')}
              </p>
              {question && active ? (
                <div className="space-y-3 rounded-2xl border border-white/15 p-4">
                  <div className="text-emerald-300 text-xs">
                    Optional · {index + 1} of {draft.questions.length}
                  </div>
                  <h4 className="flex items-center gap-2 text-lg">
                    <question.icon size={18} />
                    {question.label}
                  </h4>
                  <div className="flex gap-2 flex-wrap">
                    {question.options.map((v) => (
                      <button
                        className={chip}
                        key={v}
                        aria-pressed={answers[active] === v}
                        onClick={() => answer({ ...answers, [active]: v })}
                      >
                        {active === 'budget' ? '$' : ''}
                        {v}
                      </button>
                    ))}
                    <input
                      key={active}
                      aria-label={question.label}
                      className="w-36 rounded-lg border border-white/15 bg-black/20 px-3 py-2"
                      placeholder={'Default ' + b[active]}
                      value={answers[active] || ''}
                      onChange={(e) => answer({ ...answers, [active]: e.target.value })}
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    {index > 0 && <button onClick={() => step(index - 1)}>Back</button>}
                    <button
                      className={chip}
                      onClick={() => {
                        try {
                          filled(b);
                          fail('');
                          step(index + 1);
                        } catch (e) {
                          fail((e as Error).message);
                        }
                      }}
                    >
                      {answers[active] ? 'Continue' : 'Use default'}
                    </button>
                    <button className="text-emerald-300" disabled={busy} onClick={() => run(true)}>
                      Skip remaining and build
                    </button>
                  </div>
                </div>
              ) : (
                <p className="flex items-center gap-2 text-emerald-200">
                  <Check size={16} />
                  Ready to build.{' '}
                  {draft.questions.length > 0 && (
                    <button className="underline" onClick={() => step(0)}>
                      Review choices
                    </button>
                  )}
                </p>
              )}
              <p>
                {answers.timeline || b.timeline} · Team of {answers.teamSize || b.teamSize} · $
                {answers.budget || b.budget}
              </p>
              <details>
                <summary className="flex cursor-pointer gap-1 items-center text-emerald-200">
                  <ChevronDown size={15} />
                  Suggested details
                </summary>
                {Object.entries(b.answers).map(([k, v]) => (
                  <p className="mt-2" key={k}>
                    {k} — {v}
                  </p>
                ))}
              </details>
              {draft.notes.map((note) => (
                <p key={note} className="text-slate-300">
                  {note}
                </p>
              ))}
            </section>
          )}
          {error && (
            <p role="alert" className="text-amber-200">
              {error}
            </p>
          )}
        </div>
      </section>
      {!createOnly && (
        <section className="space-y-4">
          <div className="flex flex-wrap gap-3 justify-between items-center">
            <h3 className="text-lg font-semibold">
              {projects.length ? 'Continue a project' : 'Inside your blueprint'}
            </h3>
            <Link className="text-emerald-300 text-sm" to="/dashboard/overview">
              Detailed dashboard →
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.length
              ? projects.slice(0, 6).map((p) => (
                  <button
                    key={p.id}
                    className="glass-panel rounded-2xl p-5 text-left space-y-3 hover:border-emerald-300/50 min-w-0"
                    onClick={() => {
                      setActiveProject(p);
                      navigate('/dashboard/workspace/blueprint');
                    }}
                  >
                    <span className="text-emerald-200 text-xs flex justify-between">
                      {p.snapshot.workflow?.track || p.projectType}
                      <ArrowUpRight size={16} />
                    </span>
                    <strong className="block truncate text-lg">{p.title}</strong>
                    <span className="text-slate-400 text-sm">
                      {p.timeline} · Team of {p.teamSize}
                    </span>
                  </button>
                ))
              : [
                  ['01', 'Define the scope', 'Review the audience, core features and assumptions.'],
                  ['02', 'Choose an approach', 'See recommended tools, trade-offs and design.'],
                  ['03', 'Plan the work', 'Check effort, risks and your first milestone.'],
                ].map(([n, label, desc]) => (
                  <article className="glass-panel p-5 rounded-2xl space-y-2" key={n}>
                    <div className="flex justify-between text-emerald-300">
                      <span>{n}</span>
                      <Layers size={17} />
                    </div>
                    <h4 className="font-semibold">{label}</h4>
                    <p className="text-sm text-slate-400">{desc}</p>
                  </article>
                ))}
          </div>
          {projects.length > 6 && (
            <Link className="inline-block text-emerald-300" to="/dashboard/projects">
              All projects →
            </Link>
          )}
        </section>
      )}
    </div>
  );
}
