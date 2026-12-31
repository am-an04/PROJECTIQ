import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Search, Plus, Filter, Trash2, ShieldCheck } from 'lucide-react';
import { useProjects } from '../context/ProjectContext';

export const Projects: React.FC = () => {
  const navigate = useNavigate();
  const { drafts, editProject, projects, activeProject, setActiveProject, resetWizard, deleteProject } = useProjects();
  const [busy,setBusy] = useState(false);
  const runAnalysis = async (id:string) => {
    setBusy(true);
    try {
      await editProject(id);
      navigate('/dashboard/create');
    } catch {
      window.alert('Could not load the saved requirements.');
    } finally { setBusy(false); }
  };
  const [searchTerm, setSearchTerm] = useState('');
  const [domainFilter, setDomainFilter] = useState('All');

  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = domainFilter === 'All' || p.domain === domainFilter;
    return matchesSearch && matchesFilter;
  });

  const handleCreate = () => {
    resetWizard();
    navigate('/dashboard/create');
  };

  const domains = ['All', ...Array.from(new Set(projects.map(p => p.domain)))];

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-emerald-500/20 pb-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-emerald-400" />
            <span>Workspace Repository</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">Manage, filter, and load your saved projects</p>
        </div>
        <button 
          onClick={handleCreate}
          className="btn-green-primary flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black shadow-[0_0_20px_rgba(16,185,129,0.4)]"
        >
          <Plus className="w-4 h-4 text-black font-bold" />
          <span>New Workspace</span>
        </button>
      </div>

        {drafts.map(d => <div key={d._id} className="flex justify-between rounded-xl bg-slate-900 p-4">
        <span>{d.title} · Awaiting analysis</span>
        <button disabled={busy} onClick={() => runAnalysis(d._id)}>Review requirements</button>
      </div>)}
      {activeProject && <div className="text-sm text-slate-300">
        {activeProject.snapshot.mlPredictions.isFallback && 'ML predictions were unavailable. '}
        <button className="text-emerald-300" disabled={busy} onClick={() => runAnalysis(activeProject.id)}>
          Edit requirements for {activeProject.title}
        </button>
      </div>}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400" />
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search active workspaces..."
            className="w-full pl-9 pr-4 py-2 bg-black/40 border border-emerald-500/20 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400/40 transition-all"
          />
        </div>

        {/* Filter dropdown */}
        <div className="flex gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-emerald-400" />
            <select 
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value)}
              className="w-full sm:w-44 pl-9 pr-4 py-2 bg-black/40 border border-emerald-500/20 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400/40 transition-all appearance-none cursor-pointer"
            >
              {domains.map(d => (
                <option key={d} className="bg-[#040805] text-slate-200">{d}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map((p) => {
          const isActive = activeProject?.id === p.id;
          return (
            <div 
              key={p.id}
              onClick={() => {
                setActiveProject(p);
                navigate('/dashboard/workspace/blueprint');
              }}
              className={`glass-panel p-6 rounded-3xl border transition-all cursor-pointer relative group flex flex-col justify-between min-h-[220px] ${
                isActive 
                  ? 'border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.3)] bg-emerald-950/20' 
                  : 'border-emerald-500/15 hover:border-emerald-400/40 hover:bg-emerald-500/5'
              }`}
            >
              <div className="absolute top-4 right-4 flex items-center gap-2">
                {isActive && (
                  <div className="px-2.5 py-0.5 border border-emerald-500/40 bg-emerald-950/60 rounded text-[9px] font-black text-emerald-400 uppercase tracking-wider flex items-center gap-1 shadow-sm">
                    <ShieldCheck className="w-3 h-3 text-emerald-400" />
                    <span>Active Workspace</span>
                  </div>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm(`Are you sure you want to delete workspace "${p.title}"?`)) {
                      deleteProject(p.id);
                    }
                  }}
                  className="p-1.5 rounded-lg border border-emerald-500/10 hover:border-red-500/40 hover:bg-red-950/30 text-slate-500 hover:text-red-400 transition-all opacity-0 group-hover:opacity-100"
                  title="Delete Workspace"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-3">
                <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest block">{p.domain}</span>
                <h3 className="font-bold text-base text-white group-hover:text-emerald-400 transition-colors">{p.title}</h3>
                <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed font-light">{p.description}</p>
              </div>

              <div className="flex items-center justify-between border-t border-emerald-500/20 pt-4 mt-6">
                <div className="flex gap-2 items-center text-[10px] text-slate-400 font-mono">
                  <span>{p.createdAt}</span>
                  <span>&bull;</span>
                  <span>{p.difficulty}</span>
                </div>
                <div className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider group-hover:translate-x-1 transition-transform flex items-center gap-0.5">
                  <span>Workspace</span>
                  <span className="text-xs">&rarr;</span>
                </div>
              </div>
            </div>
          );
        })}

        {filteredProjects.length === 0 && (
          <div className="col-span-full py-20 text-center text-slate-400 glass-panel border border-emerald-500/20 rounded-3xl">
            No projects match the filters. Try typing a different search query.
          </div>
        )}
      </div>
    </div>
  );
};

