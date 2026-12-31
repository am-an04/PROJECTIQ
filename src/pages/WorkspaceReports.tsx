import {ForecastPanel} from '../components/ForecastPanel'
import {DesignReview} from '../components/DesignReview'
import {Blueprint} from '../components/Blueprint'
import {Feasibility} from '../components/Feasibility'
import {WorkflowView} from '../components/WorkflowView'
import React, { useState } from 'react';
import { FileText, Copy, Printer, ShieldCheck, Download, Check } from 'lucide-react';
import { useProjects } from '../context/ProjectContext';
import { api } from '../api';

function CareerReport({text}:{text?:string}){
  if(!text)return null
  return <details open className="glass-panel p-5 rounded-xl">
    <summary className="font-bold cursor-pointer">Career preparation</summary>
    <div className="break-words text-sm space-y-2 mt-4">
    {text.split('\n\n').map((line,i)=>line.startsWith('#')?
      <h3 className="font-semibold text-emerald-300 pt-3" key={i}>{line.replace(/^#+ /,'')}</h3>:
      <p key={i}>{line.replace(/^- /,'• ')}</p>)}
    </div>
  </details>
}

export const WorkspaceReports: React.FC = () => {
  const { activeProject } = useProjects();
  const [copied, setCopied] = useState(false);
  const [reportFormat] = useState<'markdown' | 'json' | 'pdf'>('markdown');
  const [downloading, setDownloading] = useState(false);

  if (!activeProject) {
    return (
      <div className="glass-panel p-8 rounded-3xl border border-emerald-500/20 text-center text-slate-400">
        No active project workspace selected. Please create or choose a project first.
      </div>
    );
  }

  const { recommendation, architecture, planning, evaluation } = activeProject;

  const handlePrint = () => {
    window.print();
  };

  const getMarkdownContent = () => {
    if(activeProject.snapshot.workflow?.software===false) return activeProject.snapshot.workflow.markdown+'\n\n'+(activeProject.snapshot.career?.markdown??'')
    return `
# ProjectIQ Intelligence Blueprint: ${activeProject.title}
Domain: ${activeProject.domain}
Created: ${activeProject.createdAt}
Complexity Grade: ${activeProject.difficulty}

## 1. Project Specifications & Goals
${activeProject.description}
${activeProject.assumed?.length?'Suggested fields to review — '+activeProject.assumed.join(', '):''}
Success criterion — ${activeProject.snapshot.requirement.successCriteria || 'Unspecified'}
${activeProject.analysis.summary}

### Selected Features
${activeProject.features.map(f => `- ${f}`).join('\n')}

### Constraints
${activeProject.constraints.map(c => `- ${c}`).join('\n')}

## 2. Technology Recommendation Stack
${recommendation.recommendedStack.map(item => `- **${item.category}**: ${item.name} (${item.reason})`).join('\n')}

Why Selected:
${recommendation.whySelected}
${[...activeProject.snapshot.explanation.warnings||[],...activeProject.snapshot.explanation.exclusions||[]].join('\n')}
${activeProject.snapshot.recommendations.flatMap(r=>(r.comparisons||[]).map(c=>c.name+' — '+c.stackScore+'/100 stack fit. '+c.reason+' '+c.tradeoff)).join('\n')}

## 3. Recommended Directory Structure
\`\`\`
${architecture.folderStructure}
\`\`\`

## 4. Architecture
${activeProject.snapshot.architecture.databaseArchitecture}
${activeProject.snapshot.architecture.apiArchitecture}
${activeProject.snapshot.architecture.deploymentArchitecture}
${activeProject.snapshot.architecture.design?.markdown ?? architecture.apiStructure.map(api => `- **${api.method}** \`${api.path}\` - ${api.desc}`).join('\n')}

## 5. Development Milestones
${planning.milestones.map(m => `- ${m.name} (${m.duration}) - ${m.status}`).join('\n')}

## 6. Infrastructure Cost Estimates
${planning.costEstimate.map(cost => `- **${cost.category}**: ${cost.cost} (${cost.details})`).join('\n')}
${activeProject.snapshot.mlPredictions.markdown??''}
${activeProject.snapshot.career?.markdown??''}
${activeProject.snapshot.evaluation.review?.markdown??''}
${activeProject.snapshot.planning.feasibility?.markdown??''}
    `.trim();
  };

  const handleCopyMarkdown = () => {
    navigator.clipboard.writeText(getMarkdownContent());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadReport = async () => {
    setDownloading(true);
    try {
      const res = await api.reports.generate({...activeProject.snapshot, project:{title:activeProject.title}}, reportFormat, activeProject.id);
      const blob = new Blob([res.data.data.content], { type: reportFormat === 'json' ? 'application/json' : 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${activeProject.title.toLowerCase().replace(/\s+/g, '_')}_report.${reportFormat === 'json' ? 'json' : 'md'}`;
      a.click();
    } catch (err) {
      console.warn('Backend report API offline, downloading local report version');
      const blob = new Blob([getMarkdownContent()], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${activeProject.title.toLowerCase().replace(/\s+/g, '_')}_report.md`;
      a.click();
    } finally {
      setDownloading(false);
    }
  };

  if(activeProject.snapshot.workflow?.software===false) return <div className="space-y-6">
    <div className="no-print flex gap-5 text-emerald-300">
      <button disabled={downloading} onClick={handleDownloadReport}>Export Proposal</button>
      <button onClick={handleCopyMarkdown}>{copied?'Copied':'Copy Markdown'}</button>
      <button onClick={handlePrint}>Print</button>
    </div><ForecastPanel data={activeProject.snapshot.mlPredictions} compact/><DesignReview project={activeProject} report/><CareerReport text={activeProject.snapshot.career?.markdown}/><Feasibility project={activeProject}/><Blueprint project={activeProject}/><WorkflowView project={activeProject} view="report"/></div>
  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="border-b border-emerald-500/20 pb-4 flex items-center justify-between no-print">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-400" />
            <span>Executive Project Proposal & Reports</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">Export project specifications, architecture contracts, and Gantt charts</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleCopyMarkdown}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#040805] border border-emerald-500/30 hover:border-emerald-400 rounded-xl text-xs font-bold text-slate-200 transition-all cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-emerald-400" />}
            <span>{copied ? 'Copied!' : 'Copy MD'}</span>
          </button>

          <button
            onClick={handleDownloadReport}
            disabled={downloading}
            className="btn-green-primary flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black text-black shadow-[0_0_15px_rgba(16,185,129,0.3)] cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{downloading ? 'Exporting...' : 'Export Proposal'}</span>
          </button>

          <button
            onClick={handlePrint}
            className="btn-green-primary flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-black shadow-[0_0_15px_rgba(16,185,129,0.3)] cursor-pointer"
          >
            <Printer className="w-4 h-4 text-black" />
            <span>Print PDF</span>
          </button>
        </div>
      </div>

      <ForecastPanel data={activeProject.snapshot.mlPredictions} compact/><DesignReview project={activeProject} report/><CareerReport text={activeProject.snapshot.career?.markdown}/><Feasibility project={activeProject}/>
      <div className="glass-panel p-8 md:p-12 rounded-3xl border border-emerald-500/30 bg-[#040805] space-y-8">
        <Blueprint project={activeProject}/>{/* Document Header */}
        <div className="flex justify-between items-start border-b border-emerald-500/20 pb-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span className="font-black text-lg text-emerald-400 tracking-wider">PROJECTIQ INTELLIGENCE REPORT</span>
            </div>
            <h1 className="text-2xl font-black text-white">{activeProject.title}</h1>
            <p className="text-xs text-slate-400 mt-1">{activeProject.domain} • Scale: {activeProject.difficulty}</p>
          </div>
          <div className="text-right text-xs text-slate-400 space-y-1">
            <p><strong className="text-emerald-400">Date:</strong> {activeProject.createdAt}</p>
            <p><strong className="text-emerald-400">Budget Target:</strong> {activeProject.budget}</p>
            <p><strong className="text-emerald-400">Overall Score:</strong> {evaluation.scores.overall}/100</p>
          </div>
        </div>

        {/* Section 1: Executive Summary */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider">1. Executive Overview & Description</h3>
          <p className="text-xs text-slate-300 leading-relaxed font-light">{activeProject.description}</p>
          <p className="text-sm mt-2">{activeProject.snapshot.requirement.successCriteria}</p>
          <p className="text-xs mt-2">{activeProject.analysis.summary}</p>
        </div>

        {/* Section 2: Technology Stack */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider">2. Selected Technology Stack</h3>
          <p className="text-sm">{recommendation.whySelected}</p>
          {activeProject.snapshot.explanation.warnings?.map(w=><p key={w} className="text-xs text-amber-200">{w}</p>)}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            {recommendation.recommendedStack.map((item, idx) => (
              <div key={idx} className="p-3 bg-black/40 border border-emerald-500/15 rounded-xl">
                <span className="text-[10px] font-bold text-emerald-400 uppercase block">{item.category}</span>
                <span className="font-bold text-slate-100">{item.name}</span>
                <p className="text-[10px] text-slate-400 mt-1">{item.reason}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Architecture Folder Tree */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider">3. Enterprise Codebase Hierarchy</h3>
          <pre className="text-xs font-mono text-emerald-400 bg-black/40 p-4 rounded-xl border border-emerald-500/15 overflow-x-auto">
            {architecture.folderStructure}
          </pre>
        </div>
      </div>
    </div>
  );
};

