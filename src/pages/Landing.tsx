import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ShieldCheck, 
  ArrowRight, 
  Layers, 
  Terminal, 
  Cpu, 
  TrendingUp, 
  Code2,
  Users,
  Zap
} from 'lucide-react';

export const Landing: React.FC = () => {
  const navigate = useNavigate();

  const containerVariants: any = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants: any = {
    hidden: { y: 30, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.8, ease: 'easeOut' } }
  };

  const features = [
    { title: 'AI Requirement Ingestion', desc: 'Analyzes your text prompts, scans for hidden functional dependencies, and outlines precise software specifications.', icon: Terminal, color: 'text-emerald-400' },
    { title: 'Tech Stack Optimizer', desc: 'Custom architectural recommendations mapped to your developer skills, database needs, scalability, and target budget.', icon: Cpu, color: 'text-green-400' },
    { title: 'System Architecture Blueprinting', desc: 'Generates structured database entity diagrams, REST APIs, deployment configurations, and folder repositories.', icon: Layers, color: 'text-emerald-300' },
    { title: 'Smart Gantt Roadmap Planning', desc: 'Creates task-oriented sprints, estimated costs, mitigation risks, and a detailed learning path.', icon: TrendingUp, color: 'text-emerald-400' },
    { title: 'CV & Resume Placement Scoring', desc: 'Evaluates your codebase design complexity and calculates scores to match recruiter requirements.', icon: ShieldCheck, color: 'text-green-300' },
    { title: 'Collaboration Ready', desc: 'Built to structure projects for team distribution, git workflow alignment, and continuous delivery.', icon: Users, color: 'text-slate-300' }
  ];

  return (
    <div className="bg-[#040805] min-h-screen text-slate-100 relative overflow-hidden font-sans">
      {/* Decorative Grid and Glow Backgrounds */}
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none"></div>
      <div className="absolute top-[-10%] left-[25%] w-[650px] h-[650px] bg-gradient-to-tr from-emerald-600/20 via-emerald-900/15 to-transparent rounded-full blur-[140px] pointer-events-none animate-pulse-slow"></div>
      <div className="absolute bottom-[-10%] right-[10%] w-[500px] h-[500px] bg-gradient-to-tr from-emerald-900/20 to-emerald-600/15 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Global Header */}
      <header className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between border-b border-emerald-500/20 relative z-10">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 via-emerald-500 to-green-400 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.4)] border border-emerald-400/40">
            <ShieldCheck className="w-5 h-5 text-black font-extrabold" />
          </div>
          <span className="font-black text-xl tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-white via-emerald-100 to-emerald-400">ProjectIQ</span>
        </div>
        <div className="flex items-center gap-6">
          <button onClick={() => navigate('/login')} className="text-sm font-bold text-slate-300 hover:text-emerald-400 transition-colors">
            Sign In
          </button>
          <button 
            onClick={() => navigate('/register')}
            className="btn-green-primary flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold shadow-[0_0_20px_rgba(16,185,129,0.4)]"
          >
            <span>Get Started</span>
            <ArrowRight className="w-4 h-4 text-black font-bold" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-6 pt-24 pb-20 text-center relative z-10">
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-6"
        >
          <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-emerald-500/40 bg-emerald-950/40 text-emerald-400 text-xs font-bold tracking-wide shadow-lg">
            <Zap className="w-4 h-4 text-emerald-400" />
            <span>Next-Generation Software Project Intelligence Platform</span>
          </motion.div>

          <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-black tracking-tight max-w-4xl mx-auto leading-[1.05]">
            Transform ideas into <br />
            <span className="text-gradient-green font-black drop-shadow-[0_0_25px_rgba(16,185,129,0.4)]">complete software plans</span>
          </motion.h1>

          <motion.p variants={itemVariants} className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto font-light leading-relaxed">
            ProjectIQ uses advanced Artificial Intelligence to analyze code requirements, recommend optimized technology stacks, and generate system architectures, roadmap timelines, and recruitment-ready placement evaluations.
          </motion.p>

          <motion.div variants={itemVariants} className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button 
              onClick={() => navigate('/register')}
              className="btn-green-primary w-full sm:w-auto px-8 py-4 rounded-2xl text-base font-black shadow-[0_0_25px_rgba(16,185,129,0.4)] flex items-center justify-center gap-2"
            >
              <span>Build Your First Project</span>
              <ArrowRight className="w-5 h-5" />
            </button>
            <button 
              onClick={() => navigate('/login')}
              className="w-full sm:w-auto px-8 py-4 bg-[#09120c] border border-emerald-500/30 hover:border-emerald-400 text-white rounded-2xl text-base font-bold transition-all flex items-center justify-center hover:bg-emerald-950/30"
            >
              Explore Sandbox
            </button>
          </motion.div>
        </motion.div>

        {/* Visual Mockup Frame */}
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5, ease: 'easeOut' }}
          className="mt-20 relative p-1.5 rounded-3xl border border-emerald-500/30 bg-[#09120c]/90 backdrop-blur-md shadow-2xl shadow-black max-w-5xl mx-auto overflow-hidden group"
        >
          <div className="absolute -inset-px bg-gradient-to-r from-emerald-600/40 via-green-400/20 to-emerald-600/40 rounded-3xl opacity-60 group-hover:opacity-100 blur-[3px] transition-all pointer-events-none"></div>
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-emerald-500/15 rounded-full blur-[100px] pointer-events-none"></div>
          
          {/* Inner Content Frame Mock */}
          <div className="bg-[#040805]/95 rounded-2xl p-6 md:p-8 text-left border border-emerald-500/20 relative z-10 select-none">
            {/* Window controls */}
            <div className="flex items-center justify-between border-b border-emerald-500/20 pb-4 mb-6">
              <div className="flex gap-1.5">
                <span className="w-3 h-3 rounded-full bg-emerald-500 block"></span>
                <span className="w-3 h-3 rounded-full bg-emerald-700 block"></span>
                <span className="w-3 h-3 rounded-full bg-slate-700 block"></span>
              </div>
              <div className="text-xs text-emerald-400 font-mono tracking-wider bg-emerald-950/40 border border-emerald-500/30 px-3 py-1 rounded-lg">
                projectiq.dev/workspace/black-green-ai
              </div>
              <div className="w-12"></div>
            </div>

            {/* Mock Layout Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Left Column */}
              <div className="space-y-4">
                <div className="h-10 bg-black/40 border border-emerald-500/20 rounded-xl flex items-center px-3 gap-2">
                  <div className="w-4 h-4 rounded-full bg-emerald-400/60 animate-pulse"></div>
                  <div className="h-3 w-28 bg-slate-600 rounded"></div>
                </div>
                <div className="p-4 bg-black/40 border border-emerald-500/15 rounded-xl space-y-3">
                  <div className="h-4 w-1/3 bg-emerald-600/60 rounded"></div>
                  <div className="space-y-1.5">
                    <div className="h-2 w-full bg-slate-700 rounded"></div>
                    <div className="h-2 w-5/6 bg-slate-700 rounded"></div>
                    <div className="h-2 w-4/5 bg-slate-700 rounded"></div>
                  </div>
                </div>
                <div className="h-32 bg-black/40 border border-emerald-500/15 rounded-xl flex flex-col justify-end p-4">
                  <div className="h-3 w-1/2 bg-emerald-500/40 rounded mb-2"></div>
                  <div className="h-2 w-2/3 bg-slate-700 rounded"></div>
                </div>
              </div>

              {/* Center / Right Visuals */}
              <div className="col-span-2 p-5 bg-black/40 border border-emerald-500/20 rounded-2xl flex flex-col justify-between min-h-[220px]">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <div className="h-5 w-32 bg-emerald-500/60 rounded"></div>
                    <div className="h-3 w-48 bg-slate-600 rounded"></div>
                  </div>
                  <div className="px-2.5 py-1 bg-emerald-950/60 text-emerald-400 border border-emerald-500/40 text-[10px] font-bold rounded-md">
                    Engine Active
                  </div>
                </div>
                {/* Simulated Stack Cards */}
                <div className="grid grid-cols-3 gap-4 mt-6">
                  {['React + Vite', 'Node.js Express', 'MongoDB / Postgres'].map((t, idx) => (
                    <div key={idx} className="p-3 bg-[#040805] border border-emerald-500/25 rounded-xl text-center flex flex-col items-center shadow-md">
                      <Code2 className="w-5 h-5 text-emerald-400 mb-1.5" />
                      <span className="text-[10px] font-bold text-slate-200">{t}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Platform Features Grid */}
      <section className="max-w-7xl mx-auto px-6 py-20 border-t border-emerald-500/20 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
          <h2 className="text-3xl md:text-4xl font-black text-white">Full-Suite Engineering Intelligence</h2>
          <p className="text-slate-300 text-base font-light leading-relaxed">
            ProjectIQ doesn't stop at giving summaries. It breaks down every project into an actionable, enterprise-ready technical proposal.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((f, i) => (
            <div 
              key={i}
              className="glass-panel glass-panel-hover p-6 rounded-2xl flex flex-col gap-4 relative group"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-950/60 border border-emerald-500/30 flex items-center justify-center shadow-lg">
                <f.icon className={`w-5 h-5 ${f.color}`} />
              </div>
              <h3 className="text-lg font-bold text-slate-100">{f.title}</h3>
              <p className="text-slate-400 text-xs font-normal leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Modern Footer */}
      <footer className="border-t border-emerald-500/20 py-12 bg-[#040805] relative z-10 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-emerald-600 to-green-500 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-black font-bold" />
            </div>
            <span className="font-bold text-sm tracking-wide text-white">ProjectIQ Matrix Emerald Edition</span>
          </div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-emerald-400 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-emerald-400 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-emerald-400 transition-colors">Enterprise Docs</a>
          </div>
          <div>
            &copy; {new Date().getFullYear()} ProjectIQ Inc. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

