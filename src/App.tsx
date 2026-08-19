import React from 'react';
import { Routes, Route, Outlet, Navigate } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';
import { ResetPassword } from './pages/ResetPassword';
import { DashboardOverview } from './pages/DashboardOverview';
import { ProjectWizard } from './pages/ProjectWizard';
import { WorkspaceRecommendations } from './pages/WorkspaceRecommendations';
import { WorkspaceArchitecture } from './pages/WorkspaceArchitecture';
import { WorkspacePlanning } from './pages/WorkspacePlanning';
import { WorkspaceEvaluation } from './pages/WorkspaceEvaluation';
import { WorkspaceAnalytics } from './pages/WorkspaceAnalytics';
import { WorkspaceReports } from './pages/WorkspaceReports';
import { Projects } from './pages/Projects';
import { Settings } from './pages/Settings';
import { AIStudio } from './pages/AIStudio';

// Shell Layout for authenticated dashboard pages
const DashboardLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-darkBg text-slate-100 flex font-sans">
      <Sidebar />
      <div className="flex-1 pl-64 flex flex-col min-w-0">
        <Header />
        {/* Main Content Area */}
        <main className="flex-1 pt-24 pb-12 px-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Authenticated Dashboard Shell Layout */}
      <Route path="/dashboard" element={<DashboardLayout />}>
        <Route index element={<DashboardOverview />} />
        <Route path="create" element={<ProjectWizard />} />
        <Route path="projects" element={<Projects />} />
        <Route path="ai-studio" element={<AIStudio />} />
        <Route path="settings" element={<Settings />} />

        {/* Workspace specific views */}
        <Route path="workspace">
          <Route path="recommendations" element={<WorkspaceRecommendations />} />
          <Route path="architecture" element={<WorkspaceArchitecture />} />
          <Route path="planning" element={<WorkspacePlanning />} />
          <Route path="evaluation" element={<WorkspaceEvaluation />} />
          <Route path="analytics" element={<WorkspaceAnalytics />} />
          <Route path="reports" element={<WorkspaceReports />} />
        </Route>
      </Route>

      {/* Fallback Catch-All */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
