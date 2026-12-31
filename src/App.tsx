import { ProjectProvider } from './context/ProjectContext';
import React from 'react';
import { Routes, Route, Outlet, Navigate } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
const Landing = React.lazy(() => import('./pages/Landing').then((module) => ({ default: module.Landing })));
const Login = React.lazy(() => import('./pages/Login').then((module) => ({ default: module.Login })));
const Register = React.lazy(() =>
  import('./pages/Register').then((module) => ({ default: module.Register })),
);
const IdeaHome=React.lazy(()=>import('./pages/IdeaHome').then(m=>({default:m.IdeaHome})))
const Blueprint=React.lazy(()=>import('./pages/Blueprint').then(m=>({default:m.Blueprint})))
const DashboardOverview = React.lazy(() =>
  import('./pages/DashboardOverview').then((module) => ({ default: module.DashboardOverview })),
);
const ProjectWizard = React.lazy(() =>
  import('./pages/ProjectWizard').then((module) => ({ default: module.ProjectWizard })),
);
const WorkspaceRecommendations = React.lazy(() =>
  import('./pages/WorkspaceRecommendations').then((module) => ({ default: module.WorkspaceRecommendations })),
);
const WorkspaceArchitecture = React.lazy(() =>
  import('./pages/WorkspaceArchitecture').then((module) => ({ default: module.WorkspaceArchitecture })),
);
const WorkspacePlanning = React.lazy(() =>
  import('./pages/WorkspacePlanning').then((module) => ({ default: module.WorkspacePlanning })),
);
const WorkspaceOutcomes = React.lazy(() =>
  import('./pages/WorkspaceOutcomes').then((module) => ({ default: module.WorkspaceOutcomes })),
);
const WorkspaceExecution = React.lazy(() =>
  import('./pages/WorkspaceExecution').then((module) => ({ default: module.WorkspaceExecution })),
);
const WorkspaceInsights = React.lazy(() =>
  import('./pages/WorkspaceInsights').then((module) => ({ default: module.WorkspaceInsights })),
);
const WorkspaceCareer = React.lazy(() =>
  import('./pages/WorkspaceCareer').then((module) => ({ default: module.WorkspaceCareer })),
);
const WorkspaceEvaluation = React.lazy(() =>
  import('./pages/WorkspaceEvaluation').then((module) => ({ default: module.WorkspaceEvaluation })),
);
const WorkspaceAnalytics = React.lazy(() =>
  import('./pages/WorkspaceAnalytics').then((module) => ({ default: module.WorkspaceAnalytics })),
);
const WorkspaceReports = React.lazy(() =>
  import('./pages/WorkspaceReports').then((module) => ({ default: module.WorkspaceReports })),
);
const Projects = React.lazy(() =>
  import('./pages/Projects').then((module) => ({ default: module.Projects })),
);
const Settings = React.lazy(() =>
  import('./pages/Settings').then((module) => ({ default: module.Settings })),
);
const AIStudio = React.lazy(() =>
  import('./pages/AIStudio').then((module) => ({ default: module.AIStudio })),
);

import { useLocation, Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
class PageBoundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed)
      return (
        <main role="alert" className="p-8 text-white">
          This page could not load.{' '}
          <button className="underline" onClick={() => window.location.reload()}>
            Reload
          </button>{' '}
          or{' '}
          <a className="underline" href="/dashboard">
            open the dashboard
          </a>
          .
        </main>
      );
    return this.props.children;
  }
}
function DashboardLayout() {
  const drawer = React.useRef<HTMLDialogElement>(null);
  const { pathname } = useLocation();
  React.useEffect(() => {
    drawer.current?.close();
    document.getElementById('main-content')?.focus();
  }, [pathname]);
  return (
    <div className="min-h-screen bg-darkBg text-slate-100 flex font-sans">
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:top-1 focus:left-2 focus:z-50 bg-black p-3"
        href="#main-content"
      >
        Skip to content
      </a>
      <div className="hidden lg:block">
        <Sidebar />
      </div>
      <dialog
        ref={drawer}
        id="mobile-nav"
        className="fixed inset-0 m-0 h-dvh max-h-none w-64 bg-transparent text-white backdrop:bg-black/70"
        onClick={(e) => {
          if (e.target === drawer.current || (e.target as HTMLElement).closest('a')) drawer.current?.close();
        }}
        aria-label="Workspace navigation"
      >
        <Sidebar />
        <button
          className="absolute top-2 right-1 z-30 p-3 bg-black rounded-xl"
          aria-label="Close navigation"
          onClick={() => drawer.current?.close()}
        >
          <X size={18} />
        </button>
      </dialog>
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <button
          className="lg:hidden fixed z-40 top-3 left-1 p-2.5 rounded-lg bg-emerald-950"
          aria-label="Open navigation"
          aria-controls="mobile-nav"
          onClick={() => drawer.current?.showModal()}
        >
          <Menu size={20} />
        </button>
        <Header />
        <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 py-7 px-4 md:px-8 overflow-x-auto">
          <React.Suspense fallback={<p role="status">Loading workspace…</p>}>
            <Outlet />
          </React.Suspense>
        </main>
      </div>
    </div>
  );
}
function Recovery() {
  return (
    <main className="max-w-md mx-auto p-8 mt-16 text-white space-y-4">
      <h1 className="text-xl font-bold">Account recovery</h1>
      <p>Email recovery is unavailable on this installation. Contact the project administrator for help.</p>
      <Link className="inline-block text-emerald-300 underline" to="/login">
        Return to sign in
      </Link>
    </main>
  );
}
function AuthenticatedDashboard() {
  return localStorage.getItem('token') ? (
    <ProjectProvider>
      <DashboardLayout />
    </ProjectProvider>
  ) : (
    <Navigate to="/login" replace />
  );
}
export default function App() {
  return (
    <PageBoundary>
      <React.Suspense
        fallback={
          <p role="status" className="p-8 text-white">
            Loading ProjectIQ…
          </p>
        }
      >
        <Routes>
          {/* Public Pages */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<Recovery />} />
          <Route path="/reset-password" element={<Recovery />} />

          {/* Authenticated Dashboard Shell Layout */}
          <Route path="/dashboard" element={<AuthenticatedDashboard />}>
            <Route index element={<IdeaHome />} />
<Route path="overview" element={<DashboardOverview />} />
            <Route path="create" element={<ProjectWizard />} />
            <Route path="projects" element={<Projects />} />
            <Route path="ai-studio" element={<AIStudio />} />
            <Route path="settings" element={<Settings />} />

            {/* Workspace specific views */}
            <Route path="workspace">
<Route path="blueprint" element={<Blueprint/>}/>
              <Route path="recommendations" element={<WorkspaceRecommendations />} />
              <Route path="architecture" element={<WorkspaceArchitecture />} />
              <Route path="planning" element={<WorkspacePlanning />} />
              <Route path="outcomes" element={<WorkspaceOutcomes />} />
              <Route path="execution" element={<WorkspaceExecution />} />
              <Route path="insights" element={<WorkspaceInsights />} />
              <Route path="career" element={<WorkspaceCareer />} />
              <Route path="evaluation" element={<WorkspaceEvaluation />} />
              <Route path="analytics" element={<WorkspaceAnalytics />} />
              <Route path="reports" element={<WorkspaceReports />} />
            </Route>
          </Route>

          {/* Fallback Catch-All */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </React.Suspense>
    </PageBoundary>
  );
}
