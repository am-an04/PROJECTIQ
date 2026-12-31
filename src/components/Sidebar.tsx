import { signOut } from '../api';
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Map,
  Columns3,
  LayoutDashboard,
  Briefcase,
  Cpu,
  Compass,
  Layers,
  CalendarRange,
  CheckSquare,
  Activity,
  FileText,
  Settings as SettingsIcon,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { useProjects } from '../context/ProjectContext';

export const Sidebar: React.FC = () => {
  const { activeProject } = useProjects();
  const navigate = useNavigate();

  const coreNav = [
    { name: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { name: 'Projects', to: '/dashboard/projects', icon: Briefcase },
    { name: 'AI Studio', to: '/dashboard/ai-studio', icon: Cpu },
  ];

  const workspaceNav = [
    { name: 'Blueprint', to: '/dashboard/workspace/blueprint', icon: Map },
    { name: 'Insights', to: '/dashboard/workspace/insights', icon: Activity },
    { name: 'Recommendations', to: '/dashboard/workspace/recommendations', icon: Compass },
    {
      name: activeProject?.snapshot.workflow?.software === false ? 'Process design' : 'Architecture',
      to: '/dashboard/workspace/architecture',
      icon: Layers,
    },
    { name: 'Planning', to: '/dashboard/workspace/planning', icon: CalendarRange },
    { name: 'Execution', to: '/dashboard/workspace/execution', icon: Columns3 },
    { name: 'Evaluation', to: '/dashboard/workspace/evaluation', icon: CheckSquare },
    { name: 'Career', to: '/dashboard/workspace/career', icon: Briefcase },
    { name: 'Outcomes', to: '/dashboard/workspace/outcomes', icon: CheckSquare },
    { name: 'Analytics', to: '/dashboard/workspace/analytics', icon: Activity },
    { name: 'Reports', to: '/dashboard/workspace/reports', icon: FileText },
  ];

  const handleLogout = () => {
    void signOut();
  };

  return (
    <aside className="w-64 border-r border-emerald-500/20 bg-[#040805]/95 backdrop-blur-xl h-screen flex flex-col fixed top-0 left-0 z-20 shadow-[10px_0_30px_rgba(0,0,0,0.8)]">
      {/* Brand Section with Green Badge */}
      <div
        className="h-16 flex items-center px-6 border-b border-emerald-500/20 cursor-pointer bg-gradient-to-r from-emerald-950/40 via-transparent to-emerald-950/20"
        onClick={() => navigate('/dashboard')}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 via-emerald-500 to-green-400 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.4)] border border-emerald-400/40">
            <ShieldCheck className="w-5 h-5 text-black font-extrabold" />
          </div>
          <div>
            <span className="font-black text-lg tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-white via-emerald-100 to-emerald-400">
              ProjectIQ
            </span>
            <span className="text-[10px] block text-emerald-400 font-extrabold tracking-widest uppercase -mt-0.5">
              Intelligence Platform
            </span>
          </div>
        </div>
      </div>

      {/* Active Project Indicator */}
      {activeProject ? (
        <div className="mx-4 my-4 p-3 rounded-xl border border-emerald-500/30 bg-gradient-to-r from-emerald-950/40 to-transparent flex items-center gap-3 relative overflow-hidden group shadow-lg">
          <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/15 rounded-full blur-xl -mr-6 -mt-6"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_10px_#10b981]"></div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] text-emerald-400 font-extrabold block uppercase tracking-wider">
              Active Workspace
            </span>
            <h4 className="text-xs font-bold text-slate-100 truncate">{activeProject.title}</h4>
          </div>
        </div>
      ) : (
        <div className="mx-4 my-4 p-3 rounded-xl border border-emerald-500/15 bg-black/40 text-slate-400 text-xs text-center font-medium">
          No project selected
        </div>
      )}

      {/* Navigation Body */}
      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-6">
        {/* Core Sections */}
        <div>
          <span className="px-3 text-[10px] font-extrabold text-emerald-400/90 uppercase tracking-widest">
            Core Platform
          </span>
          <nav className="mt-2 space-y-1">
            {coreNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/dashboard'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all group ${
                    isActive
                      ? 'bg-gradient-to-r from-emerald-600/30 to-emerald-900/20 text-white border border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                      : 'text-slate-400 hover:bg-emerald-500/10 hover:text-emerald-300'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon
                      className={`w-4.5 h-4.5 transition-colors ${isActive ? 'text-emerald-400' : 'text-slate-400 group-hover:text-emerald-300'}`}
                    />
                    <span>{item.name}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Workspace Operations */}
        <div>
          <div className="flex items-center justify-between px-3">
            <span className="text-[10px] font-extrabold text-emerald-400/90 uppercase tracking-widest">
              AI Intelligence
            </span>
          </div>
          <nav className="mt-2 space-y-1">
            {workspaceNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all group ${
                    !activeProject
                      ? 'opacity-40 cursor-not-allowed pointer-events-none'
                      : isActive
                        ? 'bg-gradient-to-r from-emerald-600/30 to-emerald-900/20 text-white border border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                        : 'text-slate-400 hover:bg-emerald-500/10 hover:text-emerald-300'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon
                      className={`w-4.5 h-4.5 transition-colors ${isActive ? 'text-emerald-400' : 'text-slate-400 group-hover:text-emerald-300'}`}
                    />
                    <span>{item.name}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>

      {/* Footer Section */}
      <div className="p-4 border-t border-emerald-500/20 bg-[#040805]/90 space-y-1">
        <NavLink
          to="/dashboard/settings"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
              isActive
                ? 'bg-emerald-500/20 text-white border border-emerald-500/40'
                : 'text-slate-400 hover:bg-white/[0.02] hover:text-slate-200'
            }`
          }
        >
          <SettingsIcon className="w-4 h-4 text-slate-400" />
          <span>Settings</span>
        </NavLink>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-bold text-red-400 hover:bg-red-950/30 transition-all text-left"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};
