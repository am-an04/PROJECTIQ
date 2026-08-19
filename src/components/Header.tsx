import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, ChevronDown, Award } from 'lucide-react';
import { useProjects } from '../context/ProjectContext';

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const { projects, activeProject, setActiveProject, resetWizard } = useProjects();
  const [searchOpen, setSearchOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  // User Profile from local storage
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : { name: 'Lead Architect', email: 'architect@projectiq.ai' };

  const handleNewProject = () => {
    resetWizard();
    navigate('/dashboard/create');
  };

  return (
    <header className="h-16 border-b border-emerald-500/20 bg-[#040805]/95 backdrop-blur-xl sticky top-0 z-30 flex items-center justify-between px-6 shadow-2xl">
      {/* Left Area: Active Project Selector & Quick Stats */}
      <div className="flex items-center gap-4">
        {/* Workspace Dropdown */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl border border-emerald-500/30 bg-[#09120c] hover:bg-emerald-950/40 transition-all text-xs font-bold text-slate-100 shadow-md"
          >
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_10px_#10b981]"></div>
            <span className="max-w-[150px] truncate">{activeProject ? activeProject.title : 'Select Workspace'}</span>
            <ChevronDown className="w-3.5 h-3.5 text-emerald-400" />
          </button>

          {dropdownOpen && (
            <div className="absolute top-full left-0 mt-2 w-64 rounded-2xl border border-emerald-500/30 bg-[#09120c] shadow-2xl p-2 z-50 space-y-1">
              <div className="px-3 py-2 text-[10px] font-bold text-emerald-400 uppercase tracking-wider border-b border-emerald-500/20">
                Available Workspaces
              </div>
              <div className="max-h-48 overflow-y-auto space-y-1 py-1">
                {projects.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => {
                      setActiveProject(p);
                      setDropdownOpen(false);
                    }}
                    className={`px-3 py-2 rounded-xl text-xs flex items-center justify-between cursor-pointer transition-all ${
                      activeProject?.id === p.id 
                        ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/40 font-bold' 
                        : 'text-slate-300 hover:bg-emerald-500/10 hover:text-white'
                    }`}
                  >
                    <span className="truncate">{p.title}</span>
                    <span className="text-[10px] font-mono text-emerald-400">{p.evaluation.scores.overall}%</span>
                  </div>
                ))}
              </div>
              <div
                onClick={() => {
                  setDropdownOpen(false);
                  handleNewProject();
                }}
                className="w-full mt-1 flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-600 text-black font-bold text-xs hover:bg-emerald-500 cursor-pointer justify-center shadow-[0_0_15px_rgba(16,185,129,0.4)] transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create New Project</span>
              </div>
            </div>
          )}
        </div>

        {/* Project Score Badge */}
        {activeProject && (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-xs font-bold text-emerald-400 shadow-sm">
            <Award className="w-4 h-4 text-emerald-400" />
            <span>Score: {activeProject.evaluation.scores.overall}/100</span>
          </div>
        )}
      </div>

      {/* Right Area: Search, Actions, Profile */}
      <div className="flex items-center gap-3">
        {/* Quick Search */}
        <div className="relative">
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            className="p-2 rounded-xl border border-emerald-500/20 bg-[#09120c] text-slate-400 hover:text-emerald-400 hover:border-emerald-500/40 transition-all"
            title="Search"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>

        {/* Create Button */}
        <button
          onClick={handleNewProject}
          className="btn-green-primary flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold shadow-[0_0_15px_rgba(16,185,129,0.3)]"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">New Project</span>
        </button>

        {/* User Profile */}
        <div className="relative">
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-xl border border-emerald-500/30 bg-[#09120c] hover:border-emerald-400 transition-all"
          >
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-emerald-600 to-emerald-400 flex items-center justify-center font-bold text-black text-xs shadow-md">
              {user.name.charAt(0)}
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-emerald-400" />
          </button>

          {profileOpen && (
            <div className="absolute top-full right-0 mt-2 w-56 rounded-2xl border border-emerald-500/30 bg-[#09120c] shadow-2xl p-3 z-50 space-y-2">
              <div className="border-b border-emerald-500/20 pb-2">
                <p className="text-xs font-bold text-slate-100">{user.name}</p>
                <p className="text-[10px] text-emerald-400 truncate">{user.email}</p>
              </div>
              <button
                onClick={() => {
                  localStorage.removeItem('token');
                  localStorage.removeItem('user');
                  navigate('/login');
                }}
                className="w-full text-left px-3 py-1.5 rounded-xl text-xs font-bold text-red-400 hover:bg-red-950/30 transition-all"
              >
                Logout Account
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

