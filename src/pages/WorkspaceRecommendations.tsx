import { StackComparison } from '../components/StackComparison';
import {WorkflowView} from '../components/WorkflowView'
import React from 'react';
import { Cpu, Check, AlertTriangle, ShieldCheck, Sparkles } from 'lucide-react';
import { useProjects } from '../context/ProjectContext';

export const WorkspaceRecommendations: React.FC = () => {
  const { activeProject } = useProjects();

  if(activeProject?.snapshot.workflow?.software===false) return <WorkflowView project={activeProject} view="recommendations"/>;
  if (!activeProject) {
    return (
      <div className="glass-panel p-8 rounded-3xl border border-emerald-500/20 text-center text-slate-400">
        No active project workspace selected. Please create or choose a project first.
      </div>
    );
  }

  const { recommendation } = activeProject;

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="border-b border-emerald-500/20 pb-4 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Cpu className="w-5 h-5 text-emerald-400" />
            <span>Technology Recommendation Engine</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">Ranked by project scope, constraints, skills and integration fit</p>
        </div>
        <div className="px-3 py-1 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-xs font-bold text-emerald-400 flex items-center gap-1.5 shadow-[0_0_15px_rgba(16,185,129,0.3)]">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Weighted comparison</span>
        </div>
      </div>

      <StackComparison key={activeProject.id} snapshot={activeProject.snapshot} />
      <details className="glass-panel p-5 rounded-2xl text-sm">
        <summary className="cursor-pointer text-emerald-300">Saved requirements</summary>
        <p className="mt-3">{activeProject.expectedUsers} · {activeProject.timeline} · {activeProject.teamSize} people · {activeProject.budget}</p>
        <p className="mt-2">{activeProject.snapshot.requirement.successCriteria}</p>
        <p className="mt-2 text-slate-300">{activeProject.analysis.summary}</p>
      </details>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {recommendation.recommendedStack.map((item, idx) => (
          <div key={idx} className="glass-panel p-5 rounded-2xl border border-emerald-500/20 relative overflow-hidden group hover:border-emerald-400/50 transition-all">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-emerald-600/10 to-transparent rounded-tr-2xl group-hover:opacity-100 opacity-50 transition-all"></div>
            <span className="text-[10px] font-bold text-emerald-400 uppercase block tracking-widest">{item.category}</span>
            <h4 className="font-extrabold text-base text-white mt-1.5">{item.name}</h4>
            <p className="text-slate-300 text-xs leading-relaxed mt-2 font-light">{item.reason}</p>
            {activeProject.snapshot.explanation.details[idx]?.tradeoffs.map(note =>
              <p key={note} className="mt-2 text-xs text-amber-200">{note}</p>)}
          </div>
        ))}
      </div>

      {/* Explanations Grid */}
      <div className="glass-panel p-6 rounded-3xl border border-emerald-500/30 space-y-3 bg-gradient-to-r from-emerald-950/20 to-transparent">
        <h3 className="font-extrabold text-sm text-slate-100 flex items-center gap-2">
          <Sparkles className="w-4.5 h-4.5 text-emerald-400" />
          <span>Why Selected & Rationale</span>
        </h3>
        <p className="text-xs text-slate-300 leading-relaxed font-light">{recommendation.whySelected}</p>
      </div>

      {/* Alternatives Comparisons */}
      <div className="space-y-4">
        <h3 className="font-bold text-xs text-emerald-400 uppercase tracking-widest px-1">Detailed Technical Alternatives</h3>
        <div className="grid grid-cols-1 gap-4">
          {recommendation.alternatives.map((alt, i) => (
            <div key={i} className="glass-panel p-6 rounded-2xl border border-emerald-500/20 space-y-4">
              <div className="flex justify-between items-center border-b border-emerald-500/20 pb-2.5">
                <div>
                  <h4 className="font-bold text-sm text-white">{alt.name}</h4>
                  <span className="text-[10px] text-emerald-400/80 font-mono">Category: {alt.category}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-[10px] px-2.5 py-1 bg-emerald-950/40 text-emerald-400 border border-emerald-500/30 rounded-lg font-bold uppercase">{alt.fit == null ? alt.learningCurve : "Stack fit "+alt.fit+"/100"}</span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                <div className="space-y-2">
                  <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    <span>Pros / Advantages</span>
                  </span>
                  <ul className="list-disc pl-4 space-y-1 text-slate-300 font-light">
                    {alt.pros.map((p, idx) => <li key={idx}>{p}</li>)}
                  </ul>
                </div>
                <div className="space-y-2">
                  <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Cons / Tradeoffs</span>
                  </span>
                  <ul className="list-disc pl-4 space-y-1 text-slate-300 font-light">
                    {alt.cons.map((c, idx) => <li key={idx}>{c}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

