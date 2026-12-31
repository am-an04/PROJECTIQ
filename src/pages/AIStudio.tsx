import React, { useState } from 'react';
import { Cpu, Send, Terminal, ShieldCheck, Database, CalendarRange, Code2, AlertTriangle, Key, CheckCircle2, ChevronDown, ChevronUp, Eye, EyeOff, Sparkles, Trash2 } from 'lucide-react';
import { useProjects, type AIProvider } from '../context/ProjectContext';

export const AIStudio: React.FC = () => {
  const { 
    activeProject, 
    chatMessages, 
    sendChatMessage, 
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
  } = useProjects();

  const [chatInput, setChatInput] = useState('');
  
  // ChatGPT & Gemini Config Panel States
  const [showConfig, setShowConfig] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<AIProvider>(aiProvider);
  const [openAiKeyInput, setOpenAiKeyInput] = useState(openAiApiKey);
  const [openAiModelInput, setOpenAiModelInput] = useState(openAiModel);
  const [geminiKeyInput, setGeminiKeyInput] = useState(geminiApiKey);
  const [geminiModelInput, setGeminiModelInput] = useState(geminiModel);
  
  const [showKeyText, setShowKeyText] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const promptLibrary = [
    { title: 'Scaffold Prisma Schema', desc: 'Generates prisma tables representation based on active project features.', icon: Database, prompt: 'Generate the complete Prisma Database Schema file for all required project features.' },
    { title: 'Draft React UI Component', desc: 'Creates a clean tailwind React template wrapper for feature collection.', icon: Code2, prompt: 'Write a typescript React component styled with Tailwind CSS for the core user dashboard view.' },
    { title: 'Calculate Sprints Roadmap', desc: 'Fleshes out task targets for weekly sprint milestones.', icon: CalendarRange, prompt: 'Optimize the development milestones. Give a detailed weekly task plan for Sprints 1 and 2.' },
    { title: 'Audit Scaling Risks', desc: 'Analyzes latency bottlenecks and suggests rate limiting filters.', icon: AlertTriangle, prompt: 'Identify major operational bottlenecks and write a detailed risk mitigation strategy.' }
  ];

  const hasConnectedKey = selectedProvider === 'openai' ? !!openAiApiKey.trim() : !!geminiApiKey.trim();
  const currentKey = selectedProvider === 'openai' ? openAiApiKey : geminiApiKey;

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    setAiProvider(selectedProvider);

    if (selectedProvider === 'openai') {
      setOpenAiApiKey(openAiKeyInput);
      setOpenAiModel(openAiModelInput);
    } else {
      setGeminiApiKey(geminiKeyInput);
      setGeminiModel(geminiModelInput);
    }

    setSaveNotice('Connection successful! Credentials saved.');
    
    // Automatically hide/close connection section on success after saving
    setTimeout(() => {
      setSaveNotice(null);
      setShowConfig(false);
    }, 1200);
  };

  const handleDeleteKey = () => {
    deleteApiKey();
    setOpenAiKeyInput('');
    setGeminiKeyInput('');
    setSaveNotice('API Credentials Deleted.');
    setTimeout(() => {
      setSaveNotice(null);
      setShowConfig(false);
    }, 1200);
  };

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || isSending) return;
    setIsSending(true);
    setChatInput('');
    await sendChatMessage(textToSend);
    setIsSending(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend(chatInput);
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="border-b border-emerald-500/20 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Cpu className="w-5 h-5 text-emerald-400" />
            <span>AI Studio Prompt Engineering Playground</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">Interact with ChatGPT or Google Gemini AI agents for live prompt responses</p>
        </div>
        
        {/* Connection & Key Controls Bar */}
        <div className="flex items-center gap-2 flex-wrap">
          {hasConnectedKey ? (
            <div className="flex items-center gap-2">
              {/* Connected Badge */}
              <div className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-950/50 border border-emerald-500/40 text-emerald-400 flex items-center gap-1.5 shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>
                  {aiProvider === 'gemini' ? `Gemini AI (${geminiModel})` : `ChatGPT (${openAiModel})`} Connected
                </span>
              </div>

              {/* Show / Edit Credentials Button */}
              <button
                type="button"
                onClick={() => setShowConfig(!showConfig)}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Key className="w-3.5 h-3.5 text-emerald-400" />
                <span>{showConfig ? 'Hide Credentials' : 'Show / Edit Key'}</span>
                {showConfig ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              {/* Delete API Key Button */}
              <button
                type="button"
                onClick={handleDeleteKey}
                title="Delete API Key & Disconnect"
                className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-red-950/40 hover:bg-red-900/60 border border-red-500/40 text-red-400 transition-all cursor-pointer flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Delete Key</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowConfig(!showConfig)}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-950/40 hover:bg-emerald-900/40 border border-emerald-500/40 text-emerald-400 transition-all cursor-pointer flex items-center gap-2"
            >
              <Key className="w-3.5 h-3.5" />
              <span>Connect AI Key (OpenAI / Gemini)</span>
              {showConfig ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
      </div>

      {/* Expandable API Configurator Panel */}
      {showConfig && (
        <form onSubmit={handleSaveConfig} className="glass-panel p-5 rounded-3xl border border-emerald-500/30 bg-[#040805] space-y-4 animate-fade-in">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center pb-2 border-b border-emerald-500/20 gap-2">
            <div className="flex items-center gap-2">
              <Key className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">AI Intelligence Provider Settings</h3>
            </div>
            
            {saveNotice && (
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 bg-emerald-950/60 border border-emerald-500/30 px-3 py-1 rounded-xl">
                <CheckCircle2 size={13} /> {saveNotice}
              </span>
            )}
          </div>

          {/* AI Provider Switcher Tabs */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSelectedProvider('openai')}
              className={`flex-1 py-2.5 px-4 rounded-2xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-2 ${
                selectedProvider === 'openai'
                  ? 'bg-gradient-to-r from-emerald-600 to-green-600 text-black border-emerald-400/50 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                  : 'bg-black/40 text-slate-400 border-white/10 hover:text-white'
              }`}
            >
              <ShieldCheck size={14} className="text-emerald-400" />
              <span>OpenAI ChatGPT API</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedProvider('gemini')}
              className={`flex-1 py-2.5 px-4 rounded-2xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-2 ${
                selectedProvider === 'gemini'
                  ? 'bg-gradient-to-r from-emerald-600 to-green-600 text-black border-emerald-400/50 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                  : 'bg-black/40 text-slate-400 border-white/10 hover:text-white'
              }`}
            >
              <Sparkles size={14} className="text-emerald-400" />
              <span>Google Gemini AI API</span>
            </button>
          </div>

          {/* Provider Specific Inputs */}
          {selectedProvider === 'openai' ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="md:col-span-2 space-y-1.5">
                <label className="font-semibold text-slate-300">OpenAI Secret API Key (ChatGPT Key)</label>
                <div className="relative">
                  <input 
                    type={showKeyText ? 'text' : 'password'}
                    value={openAiKeyInput}
                    onChange={(e) => setOpenAiKeyInput(e.target.value)}
                    placeholder="sk-proj-... or your secret key"
                    className="w-full bg-black/50 border border-emerald-500/20 rounded-xl px-3.5 py-2 text-white font-mono focus:outline-none focus:border-emerald-400 pr-10"
                  />
                  <button 
                    type="button"
                    onClick={() => setShowKeyText(!showKeyText)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    {showKeyText ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
                <p className="text-[10px] text-slate-400">Keys stay in this tab until sign-out or tab closure. Only use your own key on a trusted device.</p>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-300">ChatGPT Inference Model</label>
                <select 
                  value={openAiModelInput}
                  onChange={(e) => setOpenAiModelInput(e.target.value)}
                  className="w-full bg-black/50 border border-emerald-500/20 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-400 cursor-pointer font-mono"
                >
                  <option value="gpt-4o">GPT-4o (Omni - High Intelligence)</option>
                  <option value="gpt-4o-mini">GPT-4o Mini (Fast & Efficient)</option>
                  <option value="gpt-4-turbo">GPT-4 Turbo</option>
                  <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                </select>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="md:col-span-2 space-y-1.5">
                <label className="font-semibold text-slate-300">Google Gemini API Key</label>
                <div className="relative">
                  <input 
                    type={showKeyText ? 'text' : 'password'}
                    value={geminiKeyInput}
                    onChange={(e) => setGeminiKeyInput(e.target.value)}
                    placeholder="AIzaSy... (Gemini API key from Google AI Studio)"
                    className="w-full bg-black/50 border border-emerald-500/20 rounded-xl px-3.5 py-2 text-white font-mono focus:outline-none focus:border-emerald-400 pr-10"
                  />
                  <button 
                    type="button"
                    onClick={() => setShowKeyText(!showKeyText)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    {showKeyText ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
                <p className="text-[10px] text-slate-400">Get your free API key at Google AI Studio (aistudio.google.com).</p>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-300">Gemini Model</label>
                <select 
                  value={geminiModelInput}
                  onChange={(e) => setGeminiModelInput(e.target.value)}
                  className="w-full bg-black/50 border border-emerald-500/20 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-400 cursor-pointer font-mono"
                >
                  <option value="gemini-3.6-flash">Gemini 3.6 Flash (Recommended - Super Fast)</option>
                  <option value="gemini-3.6-pro">Gemini 3.6 Pro (Deep Reasoning & Coding)</option>
                  <option value="gemini-2.0-flash">Gemini 2.0 Flash</option>
                  <option value="gemini-1.5-flash">Gemini 1.5 Flash (Legacy)</option>
                </select>
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex justify-between items-center pt-2 border-t border-emerald-500/20">
            {currentKey ? (
              <button 
                type="button"
                onClick={handleDeleteKey}
                className="px-3 py-1.5 bg-red-950/60 hover:bg-red-900 border border-red-500/40 text-red-400 font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <Trash2 size={13} />
                <span>Delete API Key</span>
              </button>
            ) : (
              <div></div>
            )}

            <div className="flex gap-2">
              <button 
                type="button"
                onClick={() => setShowConfig(false)}
                className="px-3.5 py-1.5 bg-white/5 hover:bg-white/10 text-slate-300 font-semibold text-xs rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              
              <button 
                type="submit"
                className="px-4 py-1.5 btn-green-primary text-black font-extrabold text-xs rounded-xl shadow-[0_0_15px_rgba(16,185,129,0.3)] flex items-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck size={14} />
                <span>Connect & Save Key</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Prompt Library suggestions */}
        <div className="space-y-4">
          <h3 className="font-bold text-xs text-emerald-400 uppercase tracking-widest px-1">Studio Prompt Library</h3>
          <div className="grid grid-cols-1 gap-3.5">
            {promptLibrary.map((lib, idx) => (
              <div 
                key={idx}
                onClick={() => handleSend(lib.prompt)}
                className="glass-panel p-4.5 rounded-2xl border border-emerald-500/20 hover:border-emerald-400/50 hover:bg-emerald-950/10 transition-all cursor-pointer group space-y-2 text-left"
              >
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg border bg-emerald-950/60 border-emerald-500/30 text-emerald-400 group-hover:text-white flex items-center justify-center transition-colors">
                    <lib.icon className="w-4 h-4" />
                  </div>
                  <h4 className="font-bold text-xs text-slate-200 group-hover:text-white transition-colors">{lib.title}</h4>
                </div>
                <p className="text-[10px] text-slate-400 leading-normal font-light">{lib.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Large Chat Terminal */}
        <div className="lg:col-span-2 glass-panel border border-emerald-500/30 rounded-3xl flex flex-col h-[520px] bg-[#040805]">
          {/* Header */}
          <div className="px-5 py-4 border-b border-emerald-500/20 flex items-center justify-between rounded-t-3xl bg-black/40">
            <div className="flex items-center gap-2.5">
              <Terminal className="w-4.5 h-4.5 text-emerald-400" />
              <span className="text-xs font-bold text-slate-200 font-mono">Inference Terminal Console</span>
            </div>
            
            <div className="flex items-center gap-2">
              {hasConnectedKey ? (
                <span className="text-[9px] font-mono font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-2 py-0.5 rounded-md flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>{aiProvider === 'gemini' ? `Gemini (${geminiModel})` : `ChatGPT (${openAiModel})`}</span>
                </span>
              ) : (
                <span className="text-[9px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 px-2 py-0.5 rounded-md">
                  Sandbox Assistant Mode
                </span>
              )}

              {activeProject && (
                <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-mono bg-emerald-950/40 border border-emerald-500/30 px-2.5 py-0.5 rounded-lg">
                  <span>Context: {activeProject.title}</span>
                </div>
              )}
            </div>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 font-mono text-xs leading-relaxed">
            {chatMessages.map((msg, i) => (
              <div key={i} className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.sender === 'ai' && (
                  <div className="w-6 h-6 rounded-md bg-emerald-950/60 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </div>
                )}
                <div className={`p-4.5 rounded-2xl max-w-[85%] border ${
                  msg.sender === 'user'
                    ? 'bg-gradient-to-r from-emerald-600 to-green-600 text-black font-bold border-emerald-400/40 rounded-tr-none shadow-md'
                    : 'bg-[#09120c] border-emerald-500/20 text-slate-200 rounded-tl-none whitespace-pre-wrap'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}

            {isSending && (
              <div className="flex gap-3 justify-start items-center text-slate-400 text-xs italic animate-pulse">
                <div className="w-6 h-6 rounded-md bg-emerald-950/60 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5 animate-bounce" />
                </div>
                <span>{aiProvider === 'gemini' ? 'Google Gemini' : 'ChatGPT'} is generating intelligent response...</span>
              </div>
            )}
          </div>

          {/* Form typing area */}
          <form onSubmit={handleSubmit} className="p-4 border-t border-emerald-500/20 flex gap-2.5 bg-[#040805]">
            <input 
              type="text" 
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={`Ask ${aiProvider === 'gemini' ? 'Google Gemini' : 'ChatGPT'} anything about your active project...`}
              className="flex-1 px-4 py-3 bg-black/40 border border-emerald-500/20 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400/40 font-mono"
            />
            <button 
              type="submit"
              disabled={isSending}
              className="btn-green-primary px-4 py-2 rounded-xl text-black font-bold transition-all flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.3)] disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>

      </div>
    </div>
  );
};

