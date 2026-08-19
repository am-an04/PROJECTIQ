import React, { useState } from 'react';
import { FileText, Copy, Printer, ShieldCheck, Download, Check } from 'lucide-react';
import { useProjects } from '../context/ProjectContext';
import { api } from '../api';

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
    return `
# ProjectIQ Intelligence Blueprint: ${activeProject.title}
Domain: ${activeProject.domain}
Created: ${activeProject.createdAt}
Complexity Grade: ${activeProject.difficulty}

## 1. Project Specifications & Goals
${activeProject.description}

### Selected Features
${activeProject.features.map(f => `- ${f}`).join('\n')}

### Constraints
${activeProject.constraints.map(c => `- ${c}`).join('\n')}

## 2. Technology Recommendation Stack
${recommendation.recommendedStack.map(item => `- **${item.category}**: ${item.name} (${item.reason})`).join('\n')}

Why Selected:
${recommendation.whySelected}

## 3. Recommended Directory Structure
\`\`\`
${architecture.folderStructure}
\`\`\`

## 4. API Endpoint Contracts
${architecture.apiStructure.map(api => `- **${api.method}** \`${api.path}\` - ${api.desc}`).join('\n')}

## 5. Development Milestones
${planning.milestones.map(m => `- ${m.name} (${m.duration}) - ${m.status}`).join('\n')}

## 6. Infrastructure Cost Estimates
${planning.costEstimate.map(cost => `- **${cost.category}**: ${cost.cost} (${cost.details})`).join('\n')}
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
      const res = await api.reports.generate(activeProject, reportFormat, activeProject.id);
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

      {/* Printable Proposal Document Sheet */}
      <div className="glass-panel p-8 md:p-12 rounded-3xl border border-emerald-500/30 bg-[#040805] space-y-8">
        {/* Document Header */}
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
        </div>

        {/* Section 2: Technology Stack */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider">2. Selected Technology Stack</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            {recommendation.recommendedStack.map((item, idx) => (
              <div key={idx} className="p-3 bg-black/40 border border-emerald-500/15 rounded-xl">
                <span className="text-[10px] font-bold text-emerald-400 uppercase block">{item.category}</span>
                <span className="font-bold text-slate-100">{item.name}</span>
                <p className="text-[10px] text-slate-400 line-clamp-2 mt-1">{item.reason}</p>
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

