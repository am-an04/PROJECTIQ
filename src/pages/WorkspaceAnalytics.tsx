import {ForecastPanel} from '../components/ForecastPanel'
import {WorkflowView} from '../components/WorkflowView'
import React, { useState, useEffect } from 'react';
import {ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, Tooltip} from 'recharts';
import { Activity, Sparkles, TrendingUp, Cpu, RefreshCw, Layers, DollarSign, Clock } from 'lucide-react';
import { useProjects, type Project } from '../context/ProjectContext';
import { apiClient } from '../api';

export const WorkspaceAnalytics: React.FC = () => {
  const { activeProject, projects } = useProjects();

  if(activeProject?.snapshot.workflow?.software===false) return <WorkflowView project={activeProject} view="analytics"/>;
  if (!activeProject) return <p>Select a saved project to view analytics.</p>;
  const version=activeProject.snapshot.evaluation.review?.summary.version
  const comparable=projects.filter(p=>p.snapshot.workflow?.software!==false && p.snapshot.evaluation.review?.summary.version===version)
  return <Diagnostics key={activeProject.id} activeProject={activeProject} projects={comparable.length?comparable:[activeProject]} />;
};

function Diagnostics({activeProject, projects}: {activeProject: Project, projects: Project[]}) {
  const [domain,setDomain] = useState(activeProject.domain);
  const [difficulty,setDifficulty] = useState(activeProject.difficulty);
  const [budget,setBudget] = useState(Number(activeProject.budget.replace('$','')));
  const [teamSize,setTeamSize] = useState(activeProject.teamSize);
  const [experienceLevel,setExperienceLevel] = useState(activeProject.experienceLevel);
  const [weeks,setWeeks]=useState(activeProject.snapshot.mlPredictions.inputs?.weeks??8)
  const [hours,setHours]=useState(activeProject.snapshot.mlPredictions.inputs?.hours??15)
  const [mlData,setMlData] = useState(activeProject.snapshot.mlPredictions);
  const [loading,setLoading] = useState(false);
  const [message,setMessage] = useState('Saved analysis');
  const [revision,refresh] = useState(0);
  const first = React.useRef(true);
  useEffect(() => {
    if (first.current && !revision) return;
    const controller = new AbortController();
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const {data} = await apiClient.post('/analytics/preview', {
          title:activeProject.title, description:activeProject.description,
          domain, difficulty, budget, teamSize, experienceLevel,features:activeProject.features,
          workflow:activeProject.snapshot.workflow?.track||'Auto',timeline:weeks+' weeks',resources:{hoursPerWeek:hours}
        }, {signal:controller.signal});
        if (!controller.signal.aborted) {
          setMlData(data.data);
          setMessage('Scenario preview • saved results unchanged');
        }
      } catch {
        if (!controller.signal.aborted) {
          setMessage('Scenario request failed');
          setMlData(prev => ({...prev,isFallback:true}));
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    },350);
    return () => { clearTimeout(timer); controller.abort(); };
  },[activeProject, domain, difficulty, budget, teamSize, experienceLevel, weeks, hours, revision]);
  const runMLInference = () => refresh(v => v+1);
  const comparisonRadar = (['complexity','scalability','maintainability','innovation','resume'] as const)
    .map(subject => ({subject, Active:activeProject.evaluation.scores[subject],
      RepositoryAvg: Math.round(projects.reduce((sum,p) => sum+p.evaluation.scores[subject],0)/projects.length)}));
  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="border-b border-darkBorder pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-aiCyan" />
            <span>Interactive Machine Learning Diagnostics</span>
          </h2>
          <p className="text-xs text-slate-400">{message} · {mlData.benchmark?.source||'Legacy'} model data</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-lg font-mono font-bold flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5" />
            <span>{loading ? 'Updating…' : mlData.isFallback ? 'ML unavailable' : mlData.modelVersion}</span>
          </span>
        </div>
      </div>

      {/* Interactive Parameter Control Panel */}
      <div className="glass-panel p-5 rounded-3xl border border-white/[0.05] space-y-4 bg-[#080d1a]">
        <div className="flex items-center justify-between pb-2 border-b border-darkBorder/60">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-aiCyan" />
            <h3 className="font-bold text-xs text-slate-200 uppercase tracking-wider">Project scenario</h3>
          </div>
          <button 
            onClick={runMLInference}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs text-aiCyan bg-aiCyan/10 hover:bg-aiCyan/20 border border-aiCyan/30 px-3 py-1.5 rounded-xl transition-all cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Re-Run Inference</span>
          </button>
        </div>

        <div onChangeCapture={() => { first.current = false; }} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-xs">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase">Domain</label>
            <select 
              value={domain} 
              onChange={(e) => setDomain(e.target.value)}
              className="w-full px-3 py-2 bg-white/[0.02] border border-white/[0.06] rounded-xl text-slate-200 focus:outline-none focus:border-aiCyan/40"
            >
              <option>{activeProject.domain}</option>
              <option>SaaS Cloud Platform</option>
              <option value="Fintech">Fintech</option>
              <option value="Healthcare SaaS">Healthcare SaaS</option>
              <option value="Cybersecurity">Cybersecurity</option>
              <option value="E-Commerce">E-Commerce</option>
              <option value="AI / Machine Learning">AI / Machine Learning</option>
              <option value="Developer Tools">Developer Tools</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase">Difficulty</label>
            <select 
              value={difficulty} 
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full px-3 py-2 bg-white/[0.02] border border-white/[0.06] rounded-xl text-slate-200 focus:outline-none focus:border-aiCyan/40"
            >
              <option value="Easy">Easy (MVP)</option>
              <option value="Intermediate">Intermediate (Growth)</option>
              <option value="Hard">Hard (Enterprise)</option>
              <option value="Expert">Expert (Multi-Tenant Grid)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase">Budget (${budget.toLocaleString()})</label>
            <input 
              type="range" 
              min={0} 
              max={Math.max(100000,Number(activeProject.budget.slice(1)))} 
              step={1} 
              value={budget} 
              onChange={(e) => setBudget(parseInt(e.target.value))}
              className="w-full accent-aiCyan mt-2" 
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase">Team Size ({teamSize} Devs)</label>
            <select 
              value={teamSize} 
              onChange={(e) => setTeamSize(parseInt(e.target.value))}
              className="w-full px-3 py-2 bg-white/[0.02] border border-white/[0.06] rounded-xl text-slate-200 focus:outline-none focus:border-aiCyan/40"
            >
              <option value={activeProject.teamSize}>{activeProject.teamSize} (saved)</option>
              <option value={1}>1 Solo Dev</option>
              <option value={2}>2 Engineers</option>
              <option value={3}>3 Engineers</option>
              <option value={5}>5 Engineers</option>
              <option value={8}>8 Squad Engineers</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase">Lead Experience</label>
            <select 
              value={experienceLevel} 
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="w-full px-3 py-2 bg-white/[0.02] border border-white/[0.06] rounded-xl text-slate-200 focus:outline-none focus:border-aiCyan/40"
            >
              <option value="Beginner">Junior Engineer</option>
              <option value="Intermediate">Mid-Level Engineer</option>
              <option value="Advanced">Senior Lead Engineer</option><option>Expert</option>
            </select>
          </div>
        </div>
      </div>

      <div onChangeCapture={()=>{first.current=false}} className="grid sm:grid-cols-2 gap-4 text-sm">
        <label className="glass-panel rounded-xl p-4">Deadline in weeks · {+weeks.toFixed(2)}
         <input className="block w-full accent-emerald-400 mt-2" type="range" min={1} max={Math.max(52,Math.ceil(weeks))} value={weeks} onChange={e=>setWeeks(Number(e.target.value))}/></label>
        <label className="glass-panel rounded-xl p-4">Hours per person per week · {hours}
         <input className="block w-full accent-emerald-400 mt-2" type="range" min={1} max={80} value={hours} onChange={e=>setHours(Number(e.target.value))}/></label>
      </div>
      {loading ? <p>Updating scenario…</p> : mlData.isFallback ?
        <p role="status" className="text-amber-300">ML predictions unavailable. Fallback estimates are hidden. The saved evaluation is available below.</p> : (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-panel p-4 rounded-2xl border border-white/[0.05] space-y-1">
          <span className="text-[10px] text-slate-500 font-semibold uppercase block flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-aiCyan" />
            <span>Acceptance probability</span>
          </span>
          <div className="text-xl font-extrabold text-white flex items-baseline gap-1.5">
            <span>{Math.round(mlData.successProbability * 100)}%</span>
            <span className="text-[10px] text-emerald-400 font-normal">
              {mlData.benchmark?'Experimental':'Legacy'}
            </span>
          </div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-white/[0.05] space-y-1">
          <span className="text-[10px] text-slate-500 font-semibold uppercase block flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-aiBlue" />
            <span>Complexity Score</span>
          </span>
          <div className="text-xl font-extrabold text-white flex items-baseline gap-1.5">
            <span>{mlData.complexityScore} / 100</span>
            <span className="text-[10px] text-slate-400 font-normal">
              ({difficulty} Mode)
            </span>
          </div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-white/[0.05] space-y-1">
          <span className="text-[10px] text-slate-500 font-semibold uppercase block flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-purple-400" />
            <span>Delivery Timeline</span>
          </span>
          <div className="text-xl font-extrabold text-white flex items-baseline gap-1.5">
            <span>{mlData.timelineWeeks} Weeks</span>
            <span className="text-[10px] text-slate-400 font-normal">
              ({teamSize} Devs)
            </span>
          </div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-white/[0.05] space-y-1">
          <span className="text-[10px] text-slate-500 font-semibold uppercase block flex items-center gap-1">
            <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
            <span>Monthly Cloud Cost</span>
          </span>
          <div className="text-xl font-extrabold text-emerald-400 flex items-baseline gap-1.5">
            <span>${Math.round(mlData.estimatedMonthlyCost)} / Mo</span>
            <span className="text-[10px] text-slate-400 font-normal">
              Estimated
            </span>
          </div>
        </div>
      </div>

      )}
        {!loading&&<ForecastPanel data={mlData}/>}
        {/* Radar Comparison */}
        <div className="glass-panel p-6 rounded-3xl border border-white/[0.05] space-y-4">
          <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-aiCyan" />
            <span>Saved evaluation ({activeProject.title} vs Repo Avg)</span>
          </h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={comparisonRadar}>
                <PolarGrid stroke="#1e293b" />
                <PolarAngleAxis dataKey="subject" stroke="#64748b" fontSize={9} />
                <PolarRadiusAxis stroke="#64748b" fontSize={8} angle={30} domain={[0, 100]} tickLine={false} />
                <Radar name={activeProject.title} dataKey="Active" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.25} />
                <Radar name="Same rubric average" dataKey="RepositoryAvg" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.1} />
                <Tooltip contentStyle={{ backgroundColor: '#0b0f19', border: '1px solid #1e293b', borderRadius: '12px', fontSize: '11px' }} />
                <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

    </div>
  );
}
