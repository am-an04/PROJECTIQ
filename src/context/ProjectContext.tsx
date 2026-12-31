import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { api } from '../api';
import { fromServer, type CareerProfile, type SavedProject, type Snapshot } from './projectAdapter';
import axios from 'axios';

// Interfaces for our premium AI Project structures
export interface TechStackItem {
  category: string;
  name: string;
  reason: string;
}

export interface TechAlternative {
  category: string;
  name: string;
  pros: string[];
  cons: string[];
  fit?: number;
  popularity: number; // 1-100
  learningCurve: string;
  scalability: string;
}

export interface DbTable {
  name: string;
  columns: { name: string; type: string; key?: 'PK' | 'FK' | 'UK'; references?:string }[];
}

export interface ApiEndpoint {
  path: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  desc: string;
  request?: string;
  response?: string;
}

export interface Milestone {
  id: number;
  name: string;
  duration: string;
  status: 'completed' | 'in_progress' | 'pending';
}

export interface Sprint {
  sprint: string;
  goals: string[];
  tasks: string[];
}

export interface CostItem {
  category: string;
  cost: string;
  details: string;
}

export interface RiskItem {
  risk: string;
  impact: 'Unrated' | 'High' | 'Medium' | 'Low';
  mitigation: string;
}

export interface ProjectScore {
  overall: number;
  resume: number;
  placement: number;
  complexity: number;
  innovation: number;
  scalability: number;
  maintainability: number;
}

export interface Project {
  assumed?:string[];
  answers?:Record<string,string>;
  priority?:string;
  existingSkills?:string[];
  
  id: string;
  title: string;
  description: string;
  domain: string;
  difficulty: string;
  budget: string;
  timeline: string;
  teamSize: number;
  experienceLevel: string;
  deploymentPreference: string;
  projectType: string;
  features: string[];
  expectedUsers: string;
  expectedScale: string;
  constraints: string[];
  preferredTech: string[];
  createdAt: string;

  // AI Generated Outputs
  analysis: {
    summary: string;
    confidence: number;
    detectedDomains: string[];
    keywords: string[];
    suggestions: string[];
  };
  recommendation: {
    recommendedStack: TechStackItem[];
    alternatives: TechAlternative[];
    whySelected: string;
  };
  architecture: {
    folderStructure: string;
    databaseDesign: DbTable[];
    apiStructure: ApiEndpoint[];
    deploymentDiagram: string[];
    workflowDiagram: string[];
  };
  planning: {
    milestones: Milestone[];
    sprintPlanning: Sprint[];
    learningPath: { topic: string; resource: string }[];
    costEstimate: CostItem[];
    riskAnalysis: RiskItem[];
  };
  evaluation: {
    scores: ProjectScore;
    suggestions: string[];
  };
  snapshot: Snapshot;
}

export interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export type WizardData = Record<string,string>;

export type AIProvider = 'openai' | 'gemini';

interface ProjectContextType {
  projects: Project[];
  drafts: { _id:string, title:string }[];
  acceptProject:(saved:SavedProject)=>void;
  saveCareer:(id:string,profile:CareerProfile)=>Promise<void>;
  editProject: (id:string) => Promise<void>;
  editingId?: string;
  activeProject: Project | null;
  setActiveProject: (project: Project | null) => void;
  wizardStep: number;
  setWizardStep: (step: number) => void;
  wizardData: WizardData;
  setWizardData: React.Dispatch<React.SetStateAction<WizardData>>;
  resetWizard: () => void;
  createProjectFromWizard: (input:unknown) => Promise<Project>;
  chatMessages: ChatMessage[];
  sendChatMessage: (text: string) => Promise<void> | void;
  deleteProject: (projectId: string) => void;
  
