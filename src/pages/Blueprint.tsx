import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isAxiosError } from 'axios';
import { ArrowUpRight, Check, Send, MessageCircle, PenLine, ArrowRight } from 'lucide-react';
import { useProjects, type Project } from '../context/ProjectContext';
import { apiClient } from '../api';
const panel = 'rounded-2xl border border-white/10 bg-[#0a1713] p-5 space-y-4 min-w-0';
const action = 'inline-flex gap-2 items-center text-emerald-200 hover:text-emerald-100 text-sm font-medium';
const button =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-300 text-[#05231a] font-bold disabled:opacity-50';
const base = '/dashboard/workspace/';
const label = (k: string) =>
  k
    .replace('answers.', '')
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (c) => c.toUpperCase());
type Edit = { key: string; before: string | number | string[]; after: string | number | string[] };
type Reply = { message: string; reply: string; edits?: Edit[]; version?: string };
function Mentor({ project: p }: { project: Project }) {
  const { acceptProject } = useProjects();
  const [messages, update] = useState<Reply[]>([]);
  const [pending, preview] = useState<Reply>();
  const [text, type] = useState('');
  const [error, fail] = useState('');
  const [busy, wait] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages]);
  async function ask(message: string, applyVersion?: string) {
    if (busy || message.trim().length < 2) return;
    wait(true);
    fail('');
    try {
      const { data } = await apiClient.post('/projects/' + p.id + '/mentor', { message, applyVersion });
      if (!alive.current) return;
      const r = data.data;
      if (r.saved) acceptProject(r.saved);
      const item = {
        message: applyVersion ? 'Apply changes' : message,
        reply: r.reply,
        version: r.version,
        edits: r.edits,
      };
      update((list) => [...list.slice(-9), item]);
      preview(r.edits ? item : undefined);
      type('');
    } catch (e) {
      fail(
        isAxiosError(e)
          ? e.response?.data?.message || 'Could not reach the mentor. Retry or use Edit details.'
          : 'Request failed.',
      );
      if (isAxiosError(e) && e.response?.status === 409) preview(undefined);
    } finally {
      wait(false);
    }
  }
  return (
    <section id="project-mentor" className={panel + ' border-emerald-300/20'}>
      <h3 className="flex gap-2 items-center text-lg font-semibold text-white">
        <MessageCircle className="text-emerald-300" size={20} />
        Project mentor
      </h3>
      <p className="text-sm text-slate-300">
        Ask about this plan or suggest a change. Local guidance uses your saved analysis. Conversation stays
        on this page.
      </p>
      <div className="flex gap-2 flex-wrap">
        {[
          'What should I do next?',
          'Why these tools?',
          'Can I finish on time?',
          'What are the risks?',
          'Reduce scope',
          'Team of 3',
        ].map((q) => (
          <button
            key={q}
            disabled={busy || !!pending}
            onClick={() => ask(q)}
            className="text-xs rounded-full px-3 py-2 border border-white/15 hover:bg-emerald-300/10 disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>
      <div
        ref={log}
        role="log"
        aria-label="Mentor replies"
        className="max-h-72 overflow-y-auto space-y-3 text-sm"
      >
        {messages.map((m, i) => (
          <div key={i} className="space-y-2">
            <p className="text-emerald-200 text-right">{m.message}</p>
            <p className="p-3 bg-white/5 rounded-xl whitespace-pre-line">{m.reply}</p>
          </div>
        ))}
      </div>
      {pending ? (
        <div className="rounded-xl border border-amber-300/30 p-4 space-y-3 text-sm">
          <h4 className="text-amber-200 font-semibold">Review changes</h4>
          {pending.edits?.map((e) => (
            <div key={e.key}>
              <strong>{label(e.key)}</strong>
              <div>
                {String(e.before)} → {String(e.after)}
              </div>
            </div>
          ))}
          <p>
            This will replace the current analysis. Review retained evidence and task progress after scope
            changes.
          </p>
          <div className="flex gap-4 flex-wrap">
            <button disabled={busy} className={button} onClick={() => ask(pending.message, pending.version)}>
              Apply changes
            </button>
            <button
              disabled={busy}
              onClick={() => {
                preview(undefined);
                fail('');
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(text.trim());
          }}
          className="flex items-center gap-2"
        >
          <input
            value={text}
            onChange={(e) => type(e.target.value)}
            maxLength={400}
            minLength={2}
            required
            disabled={busy}
            className="rounded-xl bg-black/20 p-3 border border-white/15 flex-1 min-w-0 text-sm"
            aria-label="Ask your mentor"
            placeholder="Try “Change deadline to 6 weeks”"
          />
          <button aria-label="Send to mentor" className={button} disabled={busy}>
            <Send size={17} />
          </button>
        </form>
      )}
      <details>
        <summary className="text-emerald-200 cursor-pointer">What can I change?</summary>
        <p className="text-slate-300 mt-2">
          Try “Change title to Campus Market”, “Set audience to students”, “Set goal to reach 50 signups”,
          “Add reminders”, “Budget $200”, “Fast delivery” or “Reduce scope”. Preview each change before
          saving.
        </p>
      </details>
      {busy && <p role="status">Checking the plan…</p>}
      {error && (
        <p role="alert" className="text-amber-200">
          {error}
        </p>
      )}
    </section>
  );
}
export function Blueprint() {
  const { activeProject: p, editProject, resetWizard } = useProjects();
  const navigate = useNavigate();
  const [error, fail] = useState('');
  if (!p?.snapshot.workflow)
    return (
      <div>
        <h2>Open a saved project to see its blueprint.</h2>
        <Link to="/dashboard/projects">Choose a project</Link>
      </div>
    );
  const s = p.snapshot,
    w = p.snapshot.workflow,
    c = s.planning.feasibility;
  const assumption = new Set(p.assumed || []);
  const terms: Record<string, string | number> = {
    title: p.title,
    workflow: w.track,
    domain: p.domain,
    features: p.features.join(', '),
    targetUsers: p.expectedUsers,
    timeline: p.timeline,
    budget: p.budget,
    teamSize: p.teamSize,
    experienceLevel: p.experienceLevel,
    expectedScale: p.expectedScale,
    ...Object.fromEntries(Object.entries(p.answers || {}).map(([k, v]) => ['answers.' + k, v])),
  };
  async function edit() {
    try {
      await editProject(p!.id);
      navigate('/dashboard/create');
    } catch {
      fail('Cannot open the editor. Please retry.');
    }
  }
  return (
    <div className="max-w-7xl mx-auto space-y-5 pb-12 [overflow-wrap:anywhere] text-slate-200 text-sm">
      <header className="flex flex-wrap gap-4 justify-between items-center">
        <div className="space-y-1 min-w-0">
          <p className="flex gap-2 items-center text-emerald-300">
            <Check size={16} />
            Saved blueprint · {w.track}
          </p>
          <h2 className="text-3xl font-bold text-white">{p.title}</h2>
        </div>
        <div className="flex flex-wrap gap-4">
          <button onClick={edit} className={action}>
            <PenLine size={15} />
            Edit details
          </button>
          <Link to={base + 'reports'} className={button}>
            Open report <ArrowUpRight size={16} />
          </Link>
        </div>
      </header>
      {error && <p role="alert">{error}</p>}
      <div className="grid xl:grid-cols-[1.6fr_1fr] gap-5 items-start">
        <div className="space-y-5 min-w-0">
          <section className={panel + ' bg-gradient-to-br from-[#123b2e] to-[#091712]'}>
            <p className="text-xs uppercase tracking-[.15em] text-emerald-200">Your idea</p>
            <p className="text-lg text-white">{p.description}</p>
            {/₹|\binr\b|rupees?|€|£/i.test(p.description) && assumption.has('budget') && (
              <p className="text-amber-200">
                No currency conversion was applied. Review the suggested $0 budget or enter a USD amount.
              </p>
            )}
            {p.constraints?.length > 0 && <p>Constraints · {p.constraints.join(' · ')}</p>}
            <a className="text-emerald-200 xl:hidden inline-block" href="#project-mentor">
              Ask the mentor or change this plan ↓
            </a>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {['timeline', 'teamSize', 'budget', 'experienceLevel'].map((k) => (
                <div key={k} className="p-3 rounded-xl bg-black/20">
                  <p className="text-slate-400 text-xs">{label(k)}</p>
                  <p className="text-lg font-semibold">{terms[k]}</p>
                  {assumption.has(k) && <small className="text-amber-200">Suggested</small>}
                </div>
              ))}
            </div>
            <p>
              For {p.expectedUsers} · {p.expectedScale} scale
            </p>
            <h3 className="text-lg font-semibold text-white">First release</h3>
            <div className="flex flex-wrap gap-2">
              {p.features.map((f, i) => (
                <span key={i} className="border border-emerald-300/20 rounded-xl bg-emerald-300/5 px-3 py-2">
                  {f}
                </span>
              ))}
            </div>
            <p>
              <strong>Success criterion</strong> · {w.outcome}
            </p>
            {assumption.size > 0 && (
              <details key={p.id} className="text-sm border-t border-white/10 pt-3">
                <summary className="text-amber-200 cursor-pointer">
                  Review {assumption.size} suggested fields
                </summary>
                <p className="py-2">
                  These suggestions filled gaps in the brief. Verify them before committing. Budgets are in
                  USD.
                </p>
                {Array.from(assumption).map((k) => (
                  <p key={k} className="py-1">
                    <b>{label(k)}</b> · {terms[k]}
                  </p>
                ))}
                <button className={action + ' mt-3'} onClick={edit}>
                  Edit assumptions <ArrowRight size={14} />
                </button>
              </details>
            )}
          </section>
          <section className={panel}>
            <div className="flex justify-between gap-3 flex-wrap">
              <h3 className="text-lg font-bold text-white">
                {w.software ? 'Technology choices' : 'Suggested methods'}
              </h3>
              <Link className={action} to={base + 'recommendations'}>
                Compare alternatives →
              </Link>
            </div>
            {s.recommendations.map((r) => (
              <div key={r.category} className="border-t border-white/10 pt-3">
                <div className="flex flex-wrap items-center gap-2">
                  <strong className="text-emerald-200">{r.technology.name}</strong>
                  <span className="text-xs text-slate-400">{r.category}</span>
                </div>
                <p className="mt-1 text-slate-300">{r.reasons[0]}</p>
              </div>
            ))}
            <Link className={action} to={base + 'architecture'}>
              {w.software ? 'Explore architecture' : 'View workflow'} <ArrowUpRight size={15} />
            </Link>
          </section>
          <section className={panel}>
            <h3 className="text-lg text-white font-bold">Delivery plan</h3>
            {c && (
              <p>
                {c.current.status} · {c.current.effort} work hours · {c.current.capacity} available ·{' '}
                {c.complete ? '$' + c.current.total + ' estimated' : 'Cost inputs incomplete'}
              </p>
            )}
            {w.stages.map((t) => (
              <div key={t.phaseIndex} className="flex gap-3">
                <span className="text-emerald-300 shrink-0">Week {t.dueWeek}</span>
                <div>
                  <b>{t.name}</b> · {t.deliverable}
                  <p className="text-slate-400">{t.description}</p>
                </div>
              </div>
            ))}
            <Link className={action} to={base + 'planning'}>
              Costs, tasks and milestones →
            </Link>
          </section>
        </div>
        <div className="space-y-5 min-w-0 xl:sticky xl:top-20">
          <Mentor key={p.id} project={p} />
          <section className={panel}>
            <h3 className="font-semibold text-white text-lg">Risk to address</h3>
            <p>{w.risk}</p>
            <p className="text-emerald-200">{w.mitigation}</p>
            {s.evaluation.review?.actions[0] && <p>{s.evaluation.review.actions[0].action}</p>}
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                ['evaluation', 'Design review'],
                ['insights', 'Learning plan'],
                ['execution', 'Tasks & preview'],
                ['career', 'Career readiness'],
                ['analytics', 'Analytics'],
                ['outcomes', 'Outcomes'],
              ].map(([route, title]) => (
                <Link key={route} className={action} to={base + route}>
                  {title} <ArrowUpRight size={14} />
                </Link>
              ))}
            </div>
          </section>
          <button
            className={action}
            onClick={() => {
              resetWizard();
              navigate('/dashboard/create');
            }}
          >
            Start another idea →
          </button>
        </div>
      </div>
    </div>
  );
}
