import React from 'react';
import { Layers, Database, Code, FolderTree, ShieldCheck } from 'lucide-react';
import { useProjects } from '../context/ProjectContext';

export const WorkspaceArchitecture: React.FC = () => {
  const { activeProject } = useProjects();

  if (!activeProject) {
    return (
      <div className="glass-panel p-8 rounded-3xl border border-emerald-500/20 text-center text-slate-400">
        No active project workspace selected. Please create or choose a project first.
      </div>
    );
  }

  const { architecture } = activeProject;

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="border-b border-emerald-500/20 pb-4 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-emerald-400" />
            <span>Software Architecture Blueprint</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">Database schemas, REST API endpoints, folder hierarchy, and infrastructure layout</p>
        </div>
        <div className="px-3 py-1 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-xs font-bold text-emerald-400 flex items-center gap-1.5 shadow-[0_0_15px_rgba(16,185,129,0.3)]">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Enterprise Modular Architecture</span>
        </div>
      </div>

      {/* Grid: Database Schema & Folder Tree */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Folder Hierarchy Structure */}
        <div className="glass-panel p-6 rounded-3xl border border-emerald-500/20 space-y-4">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2 border-b border-emerald-500/20 pb-2">
            <FolderTree className="w-4 h-4 text-emerald-400" />
            <span>Repository Folder Hierarchy</span>
          </h3>
          <pre className="text-xs font-mono text-emerald-400 bg-[#040805] p-4 rounded-xl border border-emerald-500/20 overflow-x-auto leading-relaxed">
            {architecture.folderStructure}
          </pre>
        </div>

        {/* Database Tables Schema */}
        <div className="glass-panel p-6 rounded-3xl border border-emerald-500/20 space-y-4">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2 border-b border-emerald-500/20 pb-2">
            <Database className="w-4 h-4 text-emerald-400" />
            <span>Database Tables & Relationships</span>
          </h3>

          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
            {architecture.databaseDesign.map((table, idx) => (
              <div key={idx} className="p-3 bg-[#040805] border border-emerald-500/15 rounded-xl text-xs space-y-2">
                <div className="font-bold text-emerald-400 flex items-center justify-between border-b border-emerald-500/10 pb-1">
                  <span>Table: {table.name}</span>
                  <span className="text-[10px] text-slate-500 font-mono">Collection</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-[11px]">
                  {table.columns.map((col, cIdx) => (
                    <div key={cIdx} className="bg-black/40 p-1.5 rounded border border-emerald-500/10">
                      <span className="font-semibold text-slate-200 block">{col.name}</span>
                      <span className="text-[9px] text-slate-500">{col.type} {col.key ? `(${col.key})` : ''}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* REST API Specifications */}
      <div className="glass-panel p-6 rounded-3xl border border-emerald-500/20 space-y-4">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2 border-b border-emerald-500/20 pb-2">
          <Code className="w-4 h-4 text-emerald-400" />
          <span>RESTful API Specifications & Endpoints</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {architecture.apiStructure.map((api, idx) => (
            <div key={idx} className="p-3.5 bg-[#040805] border border-emerald-500/15 rounded-xl flex items-center justify-between gap-3 text-xs">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                    api.method === 'GET' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                    api.method === 'POST' ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-400/40' :
                    'bg-green-500/20 text-green-300 border border-green-500/30'
                  }`}>
                    {api.method}
                  </span>
                  <span className="font-mono font-bold text-slate-200 truncate">{api.path}</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1 truncate">{api.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

