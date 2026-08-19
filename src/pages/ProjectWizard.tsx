import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Layers,
  Terminal,
  Database,
  CalendarRange,
  CheckCircle2,
  ShieldAlert,
  FolderTree,
  Cpu,
  DollarSign,
  Award,
  BookOpen
} from 'lucide-react';
import { useProjects } from '../context/ProjectContext';

export const ProjectWizard: React.FC = () => {
  const navigate = useNavigate();
  const { wizardStep, setWizardStep, wizardData, setWizardData, createProjectFromWizard } = useProjects();



  // Loading simulation states
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisStatus, setAnalysisStatus] = useState('');

  // Active generated project reference
  const { activeProject } = useProjects();

  const handleNextStep = () => {
    if (wizardStep === 1) {
      if (!wizardData.title.trim() || !wizardData.description.trim()) {
        alert('Please fill out the Project Title and Description.');
        return;
      }
      // Trigger AI Analysis simulation
      setIsAnalyzing(true);
      setAnalysisProgress(10);
      setAnalysisStatus('Parsing requirements prompt...');
    } else if (wizardStep === 6) {
      navigate('/dashboard');
    } else {
      setWizardStep(wizardStep + 1);
    }
  };

  const handleBackStep = () => {
    if (wizardStep > 1) {
      setWizardStep(wizardStep - 1);
    } else {
      navigate('/dashboard');
    }
  };

  // Simulated AI generator progress bar
  useEffect(() => {
    if (!isAnalyzing) return;

    const interval = setInterval(() => {
      setAnalysisProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsAnalyzing(false);
            createProjectFromWizard();
            setWizardStep(2);
          }, 600);
          return 100;
        }

        const next = prev + 15;
        if (next < 30) setAnalysisStatus('Detecting functional domains...');
        else if (next < 60) setAnalysisStatus('Comparing technology alternatives...');
        else if (next < 85) setAnalysisStatus('Scaffolding database schema & API pathways...');
        else setAnalysisStatus('Evaluating resume CV matching index...');

        return next;
      });
    }, 450);

    return () => clearInterval(interval);
  }, [isAnalyzing]);



  // Form rendering helpers
  const stepTitles = [
    'Project Input',
    'Requirement Analysis',
    'Stack Recommendation',
    'System Architecture',
    'Planning & Costing',
    'IQ Evaluation'
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6 relative pb-20">

      {/* Wizard Step Stepper Indicator */}
      {!isAnalyzing && (
        <div className="glass-panel p-4 rounded-2xl border border-white/[0.05] flex items-center justify-between overflow-x-auto gap-4 scrollbar-none">
          {stepTitles.map((title, index) => {
            const stepNum = index + 1;
            const isCompleted = wizardStep > stepNum;
            const isActive = wizardStep === stepNum;
            const isSelectable = wizardStep >= 2 && stepNum >= 2; // Allow free navigation on results

            return (
              <div
                key={stepNum}
                onClick={() => isSelectable && setWizardStep(stepNum)}
                className={`flex items-center gap-2 shrink-0 cursor-pointer ${isSelectable ? 'hover:opacity-80' : 'pointer-events-none'}`}
              >
                <div className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-[10px] transition-all border ${isActive
                    ? 'bg-aiCyan border-aiCyan text-darkBg shadow-glow-cyan'
                    : isCompleted
                      ? 'bg-white/10 border-white/20 text-slate-300'
                      : 'border-white/5 bg-white/[0.01] text-slate-500'
                  }`}>
                  {stepNum}
                </div>
                <span className={`text-[11px] font-semibold transition-colors ${isActive ? 'text-white' : 'text-slate-500'}`}>
                  {title}
                </span>
                {index < stepTitles.length - 1 && (
                  <ChevronRightSmall />
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Main Container */}
      <AnimatePresence mode="wait">
        {isAnalyzing ? (
          // Simulation Loading View
          <motion.div
            key="analyzing"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="glass-panel p-16 rounded-3xl border border-white/[0.08] text-center space-y-6 flex flex-col items-center justify-center min-h-[400px]"
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-aiCyan to-aiBlue flex items-center justify-center shadow-glow-cyan animate-pulse">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <div className="space-y-2">
              <h3 className="font-bold text-lg text-white">ProjectIQ Generative Pipeline</h3>
              <p className="text-xs text-slate-400 font-mono animate-pulse">{analysisStatus}</p>
            </div>

            {/* Loading Bar */}
            <div className="w-64 h-1.5 bg-slate-900 rounded-full overflow-hidden border border-white/5">
              <div
                className="h-full bg-gradient-to-r from-aiCyan to-aiBlue transition-all duration-300"
                style={{ width: `${analysisProgress}%` }}
              ></div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={wizardStep}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass-panel p-8 rounded-3xl border border-white/[0.06] shadow-xl space-y-6"
          >
            {/* Step 1: Info Collection */}
            {wizardStep === 1 && (
              <div className="space-y-6">
                <div className="border-b border-darkBorder pb-4">
                  <h2 className="text-lg font-bold text-white">Step 1: Project Information</h2>
                  <p className="text-xs text-slate-400">Define your project parameters to generate full technical architecture sheets instantly</p>
                </div>

                <div className="space-y-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-400">Project Title</label>
                    <input
                      type="text"
                      value={wizardData.title}
                      onChange={(e) => setWizardData(p => ({ ...p, title: e.target.value }))}
                      placeholder="e.g., SecurlyAI or DevFlow Platform"
                      className="glass-input w-full"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-400">Description & Goals</label>
                    <textarea
                      value={wizardData.description}
                      onChange={(e) => setWizardData(p => ({ ...p, description: e.target.value }))}
                      placeholder="Describe what your product resolves, how users interact, and the core functional constraints."
                      rows={5}
                      className="glass-input w-full resize-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-400">Target Team Size</label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {[
                        { size: 1, label: 'Solo Developer', desc: '1 Dev (MVP / POC)' },
                        { size: 2, label: 'Small Team', desc: '2 Devs (Standard SaaS)' },
                        { size: 4, label: 'Medium Team', desc: '3-4 Devs (Cloud Native)' },
                        { size: 6, label: 'Large Team', desc: '5+ Devs (Enterprise)' }
                      ].map((opt) => {
                        const isSelected = wizardData.teamSize === opt.size || (opt.size === 6 && wizardData.teamSize >= 5) || (opt.size === 4 && (wizardData.teamSize === 3 || wizardData.teamSize === 4));
                        return (
                          <div
                            key={opt.size}
                            onClick={() => setWizardData(p => ({ ...p, teamSize: opt.size }))}
                            className={`p-4 rounded-2xl border cursor-pointer transition-all duration-300 flex flex-col justify-between min-h-[100px] text-left group ${
                              isSelected
                                ? 'border-aiCyan bg-aiCyan/[0.04] shadow-glow-cyan'
                                : 'border-white/[0.05] bg-white/[0.01] hover:border-white/[0.12] hover:bg-white/[0.03]'
                            }`}
                          >
                            <span className={`text-xs font-bold transition-colors ${isSelected ? 'text-aiCyan' : 'text-slate-200 group-hover:text-white'}`}>
                              {opt.label}
                            </span>
                            <span className="text-[10px] text-slate-500 font-light mt-2 leading-relaxed">
                              {opt.desc}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-400">Target Project Level (Complexity)</label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {[
                        { level: 'Easy', label: 'Easy Tier', desc: 'Simple single-server structure, MVC logic, 2 basic DB tables.' },
                        { level: 'Intermediate', label: 'Intermediate Tier', desc: 'Standard relational setup, authorization flow, 3 DB tables.' },
                        { level: 'Hard', label: 'Hard Tier', desc: 'Monorepos/Clean architecture, caching (Redis), state caches, 4-5 tables.' },
                        { level: 'Expert', label: 'Expert Tier', desc: 'Distributed microservices, event streams (Kafka), enterprise auth, 5-6 tables.' }
                      ].map((opt) => {
                        const isSelected = wizardData.difficulty === opt.level;
                        return (
                          <div
                            key={opt.level}
                            onClick={() => setWizardData(p => ({ ...p, difficulty: opt.level as any }))}
                            className={`p-4 rounded-2xl border cursor-pointer transition-all duration-300 flex flex-col justify-between min-h-[120px] text-left group ${
                              isSelected
                                ? 'border-aiBlue bg-aiBlue/[0.04] shadow-[0_0_15px_rgba(59,130,246,0.15)]'
                                : 'border-white/[0.05] bg-white/[0.01] hover:border-white/[0.12] hover:bg-white/[0.03]'
                            }`}
                          >
                            <span className={`text-xs font-bold transition-colors ${isSelected ? 'text-aiBlue' : 'text-slate-200 group-hover:text-white'}`}>
                              {opt.label}
                            </span>
                            <span className="text-[10px] text-slate-500 font-light mt-2 leading-relaxed">
                              {opt.desc}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Requirement Analysis Outputs */}
            {wizardStep === 2 && activeProject && (
              <div className="space-y-6">
                <div className="border-b border-darkBorder pb-4">
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Terminal className="w-5 h-5 text-aiCyan" />
                    <span>AI Requirements Analysis Report</span>
                  </h2>
                </div>

                <div className="space-y-4">
                  {/* Analysis Summary */}
                  <div className="p-5 bg-white/[0.01] border border-white/[0.04] rounded-2xl">
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Interactive AI Summary</h4>
                    <p className="text-xs text-slate-300 leading-relaxed font-light typewriter-cursor">
                      {activeProject.analysis.summary}
                    </p>
                  </div>

                  {/* Confidence Index Gauge */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-5 bg-white/[0.01] border border-white/[0.04] rounded-2xl flex flex-col justify-center">
                      <span className="text-xs text-slate-500 block uppercase">Requirements Alignment Confidence</span>
                      <div className="flex items-center gap-4 mt-3">
                        <div className="flex-1 h-2 bg-slate-900 rounded-full overflow-hidden border border-white/5">
                          <div className="h-full bg-gradient-to-r from-aiCyan to-aiBlue rounded-full" style={{ width: `${activeProject.analysis.confidence}%` }}></div>
                        </div>
                        <span className="text-base font-bold text-white">{activeProject.analysis.confidence}%</span>
                      </div>
                    </div>

                    <div className="p-5 bg-white/[0.01] border border-white/[0.04] rounded-2xl">
                      <span className="text-xs text-slate-500 block uppercase mb-3">Detected Functional Domains</span>
                      <div className="flex flex-wrap gap-2">
                        {activeProject.analysis.detectedDomains.map((dom, i) => (
                          <span key={i} className="text-[10px] px-2.5 py-1 bg-white/[0.04] border border-white/[0.06] rounded-md font-medium text-slate-300">
                            {dom}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Suggestions Alerts */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-slate-400 uppercase px-1">Architectural Safeguards & Suggestions</h4>
                    <div className="space-y-2">
                      {activeProject.analysis.suggestions.map((sug, i) => (
                        <div key={i} className="p-3 bg-aiCyan/[0.02] border border-aiCyan/10 rounded-xl flex items-start gap-2.5 text-xs text-slate-300">
                          <Sparkles className="w-4 h-4 text-aiCyan shrink-0 mt-0.5" />
                          <span>{sug}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Technology Recommendation */}
            {wizardStep === 3 && activeProject && (
              <div className="space-y-6">
                <div className="border-b border-darkBorder pb-4">
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Cpu className="w-5 h-5 text-aiCyan" />
                    <span>Technology Stack Recommendations</span>
                  </h2>
                </div>

                <div className="space-y-5">
                  {/* Recommended Stack cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeProject.recommendation.recommendedStack.map((item, idx) => (
                      <div key={idx} className="p-4 bg-white/[0.01] border border-white/[0.04] rounded-2xl space-y-2 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-white/[0.01] to-transparent pointer-events-none"></div>
                        <span className="text-[10px] font-semibold text-aiCyan uppercase block tracking-widest">{item.category}</span>
                        <h4 className="font-bold text-sm text-white">{item.name}</h4>
                        <p className="text-slate-400 text-xs leading-normal font-light">{item.reason}</p>
                      </div>
                    ))}
                  </div>

                  {/* Selection justification */}
                  <div className="p-5 bg-white/[0.02] border border-white/[0.06] rounded-2xl">
                    <h4 className="text-xs font-semibold text-slate-300 mb-2 uppercase tracking-wider">AI Stack Selection Criteria</h4>
                    <p className="text-xs text-slate-400 leading-relaxed font-light">{activeProject.recommendation.whySelected}</p>
                  </div>

                  {/* Comparison Section */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-widest px-1">Alternate Technology Evaluation</h4>
                    <div className="space-y-3">
                      {activeProject.recommendation.alternatives.map((alt, i) => (
                        <div key={i} className="p-4 bg-white/[0.01] border border-white/[0.03] rounded-2xl space-y-3">
                          <div className="flex justify-between items-center border-b border-darkBorder/50 pb-2">
                            <span className="text-xs font-bold text-slate-200">{alt.name} ({alt.category})</span>
                            <span className="text-[9px] px-2 py-0.5 bg-white/[0.04] text-slate-400 border border-white/[0.06] rounded font-semibold uppercase">Popularity: {alt.popularity}%</span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                            <div className="space-y-1 text-slate-300">
                              <span className="text-[10px] text-emerald-400 font-semibold block uppercase">Pros</span>
                              <ul className="list-disc pl-4 space-y-0.5">
                                {alt.pros.map((p, idx) => <li key={idx}>{p}</li>)}
                              </ul>
                            </div>
                            <div className="space-y-1 text-slate-300">
                              <span className="text-[10px] text-rose-400 font-semibold block uppercase">Cons</span>
                              <ul className="list-disc pl-4 space-y-0.5">
                                {alt.cons.map((c, idx) => <li key={idx}>{c}</li>)}
                              </ul>
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-darkBorder/30 text-center">
                            <div>
                              <span className="text-[9px] text-slate-500 block uppercase">Learning Curve</span>
                              <span className="text-[10px] font-semibold text-slate-300 mt-0.5 block">{alt.learningCurve}</span>
                            </div>
                            <div>
                              <span className="text-[9px] text-slate-500 block uppercase">Scalability</span>
                              <span className="text-[10px] font-semibold text-slate-300 mt-0.5 block">{alt.scalability}</span>
                            </div>
                            <div>
                              <span className="text-[9px] text-slate-500 block uppercase">Community</span>
                              <span className="text-[10px] font-semibold text-slate-300 mt-0.5 block">{alt.community}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 5: Architecture Details */}
            {wizardStep === 4 && activeProject && (
              <div className="space-y-6">
                <div className="border-b border-darkBorder pb-4">
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Layers className="w-5 h-5 text-aiCyan" />
                    <span>System Architecture Blueprint</span>
                  </h2>
                </div>

                <div className="space-y-5">
                  {/* Folder Structure Visualizer */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center px-1">
                      <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                        <FolderTree className="w-4 h-4 text-aiCyan" />
                        <span>Recommended Repository Layout</span>
                      </label>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(activeProject.architecture.folderStructure);
                          alert('Folder layout copied to clipboard!');
                        }}
                        className="text-[10px] text-aiCyan hover:underline font-semibold bg-aiCyan/5 border border-aiCyan/25 px-2.5 py-1 rounded"
                      >
                        Copy Tree
                      </button>
                    </div>
                    <pre className="p-4 bg-slate-950/70 border border-white/[0.04] rounded-2xl font-mono text-xs text-slate-300 overflow-x-auto leading-relaxed shadow-inner">
                      {activeProject.architecture.folderStructure}
                    </pre>
                  </div>

                  {/* Database schema tables listing */}
                  <div className="space-y-3">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest px-1 flex items-center gap-1.5">
                      <Database className="w-4 h-4 text-aiCyan" />
                      <span>Proposed Relational Database Schema</span>
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {activeProject.architecture.databaseDesign.map((table, idx) => (
                        <div key={idx} className="p-4 bg-white/[0.01] border border-white/[0.04] rounded-2xl space-y-2">
                          <h4 className="font-bold text-xs text-white border-b border-darkBorder pb-1.5 flex items-center justify-between">
                            <span>Table: {table.name}</span>
                            <span className="text-[9px] text-slate-500 font-mono">SQL entity</span>
                          </h4>
                          <div className="space-y-1 pt-1.5">
                            {table.columns.map((col, cIdx) => (
                              <div key={cIdx} className="flex justify-between items-center text-[11px]">
                                <span className="font-mono text-slate-300 font-medium">
                                  {col.name}
                                </span>
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-slate-500 text-[10px]">{col.type}</span>
                                  {col.key && (
                                    <span className={`px-1 rounded text-[8px] font-bold ${col.key === 'PK' ? 'bg-aiCyan/10 text-aiCyan border border-aiCyan/20' : 'bg-slate-800 text-slate-400 border border-white/5'
                                      }`}>
                                      {col.key}
                                    </span>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* API Endpoints */}
                  <div className="space-y-3">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest px-1">REST API Contract Endpoints</label>
                    <div className="space-y-2">
                      {activeProject.architecture.apiStructure.map((api, i) => (
                        <div key={i} className="p-3 bg-white/[0.01] border border-white/[0.03] rounded-xl flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded ${api.method === 'GET' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                api.method === 'POST' ? 'bg-aiBlue/10 text-aiBlue border border-aiBlue/20' :
                                  api.method === 'PUT' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                                    'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                              }`}>
                              {api.method}
                            </span>
                            <span className="font-mono text-xs text-slate-200">{api.path}</span>
                          </div>
                          <span className="text-[10px] text-slate-400 text-right leading-normal">{api.desc}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 6: Planning, roadmaps, cost */}
            {wizardStep === 5 && activeProject && (
              <div className="space-y-6">
                <div className="border-b border-darkBorder pb-4">
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <CalendarRange className="w-5 h-5 text-aiCyan" />
                    <span>Project Roadmapping & Planning</span>
                  </h2>
                </div>

                <div className="space-y-5">
                  {/* Milestones list */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-widest px-1">Sprints Milestones</h4>
                    <div className="space-y-2">
                      {activeProject.planning.milestones.map((m) => (
                        <div key={m.id} className="p-3 bg-white/[0.01] border border-white/[0.03] rounded-xl flex justify-between items-center">
                          <div className="flex items-center gap-3">
                            <div className={`w-4 h-4 rounded-full flex items-center justify-center border ${m.status === 'completed' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                                m.status === 'in_progress' ? 'bg-aiCyan/10 border-aiCyan/20 text-aiCyan' :
                                  'border-slate-800 text-slate-600'
                              }`}>
                              <CheckCircle2 className="w-3 h-3" />
                            </div>
                            <span className="text-xs text-slate-200">{m.name}</span>
                          </div>
                          <span className="text-[10px] text-slate-500 font-mono">{m.duration}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Learning path checklist */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-widest px-1 flex items-center gap-1">
                      <BookOpen className="w-4 h-4 text-aiCyan" />
                      <span>Skill & Learning Path Blueprint</span>
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {activeProject.planning.learningPath.map((path, i) => (
                        <div key={i} className="p-3.5 bg-white/[0.01] border border-white/[0.03] rounded-xl space-y-1.5">
                          <div className="flex justify-between items-start gap-4">
                            <h5 className="font-semibold text-xs text-slate-200 leading-normal">{path.topic}</h5>
                            <span className="text-[9px] px-1.5 py-0.5 bg-white/[0.04] text-slate-400 border border-white/[0.06] rounded font-mono shrink-0">{path.hours} hours</span>
                          </div>
                          <p className="text-[10px] text-slate-500 leading-normal">{path.resource}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Costing estimate table */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-widest px-1 flex items-center gap-1">
                      <DollarSign className="w-4 h-4 text-aiCyan" />
                      <span>Estimated Platform Monthly Running Budget</span>
                    </h4>
                    <div className="overflow-hidden border border-darkBorder rounded-2xl bg-white/[0.01]">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-darkBorder bg-white/[0.02]">
                            <th className="p-3.5 font-bold text-slate-400 uppercase tracking-wider text-[10px]">Resource Category</th>
                            <th className="p-3.5 font-bold text-slate-400 uppercase tracking-wider text-[10px]">Monthly Charge</th>
                            <th className="p-3.5 font-bold text-slate-400 uppercase tracking-wider text-[10px]">Details</th>
                          </tr>
                        </thead>
                        <tbody>
                          {activeProject.planning.costEstimate.map((cost, i) => (
                            <tr key={i} className="border-b border-darkBorder last:border-0 hover:bg-white/[0.01] transition-colors">
                              <td className="p-3.5 font-semibold text-slate-200">{cost.category}</td>
                              <td className="p-3.5 font-mono font-bold text-aiCyan">{cost.cost}</td>
                              <td className="p-3.5 text-slate-400 leading-normal font-light">{cost.details}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Risk & Mitigation analysis */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-widest px-1 flex items-center gap-1">
                      <ShieldAlert className="w-4 h-4 text-aiCyan" />
                      <span>Risk & Mitigation Analysis</span>
                    </h4>
                    <div className="space-y-2">
                      {activeProject.planning.riskAnalysis.map((risk, i) => (
                        <div key={i} className="p-3 bg-white/[0.01] border border-white/[0.03] rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                          <div className="space-y-0.5">
                            <span className="font-semibold text-slate-200">{risk.risk}</span>
                            <p className="text-[10px] text-slate-500">Mitigation: {risk.mitigation}</p>
                          </div>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold text-center shrink-0 uppercase border ${risk.impact === 'High' ? 'bg-danger/10 text-danger border-danger/20' :
                              risk.impact === 'Medium' ? 'bg-warning/10 text-warning border-warning/20' :
                                'bg-slate-800 text-slate-400 border-white/5'
                            }`}>
                            {risk.impact} Impact
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 7: IQ Evaluation */}
            {wizardStep === 6 && activeProject && (
              <div className="space-y-6">
                <div className="border-b border-darkBorder pb-4">
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Award className="w-5 h-5 text-aiCyan" />
                    <span>IQ Assessment & Career Placement Score</span>
                  </h2>
                </div>

                <div className="space-y-5">
                  {/* Dials Scoring grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-5 bg-white/[0.01] border border-white/[0.04] rounded-2xl text-center space-y-2">
                      <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Workspace Score</span>
                      <div className="w-20 h-20 rounded-full border-4 border-aiCyan/20 flex items-center justify-center mx-auto text-xl font-bold text-white relative">
                        <div className="absolute inset-0 rounded-full border-4 border-aiCyan border-t-transparent animate-spin-slow"></div>
                        <span>{activeProject.evaluation.scores.overall}%</span>
                      </div>
                      <p className="text-[10px] text-slate-400 leading-normal">Complexity alignment rate</p>
                    </div>

                    <div className="p-5 bg-white/[0.01] border border-white/[0.04] rounded-2xl text-center space-y-2">
                      <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Resume Impact Index</span>
                      <div className="w-20 h-20 rounded-full border-4 border-aiBlue/20 flex items-center justify-center mx-auto text-xl font-bold text-white relative">
                        <span>{activeProject.evaluation.scores.resume}%</span>
                      </div>
                      <p className="text-[10px] text-slate-400 leading-normal">Keywords matching CV rate</p>
                    </div>

                    <div className="p-5 bg-white/[0.01] border border-white/[0.04] rounded-2xl text-center space-y-2">
                      <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">Placement Alignment</span>
                      <div className="w-20 h-20 rounded-full border-4 border-emerald-500/20 flex items-center justify-center mx-auto text-xl font-bold text-white relative">
                        <span>{activeProject.evaluation.scores.placement}%</span>
                      </div>
                      <p className="text-[10px] text-slate-400 leading-normal">Recruiter criteria scoring</p>
                    </div>
                  </div>

                  {/* Horizontal Score bars */}
                  <div className="p-6 bg-white/[0.01] border border-white/[0.04] rounded-2xl space-y-4">
                    <h4 className="text-xs font-bold text-slate-200 border-b border-darkBorder pb-2">Technical Complexity Matrix</h4>

                    <div className="space-y-3 text-xs">
                      <div>
                        <div className="flex justify-between mb-1 text-slate-400">
                          <span>Architectural Innovation</span>
                          <span className="font-semibold text-slate-200">{activeProject.evaluation.scores.innovation}%</span>
                        </div>
                        <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden border border-white/5">
                          <div className="h-full bg-aiCyan rounded-full" style={{ width: `${activeProject.evaluation.scores.innovation}%` }}></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between mb-1 text-slate-400">
                          <span>Scalability Projection</span>
                          <span className="font-semibold text-slate-200">{activeProject.evaluation.scores.scalability}%</span>
                        </div>
                        <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden border border-white/5">
                          <div className="h-full bg-aiBlue rounded-full" style={{ width: `${activeProject.evaluation.scores.scalability}%` }}></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between mb-1 text-slate-400">
                          <span>Maintainability Rating</span>
                          <span className="font-semibold text-slate-200">{activeProject.evaluation.scores.maintainability}%</span>
                        </div>
                        <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden border border-white/5">
                          <div className="h-full bg-purple-400 rounded-full" style={{ width: `${activeProject.evaluation.scores.maintainability}%` }}></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Score Suggestions warnings */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-widest px-1">How to boost IQ Placement Ratings</h4>
                    <div className="space-y-2">
                      {activeProject.evaluation.suggestions.map((sug, i) => (
                        <div key={i} className="p-3.5 bg-aiBlue/[0.02] border border-aiBlue/10 rounded-xl flex items-start gap-2.5 text-xs text-slate-300">
                          <Award className="w-4.5 h-4.5 text-aiBlue shrink-0 mt-0.5" />
                          <span>{sug}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Stepper Footer actions */}
            <div className="border-t border-darkBorder pt-6 mt-6 flex justify-between">
              <button
                onClick={handleBackStep}
                className="flex items-center gap-1.5 px-4 py-2.5 bg-white/[0.02] border border-white/[0.06] hover:bg-white/[0.06] text-slate-400 hover:text-white rounded-xl text-xs font-semibold transition-all"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{wizardStep === 1 ? 'Back to Dashboard' : 'Back'}</span>
              </button>

              <button
                onClick={handleNextStep}
                className="flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-aiCyan to-aiBlue hover:from-cyan-400 hover:to-blue-500 text-white rounded-xl text-xs font-bold transition-all hover:-translate-y-0.5 active:translate-y-0 shadow-glow-cyan"
              >
                <span>{wizardStep === 1 ? 'Generate AI Architecture' : wizardStep === 6 ? 'Return to Workspace' : 'Next'}</span>
                {wizardStep < 6 && <ArrowRight className="w-4 h-4" />}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Internal small svg helpers
const ChevronRightSmall = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-700 shrink-0">
    <path d="m9 18 6-6-6-6" />
  </svg>
);
