import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ShieldCheck, 
  ArrowRight, 
  Database, 
  Send,
  MessageSquare,
  ChevronRight,
  FileCode,
  Award
} from 'lucide-react';
import { useProjects } from '../context/ProjectContext';

export const DashboardOverview: React.FC = () => {
  const navigate = useNavigate();
  const { projects, activeProject, setActiveProject, chatMessages, sendChatMessage, resetWizard } = useProjects();
  const [chatInput, setChatInput] = useState('');

  const process=activeProject?.snapshot.workflow?.software===false;
  const stats = [
    { name: 'Active Workspaces', value: projects.length, icon: FileCode, color: 'text-emerald-400' },
    { name: activeProject?.snapshot.evaluation.review?'Design coverage':process?'Brief readiness':'AI Platform Score', value: activeProject ? `${activeProject.evaluation.scores.overall}%` : 'N/A', icon: ShieldCheck, color: 'text-emerald-400' },
    { name: process?'Project budget':'Estimated cloud cost / month', value: activeProject ? activeProject.planning.costEstimate[0].cost.replace(' / Month', '') : 'N/A', icon: Database, color: 'text-green-400' },
    { name: 'Requirements completeness', value: activeProject ? `${activeProject.analysis.confidence}%` : 'N/A', icon: ShieldCheck, color: 'text-emerald-400' },
  ];

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sendChatMessage(chatInput);
    setChatInput('');
  };

  const handleCreateClick = () => {
    resetWizard();
    navigate('/dashboard/create');
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel p-6 rounded-3xl border border-emerald-500/30 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6 bg-gradient-to-r from-emerald-950/40 via-[#09120c] to-transparent"
      >
        <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
        
        <div className="space-y-2 relative z-10">
          <h2 className="text-xl md:text-2xl font-black text-white flex items-center gap-2">
            <span>ProjectIQ Control Center</span>
            <ShieldCheck className="w-5 h-5 text-emerald-400 animate-pulse" />
          </h2>
          <p className="text-xs text-slate-300 max-w-xl font-normal leading-relaxed">
            Review requirements, compare approaches and plan the next milestone. Choose a project below to open its workspace.
          </p>
        </div>

        <button 
          onClick={handleCreateClick}
          className="btn-green-primary flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-extrabold shadow-[0_0_20px_rgba(16,185,129,0.4)] relative z-10"
        >
          <span>Initiate New Idea</span>
          <ArrowRight className="w-4 h-4 text-black font-bold" />
        </button>
      </motion.div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="glass-panel p-5 rounded-2xl border border-emerald-500/20 relative overflow-hidden hover:border-emerald-400/50 transition-all"
          >
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold text-emerald-400/90 uppercase tracking-wider">{s.name}</span>
              <s.icon className={`w-4.5 h-4.5 ${s.color}`} />
            </div>
            <div className="text-2xl font-black text-white mt-3 font-sans tracking-tight">
              {s.value}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Repositories & Summary */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active Project Recommendation Summary */}
          {activeProject && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-panel p-6 rounded-3xl border border-emerald-500/30 relative"
            >
              <div className="flex items-center justify-between border-b border-emerald-500/20 pb-4 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-green-500 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.4)]">
                    <Award className="w-5 h-5 text-black font-bold" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-100">{activeProject.title}</h3>
                    <p className="text-[11px] text-emerald-400 font-semibold">{activeProject.domain} • {activeProject.difficulty} Scale</p>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/dashboard/workspace/recommendations')}
                  className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 hover:underline"
                >
                  <span>{process?'Explore methods':'Explore Stack'}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Recommended Stack Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {activeProject.recommendation.recommendedStack.map((tech, idx) => (
                  <div key={idx} className="p-3 bg-[#040805] border border-emerald-500/20 rounded-xl">
                    <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">{tech.category}</span>
                    <h5 className="text-xs font-bold text-slate-100 mt-1">{tech.name}</h5>
                    <p className="text-[10px] text-slate-400 line-clamp-2 mt-1">{tech.reason}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* All Project Repositories */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                <FileCode className="w-4 h-4 text-emerald-400" />
                <span>Your Project Repositories</span>
              </h3>
              <button
                onClick={() => navigate('/dashboard/projects')}
                className="text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1"
              >
                <span>View All ({projects.length})</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {projects.slice(0, 4).map((p) => {
                const isActive = activeProject?.id === p.id;
                return (
                  <div
                    key={p.id}
                    onClick={() => setActiveProject(p)}
                    className={`glass-panel p-5 rounded-2xl border transition-all cursor-pointer relative ${
                      isActive ? 'border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.3)] bg-emerald-950/20' : 'border-emerald-500/15 hover:border-emerald-400/40'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-400 border border-emerald-500/40">
                        {p.domain}
                      </span>
                      <span className="text-xs font-bold text-emerald-400">{p.evaluation.scores.overall}% Score</span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-100 mb-1">{p.title}</h4>
                    <p className="text-xs text-slate-400 line-clamp-2 mb-4">{p.description}</p>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-3 border-t border-emerald-500/10">
                      <span>{p.difficulty} • {p.teamSize} people</span>
                      <span className="font-semibold text-emerald-400">{p.planning.costEstimate[0].cost}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Side: AI Assistant Chat */}
        <div className="space-y-4">
          <div className="glass-panel p-5 rounded-3xl border border-emerald-500/30 h-[500px] flex flex-col justify-between">
            <div className="flex items-center gap-3 border-b border-emerald-500/20 pb-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-green-500 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.4)]">
                <MessageSquare className="w-4 h-4 text-black font-bold" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-100">ProjectIQ AI Assistant</h4>
                <p className="text-[10px] text-emerald-400 font-semibold">Copilot Active</p>
              </div>
            </div>

            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto space-y-3 my-3 pr-1 text-xs">
              {chatMessages.map((msg, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-2xl max-w-[85%] ${
                    msg.sender === 'user'
                      ? 'bg-gradient-to-r from-emerald-600 to-green-600 text-black font-bold shadow-md'
                      : 'bg-[#040805] border border-emerald-500/20 text-slate-200 mr-auto'
                  }`}
                >
                  {msg.text}
                </div>
              ))}
            </div>

            {/* Chat Input Form */}
            <form onSubmit={handleSendMessage} className="flex gap-2 pt-2 border-t border-emerald-500/20">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask about your project..."
                className="flex-1 bg-[#040805] border border-emerald-500/25 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
              />
              <button
                type="submit"
                className="w-9 h-9 rounded-xl bg-gradient-to-r from-emerald-600 to-green-500 flex items-center justify-center text-black font-bold shadow-[0_0_15px_rgba(16,185,129,0.4)] hover:opacity-90 transition-all"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

