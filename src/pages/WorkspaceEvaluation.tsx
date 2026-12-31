import {DesignReview} from '../components/DesignReview'
import {Feasibility} from '../components/Feasibility'
import {WorkflowView} from '../components/WorkflowView'
import React from 'react';
import { CheckSquare, ShieldCheck, Award, TrendingUp } from 'lucide-react';
import { useProjects } from '../context/ProjectContext';

export const WorkspaceEvaluation: React.FC = () => {
  const { activeProject } = useProjects();

  if(activeProject?.snapshot.evaluation.review)return <div className="space-y-6">
    <Feasibility project={activeProject} compact/>
    <DesignReview key={activeProject.id} project={activeProject} editable/>
    {activeProject.snapshot.workflow?.software===false&&<WorkflowView project={activeProject} view="evaluation"/>}
  </div>
  if(activeProject?.snapshot.workflow?.software===false) return <div className="space-y-6"><Feasibility project={activeProject} compact/><WorkflowView project={activeProject} view="evaluation"/></div>;
  if (!activeProject) {
    return (
      <div className="glass-panel p-8 rounded-3xl border border-emerald-500/20 text-center text-slate-400">
        No active project workspace selected. Please create or choose a project first.
      </div>
    );
  }

  const { evaluation } = activeProject;
  const { scores } = evaluation;

  return (
    <div className="space-y-6">
      <Feasibility project={activeProject} compact/>
      {/* Banner */}
      <div className="border-b border-emerald-500/20 pb-4 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-emerald-400" />
            <span>Project Quality & Placement Evaluation</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">Resume impact scores, placement readiness metrics, and analytical improvements</p>
        </div>
        <div className="px-3 py-1 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-xs font-bold text-emerald-400 flex items-center gap-1.5 shadow-[0_0_15px_rgba(16,185,129,0.3)]">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Obsidian Career Readiness</span>
        </div>
      </div>

      {/* Main Score Meters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-3xl border border-emerald-500/30 bg-gradient-to-tr from-emerald-950/40 to-transparent text-center space-y-2 relative overflow-hidden">
          <Award className="w-8 h-8 text-emerald-400 mx-auto" />
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Overall Quality Score</span>
          <div className="text-4xl font-black text-white tracking-tight">{scores.overall} / 100</div>
          <p className="text-[11px] text-emerald-400 font-semibold">Architectural Rigor Rating</p>
        </div>

        <div className="glass-panel p-6 rounded-3xl border border-emerald-500/30 bg-gradient-to-tr from-emerald-900/30 to-transparent text-center space-y-2 relative overflow-hidden">
          <ShieldCheck className="w-8 h-8 text-emerald-400 mx-auto" />
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Resume Impact Score</span>
          <div className="text-4xl font-black text-white tracking-tight">{scores.resume} / 100</div>
          <p className="text-[11px] text-emerald-400 font-semibold">CV Recruiter Appeal Index</p>
        </div>

        <div className="glass-panel p-6 rounded-3xl border border-emerald-500/30 bg-gradient-to-tr from-emerald-950/30 to-transparent text-center space-y-2 relative overflow-hidden">
          <TrendingUp className="w-8 h-8 text-emerald-400 mx-auto" />
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Placement Readiness</span>
          <div className="text-4xl font-black text-white tracking-tight">{scores.placement} / 100</div>
          <p className="text-[11px] text-emerald-400 font-semibold">Analytical Job Readiness</p>
        </div>
      </div>

      {/* Score Category Breakdown */}
      <div className="glass-panel p-6 rounded-3xl border border-emerald-500/20 space-y-4">
        <h3 className="text-sm font-bold text-slate-200 border-b border-emerald-500/20 pb-2">
          Dimension Score Breakdown
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          {[
            { label: 'Security', val: activeProject.snapshot.evaluation.categoryScores.security },
            { label: 'Technical quality', val: activeProject.snapshot.evaluation.categoryScores.technicalQuality },
            { label: activeProject.snapshot.planning.feasibility?.complete===false?'Coverage of known costs and hours':'Feasibility', val: activeProject.snapshot.evaluation.categoryScores.feasibility },
            { label: 'Complexity', val: scores.complexity },
            { label: 'Innovation', val: scores.innovation },
            { label: 'Scalability', val: scores.scalability },
            { label: 'Maintainability', val: scores.maintainability }
          ].map((d, i) => (
            <div key={i} className="p-4 bg-[#040805] border border-emerald-500/15 rounded-2xl space-y-1">
              <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider block">{d.label}</span>
              <span className="text-xl font-black text-white">{d.val}%</span>
            </div>
          ))}
        </div>
      </div>

      <section className="glass-panel p-5 rounded-2xl text-sm">
        <h3 className="font-semibold mb-2">Strengths from the rule-based evaluation</h3>
        {activeProject.snapshot.evaluation.strengths.map(item => <p key={item}>{item}</p>)}
      </section>
      <div className="glass-panel p-6 rounded-3xl border border-emerald-500/20 space-y-4">
        <h3 className="text-sm font-bold text-slate-200 border-b border-emerald-500/20 pb-2">
          Actionable Career & Technical Improvements
        </h3>

        <ul className="space-y-2 text-xs">
          {evaluation.suggestions.map((s, idx) => (
            <li key={idx} className="p-3 bg-[#040805] border border-emerald-500/20 rounded-xl text-slate-300 flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <span className="leading-relaxed font-light">{s}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