  aiProvider: AIProvider;
  setAiProvider: (provider: AIProvider) => void;
  openAiApiKey: string;
  setOpenAiApiKey: (key: string) => void;
  openAiModel: string;
  setOpenAiModel: (model: string) => void;
  geminiApiKey: string;
  setGeminiApiKey: (key: string) => void;
  geminiModel: string;
  setGeminiModel: (model: string) => void;
  deleteApiKey: () => void;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export const ProjectProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [wizardStep, setWizardStep] = useState<number>(1);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { sender: 'ai', text: 'Welcome to ProjectIQ Workspace Assistant! How can I help you refine your active project architecture or plan?', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
  ]);

  const [wizardData,setWizardData] = useState<WizardData>({projectType:'Technical'});
  const [editingId,setEditingId] = useState<string>();
  const resetWizard = () => {
    setWizardStep(1);
    setEditingId(undefined);
    setWizardData({projectType:'Technical'});
  };

  const [drafts,setDrafts] = useState<{_id:string,title:string}[]>([]);
  const editProject = async (id:string) => {
    const {data} = await api.projects.get(id);
    const record = data.data;
    const form:WizardData = {};
    for (const key of ['title','description','domain','projectType','priority','workflow','budget','teamSize','experienceLevel','expectedScale',
        'targetUsers','timeline','features','existingSkills','requiredTechnologies','excludedTechnologies','preferredTechnologies','constraints','deploymentPreference']) {
      const value = record[key];
      form[key] = Array.isArray(value) ? value.join(', ') : String(value ?? '');
    }
    for(const item of record.evidence||[])form['evidence.'+item.id]=item.note
    form.evidenceTrack=record.snapshot?.workflow?.track||''
    for (const [key,value] of Object.entries(record.resources||{})) form[key]=String(value)
    for (const [key,value] of Object.entries(record.answers || {})) form['answers.'+key] = String(value);
    setWizardData(form);
    setEditingId(id);
    setWizardStep(1);
  };

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  useEffect(() => {
    let cancelled = false;
    async function restore() {
      const saved: Project[] = [];
      const pending: SavedProject[] = [];
      for (let page = 1; !cancelled; page++) {
        const {data} = await api.projects.list({page, limit: 50});
        const rows: SavedProject[] = data.data;
        pending.push(...rows.filter(p => !p.snapshot));
        saved.push(...rows.filter(p => p.snapshot).map(fromServer));
        if (!data.meta?.hasNextPage) break;
      }
      if (!cancelled) {
        setDrafts(pending);
        setProjects(saved);
        setActiveProject(saved.find(p => p.id === sessionStorage.getItem('activeProjectId')) ?? saved[0] ?? null);
      }
    }
    restore().catch(() => { if (!cancelled) setLoadError(true); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (activeProject) sessionStorage.setItem('activeProjectId', activeProject.id);
  }, [activeProject]);

  const saveCareer=async(id:string,profile:CareerProfile)=>{
    const response=await api.projects.saveCareer(id,profile)
    const updated=fromServer(response.data.data)
    setProjects(prev=>prev.map(p=>p.id===id?updated:p))
    setActiveProject(current=>current?.id===id?updated:current)
  }
  const acceptProject=(saved:SavedProject)=>{
    const project=fromServer(saved)
    setProjects(prev=>[project,...prev.filter(p=>p.id!==project.id)])
    setActiveProject(project)
    resetWizard()
  }
  const createProjectFromWizard = async (input:unknown) => {
    const response = editingId ? await api.projects.analyzeExisting(editingId,input) : await api.projects.analyze(input);
    const project = fromServer(response.data.data);
    setProjects(prev => [project,...prev.filter(p => p.id !== project.id)]);
    setDrafts(prev => prev.filter(p => p._id !== project.id));
    setActiveProject(project);
    setEditingId(project.id);
    return project;
  };

  const [aiProvider, setAiProviderState] = useState<AIProvider>(() => {
    return (localStorage.getItem('ai_provider') as AIProvider) || 'openai';
  });
  const [openAiApiKey, setOpenAiApiKeyState] = useState<string>(() => {
    return sessionStorage.getItem('openai_api_key') || '';
  });
  const [openAiModel, setOpenAiModelState] = useState<string>(() => {
    return localStorage.getItem('openai_model') || 'gpt-4o';
  });
  const [geminiApiKey, setGeminiApiKeyState] = useState<string>(() => {
    return sessionStorage.getItem('gemini_api_key') || '';
  });
  const [geminiModel, setGeminiModelState] = useState<string>(() => {
    return localStorage.getItem('gemini_model') || 'gemini-3.6-flash';
  });

  const setAiProvider = (provider: AIProvider) => {
    setAiProviderState(provider);
    localStorage.setItem('ai_provider', provider);
  };
  const setOpenAiApiKey = (key: string) => {
    setOpenAiApiKeyState(key);
    sessionStorage.setItem('openai_api_key', key);
  };
  const setOpenAiModel = (model: string) => {
    setOpenAiModelState(model);
    localStorage.setItem('openai_model', model);
  };
  const setGeminiApiKey = (key: string) => {
    setGeminiApiKeyState(key);
    sessionStorage.setItem('gemini_api_key', key);
  };
  const setGeminiModel = (model: string) => {
    setGeminiModelState(model);
    localStorage.setItem('gemini_model', model);
  };
  const deleteApiKey = () => {
    setOpenAiApiKeyState('');
    setGeminiApiKeyState('');
    sessionStorage.removeItem('openai_api_key');
    sessionStorage.removeItem('gemini_api_key');
  };

  const sendChatMessage = async (text: string) => {
    const userMsg: ChatMessage = {
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages((prev) => [...prev, userMsg]);

    const currentProvider = aiProvider || (localStorage.getItem('ai_provider') as AIProvider) || 'openai';

    // 1. GOOGLE GEMINI AI PROVIDER
    if (currentProvider === 'gemini') {
      const activeGeminiKey = geminiApiKey || sessionStorage.getItem('gemini_api_key') || '';
      const activeGeminiModel = geminiModel || localStorage.getItem('gemini_model') || 'gemini-3.6-flash';

      if (activeGeminiKey.trim()) {
        try {
          const systemContext = `You are ProjectIQ AI Copilot powered by Google Gemini. You are assisting the user with their active project titled "${activeProject?.title || 'Current project'}".
Project Context:
- Domain: ${activeProject?.domain || 'Software SaaS'}
- Description: ${activeProject?.description || 'N/A'}
- Difficulty Scale: ${activeProject?.difficulty || 'Intermediate'}
- Budget: ${activeProject?.budget || '5000'}
- Workflow: ${activeProject?.snapshot.workflow?.track || activeProject?.projectType || 'Unspecified'}
- Recommended methods and tools: ${activeProject?.recommendation.recommendedStack.map(t => t.name).join(', ') || 'Unspecified'}
- Design: ${activeProject?.snapshot.workflow?.design || activeProject?.snapshot.architecture.databaseArchitecture || 'Unspecified'}

Answer the user question accurately, technically, and concisely. Use Markdown formatting.`;

          const contents = [
            {
              role: 'user',
              parts: [{ text: `${systemContext}\n\nUser Question: ${text}` }]
            }
          ];

          // Determine target model (supporting Gemini 3.6 Flash / Pro with fallback)
          let targetModel = activeGeminiModel;
          if (targetModel.includes('1.5')) {
            targetModel = 'gemini-3.6-flash';
          }

          let endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${targetModel}:generateContent`;
          let res;

          try {
            res = await axios.post(endpoint, { contents }, { headers: { 'Content-Type': 'application/json','x-goog-api-key':activeGeminiKey.trim() } });
          } catch {
            console.warn(`Primary Gemini model ${targetModel} returned error, trying fallback model gemini-2.0-flash.`);
            endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent`;
            res = await axios.post(endpoint, { contents }, { headers: { 'Content-Type': 'application/json','x-goog-api-key':activeGeminiKey.trim() } });
          }

          const aiReply = res.data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No response generated from Google Gemini API.';

          setChatMessages((prev) => [
            ...prev,
            {
              sender: 'ai',
              text: aiReply,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
          ]);
          return;
        } catch (err: any) {
          console.error("Google Gemini API error");
          const errMsg = err.response?.data?.error?.message || err.message || 'Gemini API request failed';
          setChatMessages((prev) => [
            ...prev,
            {
              sender: 'ai',
              text: `⚠️ **Google Gemini API Error**: ${errMsg}\n\nPlease verify your Google Gemini API Key (${activeGeminiModel}) in the AI Studio configuration bar.`,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
          ]);
          return;
        }
      }
    }

    // 2. OPENAI CHATGPT PROVIDER
    if (currentProvider === 'openai') {
      const activeKey = openAiApiKey || sessionStorage.getItem('openai_api_key') || '';
      const activeModel = openAiModel || localStorage.getItem('openai_model') || 'gpt-4o';

      if (activeKey.trim()) {
        try {
          const systemPrompt = `You are ProjectIQ AI Copilot, a project planning assistant.
You are directly assisting the user with their active project titled "${activeProject?.title || 'Current project'}".
Project Context:
- Domain: ${activeProject?.domain || 'Software App'}
- Description: ${activeProject?.description || 'N/A'}
- Difficulty Scale: ${activeProject?.difficulty || 'Intermediate'}
- Target Budget: ${activeProject?.budget || '5000'}
- Workflow: ${activeProject?.snapshot.workflow?.track || activeProject?.projectType || 'Unspecified'}
- Recommended methods and tools: ${activeProject?.recommendation.recommendedStack.map(t => t.name).join(', ') || 'Unspecified'}
- Design: ${activeProject?.snapshot.workflow?.design || activeProject?.snapshot.architecture.databaseArchitecture || 'Unspecified'}

Answer the user's questions in a clear, accurate, technical, and helpful manner. Provide code blocks and Markdown styling when helpful.`;

          const apiMessages = [
            { role: 'system', content: systemPrompt },
            ...chatMessages.slice(-6).map(m => ({
              role: m.sender === 'user' ? 'user' : 'assistant',
              content: m.text
            })),
            { role: 'user', content: text }
          ];

          const res = await axios.post(
            'https://api.openai.com/v1/chat/completions',
            {
              model: activeModel,
              messages: apiMessages,
              temperature: 0.7,
              max_tokens: 1000
            },
            {
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${activeKey.trim()}`
              }
            }
          );

          const aiReply = res.data?.choices?.[0]?.message?.content || 'No response generated from ChatGPT API.';

          setChatMessages((prev) => [
            ...prev,
            {
              sender: 'ai',
              text: aiReply,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
          ]);
          return;
        } catch (err: any) {
          console.error("OpenAI ChatGPT API call failed:", err);
          const errDetail = err.response?.data?.error?.message || err.message || 'API request failed';
          setChatMessages((prev) => [
            ...prev,
            {
              sender: 'ai',
              text: `⚠️ **OpenAI ChatGPT API Error**: ${errDetail}\n\nPlease check your OpenAI API key (${activeModel}) in the AI Studio configuration bar.`,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
          ]);
          return;
        }
      }
    }

    // Fallback Response when no API Key is provided
    setTimeout(() => {
      const lower = text.toLowerCase();
      const result = activeProject?.snapshot;
      const flow=result?.workflow
      const plan=result?.planning.feasibility
      const aiText = !result ? 'Select a project first.' :
        result.evaluation.review && /improv|weakness|readiness/.test(lower) ? [result.evaluation.review.status,...result.evaluation.review.actions.slice(0,3).map(a=>a.action)].join('\n') :
        plan && /risk|mitigat/.test(lower) ? plan.risks.map(r=>r.impact+' — '+r.risk+'. '+r.mitigation).join('\n') :
        plan && /feasib|budget|cost|capacity/.test(lower) ? plan.current.status+' · Known costs $'+plan.current.total+' · '+plan.current.effort+' work hours / '+plan.current.capacity+' available hours.' :
        flow && /risk|mitigat/.test(lower) ? flow.risk+' '+flow.mitigation :
        flow && /milestone|timeline|plan|deadline/.test(lower) ? flow.stages.map(s=>'Week '+s.dueWeek+' — '+s.deliverable+' · '+s.owner).join('\n') :
        flow && /measure|metric|indicator|success/.test(lower) ? flow.outcome+' · Suggested indicators — '+flow.metrics.join(', ') :
        flow?.software===false ? (
          /cost|budget/.test(lower) ? 'Available budget $'+flow.budget :
          /method|approach|recommend/.test(lower) ? result.recommendations.map(r=>r.technology.name+' — '+r.reasons.join(' · ')).join('\n') :
          'Ask about the saved plan, methods, budget, risks or indicators.'
        ) :
        /database|schema/.test(lower) ? result.architecture.databaseArchitecture :
        /deploy|cloud/.test(lower) ? result.architecture.deploymentArchitecture :
        /cost|budget/.test(lower) ? activeProject?.planning.costEstimate[0].cost ?? 'Unavailable' :
        /stack|tech/.test(lower) ? result.explanation.summary :
        'Offline mode can show saved information about the database, deployment, cost or technology stack.';

      setChatMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: aiText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 800);
  };

  const deleteProject = async (projectId: string) => {
    try {
      await api.projects.delete(projectId);
      setProjects(prev => prev.filter(p => p.id !== projectId));
      setActiveProject(prev => prev?.id === projectId ? projects.find(p => p.id !== projectId) ?? null : prev);
    } catch {
      window.alert('Could not confirm deletion. Reload to check your saved projects.');
    }
  };

  if (loading) return <div className="p-10 text-slate-300">Loading saved projects…</div>;
  if (loadError) return <div role="alert" className="p-10 text-slate-300">
    Unable to load saved projects. <button onClick={() => location.reload()}>Retry</button> or <a href="/login">sign in again</a>.
  </div>;

  return (
    <ProjectContext.Provider
      value={{
        projects, drafts, editProject, editingId, saveCareer, acceptProject,
        activeProject,
        setActiveProject,
        wizardStep,
        setWizardStep,
        wizardData,
        setWizardData,
        resetWizard,
        createProjectFromWizard,
        chatMessages,
        sendChatMessage,
        deleteProject,
        aiProvider,
        setAiProvider,
        openAiApiKey,
        setOpenAiApiKey,
        openAiModel,
        setOpenAiModel,
        geminiApiKey,
        setGeminiApiKey,
        geminiModel,
        setGeminiModel,
        deleteApiKey
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
};

export const useProjects = () => {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProjects must be used within a ProjectProvider');
  }
  return context;
};
