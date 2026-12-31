import {Link} from 'react-router-dom'
import {Feasibility} from '../components/Feasibility'
import {WorkflowView} from '../components/WorkflowView'
import React from 'react';
import { CalendarRange, DollarSign, AlertTriangle, BookOpen, ShieldCheck } from 'lucide-react';
import { useProjects } from '../context/ProjectContext';

export const WorkspacePlanning: React.FC = () => {
  const { activeProject } = useProjects();

  if(activeProject?.snapshot.workflow?.software===false) return <div className="space-y-6"><Link className="block text-sm text-emerald-300" to="/dashboard/workspace/execution">Open execution board and UI preview →</Link><Feasibility project={activeProject} /><WorkflowView project={activeProject} view="planning"/></div>;
  if (!activeProject) {
    return (
      <div className="glass-panel p-8 rounded-3xl border border-emerald-500/20 text-center text-slate-400">
        No active project workspace selected. Please create or choose a project first.
      </div>
    );
  }

  const { planning } = activeProject;

  return (
    <div className="space-y-6">
      <Link className="block text-sm text-emerald-300" to="/dashboard/workspace/execution">Open execution board and UI preview →</Link><Feasibility project={activeProject} />
      {activeProject.snapshot.workflow && <WorkflowView project={activeProject} view="design"/>}
      {/* Banner */}
      <div className="border-b border-emerald-500/20 pb-4 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <CalendarRange className="w-5 h-5 text-emerald-400" />
            <span>Development roadmap and weekly tasks</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">Sprint scheduling, cost estimations, risk mitigations, and curated learning paths</p>
        </div>
        <div className="px-3 py-1 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-xs font-bold text-emerald-400 flex items-center gap-1.5 shadow-[0_0_15px_rgba(16,185,129,0.3)]">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Sprint Delivery Matrix</span>
        </div>
      </div>

      <details className="glass-panel rounded-xl p-5 text-sm">
        <summary className="cursor-pointer">Weekly tasks ({activeProject.snapshot.planning.estimatedWeeks} weeks)</summary>
        {planning.sprintPlanning.map(w => <div className="mt-3" key={w.sprint}>
          <strong>{w.sprint} · {w.goals.join(', ')}</strong>
          {w.tasks.map(task => <p key={task}>{task}</p>)}
        </div>)}
      </details>
      <div className="glass-panel p-6 rounded-3xl border border-emerald-500/20 space-y-4">
        <h3 className="text-sm font-bold text-slate-200 border-b border-emerald-500/20 pb-2">
          Milestones & Delivery Schedule
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {planning.milestones.map((m) => (
            <div key={m.id} className="p-4 bg-[#040805] border border-emerald-500/20 rounded-2xl space-y-2">
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest block">Phase {m.id}</span>
              <h4 className="font-extrabold text-xs text-slate-100">{m.name}</h4>
              <span className="text-[11px] text-slate-400 font-mono block">Duration: {m.duration}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Grid: Cost Estimates & Risk Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Cloud Cost Breakdown */}
        <div className="glass-panel p-6 rounded-3xl border border-emerald-500/20 space-y-4">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2 border-b border-emerald-500/20 pb-2">
            <DollarSign className="w-4 h-4 text-emerald-400" />
            <span>Monthly Infrastructure Cost Estimate</span>
          </h3>

          <div className="space-y-2.5">
            {planning.costEstimate.map((item, idx) => (
              <div key={idx} className="p-3 bg-[#040805] border border-emerald-500/15 rounded-xl flex items-center justify-between text-xs">
                <div>
                  <h5 className="font-bold text-slate-200">{item.category}</h5>
                  <p className="text-[10px] text-slate-400">{item.details}</p>
                </div>
                <span className="font-extrabold text-emerald-400 bg-emerald-950/40 px-2.5 py-1 rounded-lg border border-emerald-500/30">{item.cost}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Risk Analysis & Mitigation */}
        <div className="glass-panel p-6 rounded-3xl border border-emerald-500/20 space-y-4">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2 border-b border-emerald-500/20 pb-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>Identified Engineering Risks & Mitigations</span>
          </h3>

          <div className="space-y-2.5">
            {planning.riskAnalysis.map((r, idx) => (
              <div key={idx} className="p-3 bg-[#040805] border border-emerald-500/15 rounded-xl text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <h5 className="font-bold text-emerald-400">{r.risk}</h5>
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-400 border border-emerald-500/40">{r.impact} Impact</span>
                </div>
                <p className="text-[11px] text-slate-300 font-light"><strong className="text-emerald-400 font-semibold">Mitigation:</strong> {r.mitigation}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Learning Paths */}
      <div className="glass-panel p-6 rounded-3xl border border-emerald-500/20 space-y-4">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2 border-b border-emerald-500/20 pb-2">
          <BookOpen className="w-4 h-4 text-emerald-400" />
          <span>Recommended Developer Learning Path</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {planning.learningPath.map((lp, idx) => (
            <div key={idx} className="p-4 bg-[#040805] border border-emerald-500/20 rounded-2xl space-y-1">
              <h5 className="font-bold text-xs text-emerald-400">{lp.topic}</h5>
              <p className="text-[11px] text-slate-400">{lp.resource}</p>
              <span className="text-[10px] font-mono text-emerald-400 block pt-1">Learning steps</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

