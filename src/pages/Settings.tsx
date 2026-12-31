import React, { useState } from 'react';
import { Settings as SettingsIcon, Shield, Key, Eye, EyeOff, Save, CheckCircle, ShieldCheck, Sparkles, Trash2 } from 'lucide-react';
import { useProjects, type AIProvider } from '../context/ProjectContext';

export const Settings: React.FC = () => {
  const { 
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

  const [provider, setProvider] = useState<AIProvider>(aiProvider);
  const [openAiKey, setOpenAiKey] = useState(openAiApiKey);
  const [openAiMod, setOpenAiMod] = useState(openAiModel);
  const [geminiKey, setGeminiKey] = useState(geminiApiKey);
  const [geminiMod, setGeminiMod] = useState(geminiModel);

  const [showKey, setShowKey] = useState(false);
  const [temp, setTemp] = useState(0.7);
  const [saved, setSaved] = useState(false);

  const [user] = useState(() => {
    try {
      const u = localStorage.getItem('user');
      return u ? JSON.parse(u) : { name: 'John Doe', email: 'john.doe@company.com' };
    } catch {
      return { name: 'John Doe', email: 'john.doe@company.com' };
    }
  });

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('user', JSON.stringify({ name, email }));
    setAiProvider(provider);
    setOpenAiApiKey(openAiKey);
    setOpenAiModel(openAiMod);
    setGeminiApiKey(geminiKey);
    setGeminiModel(geminiMod);
    window.dispatchEvent(new Event('user-profile-updated'));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleDeleteKeys = () => {
    deleteApiKey();
    setOpenAiKey('');
    setGeminiKey('');
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Banner */}
      <div className="border-b border-emerald-500/20 pb-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-emerald-400" />
          <span>Workspace Settings</span>
        </h2>
        <p className="text-xs text-slate-400 font-light mt-0.5">Configure your credentials, select AI models, and adjust system preferences</p>
      </div>

      {saved && (
        <div className="p-3.5 rounded-2xl border border-emerald-500/30 bg-emerald-950/40 text-emerald-400 text-xs font-semibold flex items-center gap-2">
          <CheckCircle className="w-4 h-4" />
          <span>Configurations updated successfully!</span>
        </div>
      )}

      {/* Card Form */}
      <form onSubmit={handleSave} className="space-y-6">
        
        {/* Profile Card */}
        <div className="glass-panel p-6 rounded-3xl border border-emerald-500/20 space-y-4">
          <h3 className="font-bold text-sm text-slate-200 flex items-center gap-2">
            <Shield className="w-4.5 h-4.5 text-emerald-400" />
            <span>Developer Profile</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="font-semibold text-slate-400">Full Name</label>
              <input 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                className="glass-input w-full" 
              />
            </div>
            <div className="space-y-1.5">
              <label className="font-semibold text-slate-400">Workstation Email</label>
              <input 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                className="glass-input w-full" 
              />
            </div>
          </div>
        </div>

        <p className="text-sm text-slate-300">Profile edits apply to this browser. Optional AI keys are stored for this tab. Using an external provider sends your prompt and project context to that provider.</p>
        <div className="glass-panel p-6 rounded-3xl border border-emerald-500/20 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-sm text-slate-200 flex items-center gap-2">
              <Key className="w-4.5 h-4.5 text-emerald-400" />
              <span>AI Credentials & Key Management</span>
            </h3>

            {(openAiKey || geminiKey) && (
              <button
                type="button"
                onClick={handleDeleteKeys}
                className="px-3 py-1 bg-red-950/60 hover:bg-red-900 border border-red-500/30 text-red-400 font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <Trash2 size={13} />
                <span>Delete All API Keys</span>
              </button>
            )}
          </div>

          {/* Provider selector tabs */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setProvider('openai')}
              className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-2 ${
                provider === 'openai'
                  ? 'bg-emerald-950/60 text-emerald-400 border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                  : 'bg-black/30 text-slate-400 border-white/10 hover:text-white'
              }`}
            >
              <ShieldCheck size={14} />
              <span>OpenAI ChatGPT</span>
            </button>

            <button
              type="button"
              onClick={() => setProvider('gemini')}
              className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-2 ${
                provider === 'gemini'
                  ? 'bg-emerald-950/60 text-emerald-400 border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                  : 'bg-black/30 text-slate-400 border-white/10 hover:text-white'
              }`}
            >
              <Sparkles size={14} />
              <span>Google Gemini AI</span>
            </button>
          </div>

          {provider === 'openai' ? (
            <div className="space-y-1.5 text-xs">
              <label className="font-semibold text-slate-400">OpenAI Secret API Key</label>
              <div className="relative">
                <input 
                  type={showKey ? 'text' : 'password'} 
                  value={openAiKey}
                  onChange={(e) => setOpenAiKey(e.target.value)}
                  placeholder="sk-proj-... or your OpenAI secret API key"
                  className="glass-input w-full font-mono text-slate-300 pr-10"
                />
                <button 
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 cursor-pointer"
                >
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-1.5 text-xs">
              <label className="font-semibold text-slate-400">Google Gemini API Key</label>
              <div className="relative">
                <input 
                  type={showKey ? 'text' : 'password'} 
                  value={geminiKey}
                  onChange={(e) => setGeminiKey(e.target.value)}
                  placeholder="AIzaSy... (Gemini API key from Google AI Studio)"
                  className="glass-input w-full font-mono text-slate-300 pr-10"
                />
                <button 
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 cursor-pointer"
                >
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* LLM Model selector configuration */}
        <div className="glass-panel p-6 rounded-3xl border border-emerald-500/20 space-y-4">
          <h3 className="font-bold text-sm text-slate-200">AI Intelligence Core Configurations</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
            {provider === 'openai' ? (
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-400">ChatGPT Inference Model</label>
                <select 
                  value={openAiMod}
                  onChange={(e) => setOpenAiMod(e.target.value)}
                  className="glass-input w-full cursor-pointer font-mono"
                >
                  <option value="gpt-4o">OpenAI GPT-4o (Recommended)</option>
                  <option value="gpt-4o-mini">OpenAI GPT-4o Mini (Fast & Low Cost)</option>
                  <option value="gpt-4-turbo">OpenAI GPT-4 Turbo</option>
                  <option value="gpt-3.5-turbo">OpenAI GPT-3.5 Turbo</option>
                </select>
              </div>
            ) : (
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-400">Gemini Inference Model</label>
                <select 
                  value={geminiMod}
                  onChange={(e) => setGeminiMod(e.target.value)}
                  className="glass-input w-full cursor-pointer font-mono"
                >
                  <option value="gemini-3.6-flash">Gemini 3.6 Flash (Recommended - Super Fast)</option>
                  <option value="gemini-3.6-pro">Gemini 3.6 Pro (Deep Reasoning & Coding)</option>
                  <option value="gemini-2.0-flash">Gemini 2.0 Flash</option>
                  <option value="gemini-1.5-flash">Gemini 1.5 Flash (Legacy)</option>
                </select>
              </div>
            )}

            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-slate-400">
                <label className="font-semibold">Temperature</label>
                <span className="font-mono font-bold text-emerald-400">{temp}</span>
              </div>
              <input 
                type="range" 
                min={0}
                max={1}
                step={0.1}
                value={temp}
                onChange={(e) => setTemp(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-900 border border-emerald-500/20 rounded-lg appearance-none cursor-pointer accent-emerald-400"
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <button 
          type="submit"
          className="btn-green-primary flex items-center gap-2 px-5 py-3 text-black rounded-xl text-xs font-black transition-all shadow-[0_0_20px_rgba(16,185,129,0.4)] cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Save System Configurations</span>
        </button>

      </form>
    </div>
  );
};

