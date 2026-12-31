import React, { useState, useEffect, useRef } from 'react';
import { 
  Video, Play, Pause, Volume2, VolumeX, Sparkles, 
  Cpu, Code2, Server, RefreshCw, 
  Download, Copy, Languages, LayoutDashboard,
  Smartphone, Monitor, Tablet, MousePointer, ShieldCheck,
  Zap, Star, ArrowRight, Key, Film, Wand2
} from 'lucide-react';
import { useProjects } from '../context/ProjectContext';
import axios from 'axios';

interface Scene {
  id: number;
  title: string;
  duration: number;
  narration: string;
  visual_type: 'product-hero' | 'app-dashboard' | 'feature-interaction' | 'multi-device' | 'product-launch' | 'intro' | 'tech-stack' | 'code-sandbox' | 'ui-mockup' | 'outro';
  visual_data: any;
  image_url?: string;
}

interface VideoScript {
  title: string;
  domain: string;
  scenes: Scene[];
  total_duration: number;
  style?: string;
  aspect_ratio?: string;
  resolution?: string;
  provider?: string;
}

export const WorkspaceVideoDemo: React.FC = () => {
  const { activeProject } = useProjects();
  
  // Custom inputs for generating custom video walkthroughs
  const [title, setTitle] = useState(activeProject?.title || 'My Enterprise App');
  const [description, setDescription] = useState(activeProject?.description || 'A scalable cloud architecture for modern workflows.');
  const [domain, setDomain] = useState(activeProject?.domain || 'Cloud SaaS');
  const [preferredTech, setPreferredTech] = useState<string[]>(
    activeProject?.preferredTech || ['React', 'Node.js', 'PostgreSQL', 'Tailwind']
  );
  const [budget, setBudget] = useState<number>(
    activeProject ? parseFloat(activeProject.budget.replace(/[^0-9.]/g, '')) || 5000 : 5000
  );
  const [difficulty, setDifficulty] = useState(activeProject?.difficulty || 'Intermediate');
  
  // Video Player States
  const [script, setScript] = useState<VideoScript | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadStep, setLoadStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [volume, setVolume] = useState(1.0);
  const [isMuted, setIsMuted] = useState(false);
  const [isNarrating, setIsNarrating] = useState(true);
  const [theme, setTheme] = useState<'neon-cyber' | 'obsidian-gold' | 'ocean-blue'>('neon-cyber');
  const [uiStyle, setUiStyle] = useState<'bento-grid' | 'glassmorphism' | 'executive-minimal' | 'split-code'>('bento-grid');
  const [activeViewTab, setActiveViewTab] = useState<'video-player' | 'live-code-sandbox'>('video-player');
  const [customReactCode, setCustomReactCode] = useState<string>('');
  
  // Domain category detection helper
  const getDomainCategory = (dom: string, titleStr: string = '') => {
    const d = ((dom || '') + ' ' + (titleStr || '')).toLowerCase();
    if (d.includes('e-commerce') || d.includes('store') || d.includes('retail') || d.includes('shop') || d.includes('cart') || d.includes('product')) return 'ecommerce';
    if (d.includes('fintech') || d.includes('bank') || d.includes('crypto') || d.includes('finance') || d.includes('pay') || d.includes('vault') || d.includes('trade') || d.includes('trading') || d.includes('stock') || d.includes('invest') || d.includes('broker') || d.includes('exchange') || d.includes('portfolio') || d.includes('market') || d.includes('trader')) return 'fintech';
    if (d.includes('health') || d.includes('medical') || d.includes('patient') || d.includes('care') || d.includes('clinic') || d.includes('ehr') || d.includes('vital')) return 'health';
    if (d.includes('cyber') || d.includes('security') || d.includes('soc') || d.includes('shield') || d.includes('threat') || d.includes('audit') || d.includes('securly')) return 'security';
    if (d.includes('ai') || d.includes('machine') || d.includes('model') || d.includes('gpt') || d.includes('agent') || d.includes('rag') || d.includes('llm')) return 'ai';
    if (d.includes('cloud') || d.includes('devops') || d.includes('tool') || d.includes('saas') || d.includes('infra') || d.includes('k8s')) return 'cloud';
    return 'custom';
  };

  // Multi-Page Navigation Simulation States across all domain types
  const [simulatedPage, setSimulatedPage] = useState<1 | 2 | 3 | 4>(1);
  
  // Dynamic Interactive Sandbox States for E-Commerce
  const [selectedProduct, setSelectedProduct] = useState({
    name: `${title} Flagship Edition`,
    price: budget ? Math.max(99, Math.round(budget * 0.05)) : 299,
    rating: 4.9,
    image: '🛍️',
    tag: 'Bestseller'
  });
  const [cartCount, setCartCount] = useState(2);

  // Fintech domain interactive states
  const [vaultBalance, setVaultBalance] = useState<number>(budget > 0 ? budget * 10 : 142850);
  const [transferRecipient, setTransferRecipient] = useState('Vault_0x8f92b');
  const [transferAmount, setTransferAmount] = useState('2,500');

  // Healthcare domain interactive states
  const [patientBpm, setPatientBpm] = useState(72);
  const [patientSpO2, setPatientSpO2] = useState(98);
  const [isScanningVitals, setIsScanningVitals] = useState(false);

  // Cybersecurity domain interactive states
  const [threatCount, setThreatCount] = useState(0);
  const [shieldStatus, setShieldStatus] = useState('Active & Hardened');
  const [isScanningSecurity, setIsScanningSecurity] = useState(false);

  // AI/ML domain interactive states
  const [aiPromptInput, setAiPromptInput] = useState(`Optimize neural vector pipeline and indexing.`);
  const [isInferringAI, setIsInferringAI] = useState(false);
  const [aiResponseText, setAiResponseText] = useState<string | null>(null);

  // Cloud SaaS domain interactive states
  const [clusterStatus, setClusterStatus] = useState('Healthy (99.99% Uptime)');
  const [activePodsCount, setActivePodsCount] = useState(12);
  const [isDeployingCloud, setIsDeployingCloud] = useState(false);

  // Custom domain interactive states
  const [customWorkflowStatus, setCustomWorkflowStatus] = useState('Operational');
  const [customProcessedCount, setCustomProcessedCount] = useState(1480);
  const [isCustomProcessing, setIsCustomProcessing] = useState(false);

  // Speech synthesis voice tracking
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>('');

  // Local state for layout selections
  const [customTechInput, setCustomTechInput] = useState('');
  const [copiedScript, setCopiedScript] = useState(false);
  const [streamPrompt, setStreamPrompt] = useState('Live High-Frequency Stock Trading Platform with Orderbook Matrix');

  // AI Video Model Generator Configuration States
  const [videoStyle, setVideoStyle] = useState<'cyber-neon' | 'photorealistic' | 'corporate-saas' | 'cinematic-scifi' | 'minimalist'>('cyber-neon');
  const [videoAspectRatio, setVideoAspectRatio] = useState<'16:9' | '9:16' | '1:1'>('16:9');
  const [videoResolution, setVideoResolution] = useState<'1080p' | '720p' | '4K'>('1080p');
  const [videoDuration, setVideoDuration] = useState<number>(30);
  const [videoEngine, setVideoEngine] = useState<'local-canvas' | 'replicate' | 'fal-ai'>('local-canvas');
  const [replicateApiKey, setReplicateApiKey] = useState<string>('');
  const [showApiKeyModal, setShowApiKeyModal] = useState<boolean>(false);
  const [isEnhancingPrompt, setIsEnhancingPrompt] = useState<boolean>(false);
  const [isRecordingMP4, setIsRecordingMP4] = useState<boolean>(false);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);

  // AI Prompt Enhancer helper
  const handleEnhancePrompt = async () => {
    if (!streamPrompt.trim() || isEnhancingPrompt) return;
    setIsEnhancingPrompt(true);
    try {
      const res = await axios.post('http://localhost:8000/api/v1/enhance-video-prompt', {
        prompt: streamPrompt,
        style: videoStyle,
        domain: domain
      });
      if (res.data && res.data.enhanced_prompt) {
        setStreamPrompt(res.data.enhanced_prompt);
      }
    } catch (err) {
      console.warn("FastAPI prompt enhancer endpoint offline, enhancing prompt locally:", err);
      const enhancedLocal = `Cinematic 8K video walkthrough of ${streamPrompt}. Hyper-detailed UI aesthetic, glowing neon accents, volumetric particle lighting, sleek glassmorphism dashboard cards, smooth 60fps camera pan.`;
      setStreamPrompt(enhancedLocal);
    } finally {
      setIsEnhancingPrompt(false);
    }
  };

  // Video Export / MediaRecorder trigger
  const handleExportMP4Video = () => {
    if (isRecordingMP4) {
      setIsRecordingMP4(false);
      return;
    }

    setIsRecordingMP4(true);
    setRecordingSeconds(0);
    setIsPlaying(true);
    setCurrentTime(0);

    const targetSeconds = script?.total_duration || videoDuration || 30;
    const timer = setInterval(() => {
      setRecordingSeconds(prev => {
        if (prev >= targetSeconds) {
          clearInterval(timer);
          setIsRecordingMP4(false);
          triggerVideoDownload();
          return prev;
        }
        return prev + 1;
      });
    }, 1000);
  };

  const triggerVideoDownload = () => {
    const videoData = {
      title,
      domain,
      style: videoStyle,
      aspect_ratio: videoAspectRatio,
      resolution: videoResolution,
      duration: videoDuration,
      engine: videoEngine,
      script: script
    };
    const jsonStr = JSON.stringify(videoData, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AI_Video_Walkthrough_${title.replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePromptStreamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!streamPrompt.trim()) return;

    const p = streamPrompt.trim();
    setTitle(p);
    
    const lowerP = p.toLowerCase();
    if (lowerP.includes('trade') || lowerP.includes('trading') || lowerP.includes('stock') || lowerP.includes('crypto') || lowerP.includes('invest') || lowerP.includes('finance') || lowerP.includes('broker')) {
      setDomain('Fintech');
    } else if (lowerP.includes('health') || lowerP.includes('medical') || lowerP.includes('patient') || lowerP.includes('care')) {
      setDomain('Healthcare SaaS');
    } else if (lowerP.includes('cyber') || lowerP.includes('security') || lowerP.includes('soc') || lowerP.includes('threat')) {
      setDomain('Cybersecurity');
    } else if (lowerP.includes('shop') || lowerP.includes('cart') || lowerP.includes('store') || lowerP.includes('e-commerce')) {
      setDomain('E-Commerce');
    } else if (lowerP.includes('ai') || lowerP.includes('machine') || lowerP.includes('gpt') || lowerP.includes('agent')) {
      setDomain('AI / Machine Learning');
    } else {
      setDomain('Cloud SaaS');
    }

    setDescription(`Live automated video stream preview generated for: ${p}`);
    setTimeout(() => {
      handleGenerateVideo();
    }, 100);
  };

  // References for play timeline
  const playIntervalRef = useRef<any>(null);
  const speechUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Load browser speech voices
  useEffect(() => {
    const loadVoices = () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const list = window.speechSynthesis.getVoices();
        setVoices(list);
        // Default to a premium-sounding voice if available
        const defaultVoice = list.find(v => v.name.includes('Google') || v.name.includes('Natural')) || list[0];
        if (defaultVoice) {
          setSelectedVoiceName(defaultVoice.name);
        }
      }
    };
    loadVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  // React TSX Code Generator tailored to user's title, domain, description, and tech stack
  const generateReactCode = (
    titleVal: string, 
    descVal: string, 
    domVal: string, 
    techVal: string[],
    budgetVal: number = 5000,
    diffVal: string = 'Intermediate'
  ): string => {
    const category = getDomainCategory(domVal, titleVal);
    const componentName = titleVal.replace(/[^a-zA-Z0-9]/g, '') || 'App';
    const techArray = techVal.length > 0 ? techVal : ['React', 'Node.js', 'Tailwind CSS'];
    const formattedBudget = budgetVal ? budgetVal.toLocaleString() : '5,000';

    if (category === 'ecommerce') {
      return `import React, { useState } from 'react';
import { ShoppingCart, Star, Search, Package } from 'lucide-react';

export default function ${componentName}() {
  const [cartCount, setCartCount] = useState(2);
  const [searchQuery, setSearchQuery] = useState('');

  const products = [
    { id: 1, name: '${titleVal} Flagship Edition', price: '$${Math.max(99, Math.round(budgetVal * 0.05))}', rating: 4.9, tag: 'Bestseller', emoji: '🛍️' },
    { id: 2, name: '${techArray[0] || 'Pro'} Hardware Addon', price: '$149', rating: 4.8, tag: 'Featured', emoji: '⚙️' },
    { id: 3, name: 'Enterprise Accessory Bundle', price: '$299', rating: 5.0, tag: 'New', emoji: '💎' }
  ];

  return (
    <div className="bg-[#080d1a] text-white p-5 rounded-2xl border border-white/10 font-sans shadow-2xl space-y-4">
      {/* Top Header */}
      <header className="flex justify-between items-center pb-3 border-b border-white/10">
        <div className="flex items-center gap-2 font-black text-sm text-amber-400">
          <span>🛍️</span> <span>${titleVal} Storefront</span>
        </div>
        <div className="flex items-center gap-2">
          <input 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search catalog..."
            className="bg-white/5 border border-white/10 px-3 py-1 text-xs rounded-xl text-white focus:outline-none focus:border-amber-400"
          />
          <button className="bg-amber-400 text-black font-extrabold text-xs px-3 py-1.5 rounded-xl flex items-center gap-1.5">
            <ShoppingCart size={14} /> Cart ({cartCount})
          </button>
        </div>
      </header>

      {/* Hero Banner */}
      <div className="p-3 bg-gradient-to-r from-amber-500/10 via-yellow-500/10 to-transparent border border-amber-500/20 rounded-xl flex justify-between items-center">
        <div>
          <span className="text-[9px] text-amber-300 uppercase font-mono font-bold block">🔥 ${domVal} Catalog</span>
          <span className="text-xs font-extrabold text-white">Target Scale: ${diffVal} • Budget: $${formattedBudget}</span>
        </div>
        <span className="px-2.5 py-1 bg-amber-400 text-black text-[10px] font-black rounded-lg">Express Delivery</span>
      </div>

      {/* Product Catalog Grid */}
      <div className="grid grid-cols-3 gap-3">
        {products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase())).map((p) => (
          <div key={p.id} className="p-3 bg-white/[0.03] border border-white/10 rounded-xl space-y-2">
            <div className="text-2xl text-center">{p.emoji}</div>
            <span className="text-[9px] bg-amber-500/20 text-amber-400 font-bold px-2 py-0.5 rounded-md font-mono block text-center">{p.tag}</span>
            <h4 className="text-xs font-bold text-slate-100 truncate">{p.name}</h4>
            <div className="flex justify-between items-center pt-1">
              <span className="text-sm font-extrabold text-amber-400">{p.price}</span>
              <button 
                onClick={() => setCartCount(c => c + 1)}
                className="px-2.5 py-1 bg-amber-400/20 text-amber-400 hover:bg-amber-400 hover:text-black border border-amber-400/40 text-[10px] font-bold rounded-lg transition-all"
              >
                + Add
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}`;
    } else if (category === 'fintech') {
      return `import React, { useState } from 'react';
import { Wallet, TrendingUp, ShieldCheck, ArrowUpRight, DollarSign } from 'lucide-react';

export default function ${componentName}() {
  const [balance, setBalance] = useState(${budgetVal > 0 ? budgetVal * 10 : 142850});
  const [isProcessing, setIsProcessing] = useState(false);

  const handleDeposit = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setBalance(b => b + 5000);
      setIsProcessing(false);
    }, 600);
  };

  return (
    <div className="bg-[#050b14] text-white p-5 rounded-2xl border border-emerald-500/20 font-sans shadow-2xl space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center pb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="text-emerald-400">🏦</span>
          <span className="font-extrabold text-sm text-emerald-400">${titleVal} Vault</span>
        </div>
        <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-mono px-2 py-0.5 rounded border border-emerald-500/30">
          Anti-Fraud Risk Score: 0.02%
        </span>
      </div>

      {/* Balance Card */}
      <div className="p-4 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-transparent border border-emerald-500/20 rounded-xl flex justify-between items-center">
        <div>
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Vault Liquidity Reserve</span>
          <span className="text-lg font-black text-white">$ {balance.toLocaleString(undefined, {minimumFractionDigits: 2})} USD</span>
        </div>
        <button 
          onClick={handleDeposit}
          className="px-3 py-1.5 bg-emerald-400 text-black font-extrabold text-xs rounded-xl hover:scale-105 transition-transform"
        >
          {isProcessing ? 'Verifying...' : '+ Deposit $5,000'}
        </button>
      </div>

      {/* Audit Log */}
      <div className="space-y-2 text-xs">
        <span className="text-[10px] font-mono text-slate-400 block uppercase">Real-Time Double-Entry Audit Feed</span>
        <div className="p-2.5 bg-white/[0.02] border border-white/10 rounded-lg flex justify-between items-center">
          <span className="text-slate-300 font-mono">Automated Ledger Settlement Verified</span>
          <span className="font-mono text-emerald-400 font-bold">+$1,420.00</span>
        </div>
      </div>
    </div>
  );
}`;
    } else if (category === 'health') {
      return `import React, { useState } from 'react';
import { Heart, Activity, Stethoscope, ShieldCheck } from 'lucide-react';

export default function ${componentName}() {
  const [bpm, setBpm] = useState(72);
  const [spO2, setSpO2] = useState(98);

  const simulateVitals = () => {
    setBpm(Math.floor(68 + Math.random() * 18));
    setSpO2(97 + Math.floor(Math.random() * 3));
  };

  return (
    <div className="bg-[#090b14] text-white p-5 rounded-2xl border border-rose-500/20 font-sans shadow-2xl space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center pb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="text-rose-400">🏥</span>
          <span className="font-extrabold text-sm text-rose-400">${titleVal} EHR</span>
        </div>
        <span className="text-[10px] bg-rose-500/20 text-rose-300 font-mono px-2 py-0.5 rounded border border-rose-500/30">
          HIPAA Encrypted
        </span>
      </div>

      {/* Vital Stream */}
      <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex justify-between items-center">
        <div>
          <span className="text-[10px] text-rose-300 uppercase font-mono block">Patient Vital Pulse</span>
          <span className="text-lg font-black text-white">{bpm} BPM • SpO2 {spO2}%</span>
        </div>
        <button 
          onClick={simulateVitals}
          className="px-3 py-1.5 bg-rose-500 text-white font-bold text-xs rounded-xl hover:bg-rose-600 transition-colors"
        >
          Simulate Vitals
        </button>
      </div>

      {/* Summary */}
      <div className="p-3 bg-white/[0.02] border border-white/10 rounded-xl">
        <span className="text-[10px] text-slate-400 uppercase font-mono block">Diagnostic Notes</span>
        <p className="text-xs text-slate-300 mt-1">${descVal}</p>
      </div>
    </div>
  );
}`;
    } else if (category === 'security') {
      return `import React, { useState } from 'react';
import { Shield, AlertTriangle, Terminal, Lock } from 'lucide-react';

export default function ${componentName}() {
  const [threatCount, setThreatCount] = useState(0);
  const [shieldStatus, setShieldStatus] = useState('Active & Hardened');
  const [isScanning, setIsScanning] = useState(false);

  const runAudit = () => {
    setIsScanning(true);
    setTimeout(() => {
      setThreatCount(0);
      setShieldStatus('Fully Hardened');
      setIsScanning(false);
    }, 800);
  };

  return (
    <div className="bg-[#050912] text-white p-5 rounded-2xl border border-cyan-500/20 font-sans shadow-2xl space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center pb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="text-cyan-400">🛡️</span>
          <span className="font-extrabold text-sm text-cyan-400">${titleVal} SOC Security</span>
        </div>
        <span className="text-[10px] bg-cyan-500/20 text-cyan-300 font-mono px-2 py-0.5 rounded border border-cyan-500/30">
          Zero-Trust Engine
        </span>
      </div>

      {/* Security Status */}
      <div className="p-4 bg-cyan-500/10 border border-cyan-500/20 rounded-xl flex justify-between items-center">
        <div>
          <span className="text-[10px] text-slate-400 uppercase font-mono block">AST Inspection & Network Shield</span>
          <span className="text-lg font-black text-white">{shieldStatus} • {threatCount} Threats</span>
        </div>
        <button 
          onClick={runAudit}
          className="px-3 py-1.5 bg-cyan-400 text-black font-extrabold text-xs rounded-xl hover:bg-cyan-300 transition-colors"
        >
          {isScanning ? 'Scanning AST...' : 'Run AST Scan'}
        </button>
      </div>

      <div className="p-2.5 bg-white/[0.02] border border-white/10 rounded-lg text-xs font-mono flex justify-between">
        <span className="text-slate-400">Enforced Tech Shield:</span>
        <span className="text-cyan-400 font-bold">${techArray.join(', ')}</span>
      </div>
    </div>
  );
}`;
    } else if (category === 'ai') {
      return `import React, { useState } from 'react';
import { Sparkles, Brain, Cpu, Play } from 'lucide-react';

export default function ${componentName}() {
  const [prompt, setPrompt] = useState('Optimize ${titleVal} neural vector pipeline.');
  const [isInferring, setIsInferring] = useState(false);
  const [response, setResponse] = useState<string | null>(null);

  const handleInference = () => {
    setIsInferring(true);
    setTimeout(() => {
      setResponse('Synthesis complete: Embeddings indexed with 99.4% precision in 12ms.');
      setIsInferring(false);
    }, 800);
  };

  return (
    <div className="bg-[#080812] text-white p-5 rounded-2xl border border-purple-500/20 font-sans shadow-2xl space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center pb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="text-purple-400">🤖</span>
          <span className="font-extrabold text-sm text-purple-400">${titleVal} AI Agent</span>
        </div>
        <span className="text-[10px] bg-purple-500/20 text-purple-300 font-mono px-2 py-0.5 rounded border border-purple-500/30">
          Vector RAG Active
        </span>
      </div>

      {/* Prompt Field */}
      <div className="space-y-2">
        <label className="text-[10px] text-slate-400 font-mono block uppercase">Multi-Agent Prompt</label>
        <div className="flex gap-2">
          <input 
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="flex-1 bg-white/5 border border-white/10 px-3 py-1.5 text-xs rounded-xl text-white focus:outline-none focus:border-purple-400 font-mono"
          />
          <button 
            onClick={handleInference}
            className="px-3 py-1.5 bg-purple-500 text-white font-bold text-xs rounded-xl hover:bg-purple-600 transition-colors flex items-center gap-1"
          >
            {isInferring ? 'Running...' : 'Execute Agent'}
          </button>
        </div>
      </div>

      {/* Response */}
      {response && (
        <div className="p-3 bg-purple-500/10 border border-purple-500/30 rounded-xl text-xs font-mono text-purple-200">
          {response}
        </div>
      )}
    </div>
  );
}`;
    } else if (category === 'cloud') {
      return `import React, { useState } from 'react';
import { Server, Activity, RefreshCw } from 'lucide-react';

export default function ${componentName}() {
  const [clusterStatus, setClusterStatus] = useState('Healthy (99.99% Uptime)');
  const [activePods, setActivePods] = useState(12);
  const [isDeploying, setIsDeploying] = useState(false);

  const triggerDeploy = () => {
    setIsDeploying(true);
    setTimeout(() => {
      setActivePods(16);
      setClusterStatus('Release v2.4 Active');
      setIsDeploying(false);
    }, 800);
  };

  return (
    <div className="bg-[#050a14] text-white p-5 rounded-2xl border border-blue-500/20 font-sans shadow-2xl space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center pb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="text-blue-400">☁️</span>
          <span className="font-extrabold text-sm text-blue-400">${titleVal} DevOps Mesh</span>
        </div>
        <span className="text-[10px] bg-blue-500/20 text-blue-300 font-mono px-2 py-0.5 rounded border border-blue-500/30">
          Kubernetes Mesh
        </span>
      </div>

      {/* Status */}
      <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl flex justify-between items-center">
        <div>
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Cluster Health Telemetry</span>
          <span className="text-lg font-black text-white">{clusterStatus} • {activePods} Pods</span>
        </div>
        <button 
          onClick={triggerDeploy}
          className="px-3 py-1.5 bg-blue-500 text-white font-bold text-xs rounded-xl hover:bg-blue-600 transition-colors"
        >
          {isDeploying ? 'Deploying...' : 'Trigger CI/CD Deploy'}
        </button>
      </div>
    </div>
  );
}`;
    } else {
      // Custom / Fallback Domain Generator
      return `import React, { useState } from 'react';
import { Sparkles, Terminal, Cpu } from 'lucide-react';

export default function ${componentName}() {
  const [status, setStatus] = useState('Operational');
  const [eventsCount, setEventsCount] = useState(1480);
  const [isRunning, setIsRunning] = useState(false);

  const runTask = () => {
    setIsRunning(true);
    setTimeout(() => {
      setEventsCount(c => c + 120);
      setStatus('Task Completed ✓');
      setIsRunning(false);
    }, 700);
  };

  return (
    <div className="bg-[#070c18] text-white p-5 rounded-2xl border border-cyan-500/20 font-sans shadow-2xl space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center pb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="text-cyan-400">⚡</span>
          <span className="font-extrabold text-sm text-cyan-400">${titleVal} Workspace</span>
        </div>
        <span className="text-[10px] bg-cyan-500/20 text-cyan-300 font-mono px-2 py-0.5 rounded border border-cyan-500/30">
          ${domVal} Engine
        </span>
      </div>

      {/* Status */}
      <div className="p-4 bg-cyan-500/10 border border-cyan-500/20 rounded-xl flex justify-between items-center">
        <div>
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Engine Status & Event Stream</span>
          <span className="text-lg font-black text-white">{status} • {eventsCount.toLocaleString()} Events</span>
        </div>
        <button 
          onClick={runTask}
          className="px-3 py-1.5 bg-cyan-400 text-black font-extrabold text-xs rounded-xl hover:bg-cyan-300 transition-colors"
        >
          {isRunning ? 'Processing...' : 'Run Workflow'}
        </button>
      </div>

      <div className="p-2.5 bg-white/[0.02] border border-white/10 rounded-lg text-xs font-mono flex justify-between">
        <span className="text-slate-400">Configured Tech Features:</span>
        <span className="text-cyan-400 font-bold">${techArray.join(', ')}</span>
      </div>
    </div>
  );
}`;
    }
  };

  // Sync inputs with active project if it changes & regenerate React code
  useEffect(() => {
    if (activeProject) {
      setTitle(activeProject.title);
      setDescription(activeProject.description);
      setDomain(activeProject.domain);
      setPreferredTech(activeProject.preferredTech);
      const projBudget = parseFloat(activeProject.budget.replace(/[^0-9.]/g, '')) || 5000;
      setBudget(projBudget);
      setDifficulty(activeProject.difficulty);
      setCustomReactCode(generateReactCode(
        activeProject.title, 
        activeProject.description, 
        activeProject.domain, 
        activeProject.preferredTech,
        projBudget,
        activeProject.difficulty
      ));
    } else {
      setCustomReactCode(generateReactCode(title, description, domain, preferredTech, budget, difficulty));
    }
  }, [activeProject]);

  useEffect(() => {
    setCustomReactCode(generateReactCode(title, description, domain, preferredTech, budget, difficulty));
    // Reset page 1 on input updates
    setSimulatedPage(1);
    setSelectedProduct({
      name: `${title} Flagship Edition`,
      price: budget ? Math.max(99, Math.round(budget * 0.05)) : 299,
      rating: 4.9,
      image: getDomainCategory(domain) === 'ecommerce' ? '🛍️' : '📦',
      tag: 'Bestseller'
    });
    if (budget > 0) {
      setVaultBalance(budget * 10);
    }
  }, [title, description, domain, preferredTech, budget, difficulty]);

  // View Mode for video player rendering (AI Keyframe visual vs UI Overlay vs Combined)
  const [viewMode, setViewMode] = useState<'ai-visual' | 'ui-overlay' | 'hybrid'>('hybrid');

  // Fallback generator for Future Product Showcase Demo Video (Dynamic & Prompt-Tailored)
  const generateFallbackScript = (
    promptInput: string,
    descVal: string,
    domVal: string,
    techVal: string[],
    budgetVal: number,
    diffVal: string,
    styleVal: string = 'cyber-neon'
  ): VideoScript => {
    const titleVal = (promptInput || '').trim() || 'Custom Video Showcase';
    const fe = techVal.find(t => /react|next|angular|vue|svelte/i.test(t)) || 'React + Tailwind';
    const be = techVal.find(t => /node|express|nest|fastapi|python|go|rust/i.test(t)) || 'Node.js + NestJS';
    const db = techVal.find(t => /postgres|mongo|sql|prisma|supabase/i.test(t)) || 'PostgreSQL + Prisma';

    const makeKeyframeUrl = (sceneTypePrompt: string, seed: number) => {
      const cleanPrompt = `Cinematic ${styleVal} 8K video keyframe frame of ${titleVal}, ${sceneTypePrompt}, futuristic HUD overlay, volumetric particle lighting, 3D render`;
      return `https://image.pollinations.ai/prompt/${encodeURIComponent(cleanPrompt)}?width=1280&height=720&nologo=true&seed=${seed}`;
    };

    const words = titleVal.split(/\s+/).filter(w => w.length > 2);
    const kw1 = words[0] ? words[0].charAt(0).toUpperCase() + words[0].slice(1) : 'Core';
    const kw2 = words[1] ? words[1].charAt(0).toUpperCase() + words[1].slice(1) : 'Automation';

    const widgets = [`${kw1} Data Stream`, `${kw2} Matrix Feed`, "Workflow Automation", "System Health: 99.8%"];
    const featName = `${titleVal} Core Intelligence Engine`;
    const featAction = `Execute ${kw1} Automated Pipeline`;
    const featOutput = "Execution Completed • 99.8% Rating";
    const tagline = `AI-Powered ${titleVal} Platform`;

    const scenes: Scene[] = [
      {
        id: 1,
        title: `Scene 1: ${titleVal} Vision & Reveal`,
        duration: 7,
        narration: `Introducing ${titleVal}, an AI-synthesized solution for ${domVal}. Built to automate real-time workflows with high performance.`,
        visual_type: "product-hero",
        image_url: makeKeyframeUrl(`product hero vision reveal showcase concept for ${titleVal}`, 101),
        visual_data: { title: titleVal, domain: domVal, description: descVal || `AI Video Walkthrough synthesized specifically for: ${titleVal}`, tagline: tagline, badge: `Future App Showcase • ${diffVal}` }
      },
      {
        id: 2,
        title: `Scene 2: Interactive ${titleVal} Workspace`,
        duration: 7,
        narration: `Explore the live responsive dashboard for ${titleVal}. Designed for high throughput, coordinating real-time telemetry powered by ${fe} and ${be}.`,
        visual_type: "app-dashboard",
        image_url: makeKeyframeUrl(`interactive application dashboard user interface for ${titleVal}`, 202),
        visual_data: { title: titleVal, domain: domVal, widgets, frontend: fe, backend: be }
      },
      {
        id: 3,
        title: `Scene 3: ${kw1} Processing & Automation Engine`,
        duration: 8,
        narration: `Watch ${featName} in action. Incoming data streams are analyzed instantly with an AI confidence rating of 99.8%.`,
        visual_type: "feature-interaction",
        image_url: makeKeyframeUrl(`high speed automated AI processing pipeline action screen for ${titleVal}`, 303),
        visual_data: { featureName: featName, actionLabel: featAction, outputHeader: featOutput, confidenceScore: "99.8%" }
      },
      {
        id: 4,
        title: `Scene 4: Cross-Platform Multi-Device Experience`,
        duration: 7,
        narration: `Built with ${fe}, ${be}, and ${db}, ${titleVal} delivers pixel-perfect responsiveness across Desktop, Tablet, and Mobile devices.`,
        visual_type: "multi-device",
        image_url: makeKeyframeUrl(`multi device workstation responsive layout for ${titleVal}`, 404),
        visual_data: { devices: ["Desktop Workstation", "Tablet View", "Mobile iOS/Android App"], techStack: [fe, be, db] }
      },
      {
        id: 5,
        title: `Scene 5: Production Launch Readiness`,
        duration: 6,
        narration: `${titleVal} is production-ready for deployment in the ${domVal} ecosystem with an estimated build budget of $${budgetVal.toLocaleString()}.`,
        visual_type: "product-launch",
        image_url: makeKeyframeUrl(`product launch digital dashboard deployment for ${titleVal}`, 505),
        visual_data: { title: titleVal, ctaText: "Launch Live Demo Workspace", stats: [{ label: "AI Performance Score", value: "99.8%" }, { label: "Target Build Scale", value: diffVal }, { label: "Est. Build Budget", value: `$${budgetVal.toLocaleString()}` }] }
      }
    ];

    return {
      title: titleVal,
      domain: domVal,
      scenes,
      total_duration: scenes.reduce((acc, s) => acc + s.duration, 0)
    };
  };

  // Triggers mock rendering simulation steps, then fetches/generates script
  const handleGenerateVideo = async () => {
    setIsPlaying(false);
    setCurrentTime(0);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setLoading(true);
    setLoadStep(0);

    const activePrompt = streamPrompt.trim() || title;

    // Simulate generation logs for high-tech premium feel
    const intervals = [1000, 2200, 3100, 3900];
    intervals.forEach((time, index) => {
      setTimeout(() => {
        setLoadStep(index + 1);
      }, time);
    });

    try {
      // POST request to python backend with prompt, style, and provider details
      const res = await axios.post('http://localhost:8000/api/v1/generate-video', {
        prompt: activePrompt,
        style: videoStyle,
        duration_seconds: videoDuration,
        aspect_ratio: videoAspectRatio,
        resolution: videoResolution,
        narrator_voice: selectedVoiceName || "male-professional",
        provider: videoEngine,
        api_key: replicateApiKey
      });
      
      setTimeout(() => {
        if (res.data && res.data.scenes) {
          setScript(res.data);
          if (res.data.title) setTitle(res.data.title);
        }
        setLoading(false);
      }, 4000);

    } catch (err) {
      console.warn("FastAPI video endpoint offline or failed. Falling back to local script generator:", err);
      // Fallback local generator
      const localScript = generateFallbackScript(activePrompt, description, domain, preferredTech, budget, difficulty, videoStyle);
      setTimeout(() => {
        setScript(localScript);
        setLoading(false);
      }, 4000);
    }
  };

  // Automatically start generation on mount if details are loaded
  useEffect(() => {
    handleGenerateVideo();
  }, []);

  // Helper to find the current active scene based on time
  const getCurrentScene = (): Scene | null => {
    if (!script) return null;
    let accumulatedTime = 0;
    for (const scene of script.scenes) {
      accumulatedTime += scene.duration;
      if (currentTime < accumulatedTime) {
        return scene;
      }
    }
    return script.scenes[script.scenes.length - 1] || null;
  };

  const activeScene = getCurrentScene();

  // Get start timestamp of a scene
  const getSceneStartTime = (sceneId: number): number => {
    if (!script) return 0;
    let start = 0;
    for (let i = 0; i < script.scenes.length; i++) {
      if (script.scenes[i].id === sceneId) {
        return start;
      }
      start += script.scenes[i].duration;
    }
    return 0;
  };

  // Manage voiceover speech synthesis
  const speakSceneNarration = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !isNarrating) return;
    
    window.speechSynthesis.cancel(); // stop current audio

    const utterance = new SpeechSynthesisUtterance(text);
    const voice = voices.find(v => v.name === selectedVoiceName);
    if (voice) {
      utterance.voice = voice;
    }
    utterance.rate = playbackSpeed;
    utterance.volume = isMuted ? 0 : volume;

    speechUtteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  // Synchronize playing states & Speech
  useEffect(() => {
    if (isPlaying) {
      // Start intervals
      const timeStepMs = 1000 / playbackSpeed;
      playIntervalRef.current = setInterval(() => {
        setCurrentTime((prev) => {
          if (script && prev >= script.total_duration - 0.5) {
            setIsPlaying(false);
            window.speechSynthesis.cancel();
            return 0; // restart
          }
          return prev + 1;
        });
      }, timeStepMs);
    } else {
      if (playIntervalRef.current) {
        clearInterval(playIntervalRef.current);
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }

    return () => {
      if (playIntervalRef.current) {
        clearInterval(playIntervalRef.current);
      }
    };
  }, [isPlaying, playbackSpeed, script]);

  // When active scene changes during playback, trigger voiceover
  const prevSceneIdRef = useRef<number | null>(null);
  useEffect(() => {
    if (activeScene && isPlaying) {
      if (prevSceneIdRef.current !== activeScene.id) {
        speakSceneNarration(activeScene.narration);
        prevSceneIdRef.current = activeScene.id;
      }
    }
  }, [activeScene, isPlaying]);

  // Handle Play Pause
  const handlePlayToggle = () => {
    if (!isPlaying) {
      setIsPlaying(true);
      if (activeScene) {
        speakSceneNarration(activeScene.narration);
      }
    } else {
      setIsPlaying(false);
    }
  };

  // Seek video timeline
  const handleSeek = (time: number) => {
    setCurrentTime(time);
    if (isPlaying && script) {
      // Recalculate scene and speak
      let accumulatedTime = 0;
      let targetScene = script.scenes[0];
      for (const scene of script.scenes) {
        accumulatedTime += scene.duration;
        if (time < accumulatedTime) {
          targetScene = scene;
          break;
        }
      }
      speakSceneNarration(targetScene.narration);
    }
  };

  const addTechKeyword = () => {
    if (customTechInput.trim() && !preferredTech.includes(customTechInput.trim())) {
      setPreferredTech([...preferredTech, customTechInput.trim()]);
      setCustomTechInput('');
    }
  };

  const removeTechKeyword = (tech: string) => {
    setPreferredTech(preferredTech.filter(t => t !== tech));
  };

  // Multi-Page Dynamic Interactive Web App Simulator tailored to any domain & project input
  const renderMultiPageWebAppSimulator = () => {
    const category = getDomainCategory(domain, title);

    // 1. E-COMMERCE / STORE / RETAIL SIMULATOR
    if (category === 'ecommerce') {
      return (
        <div className="w-full max-w-xl space-y-3 bg-[#060b13] border border-white/10 rounded-2xl p-4 shadow-2xl relative overflow-hidden text-left font-sans animate-fade-in">
          {/* Header & Stepper */}
          <div className="flex flex-wrap items-center justify-between border-b border-white/10 pb-2.5 gap-2">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-amber-400 to-amber-500 flex items-center justify-center font-bold text-xs text-black">
                🛍️
              </div>
              <span className="text-xs font-bold text-white tracking-wide">{title}</span>
            </div>

            <div className="flex items-center gap-1 font-mono text-[9px]">
              <button 
                type="button"
                onClick={() => setSimulatedPage(1)} 
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${simulatedPage === 1 ? 'bg-amber-400 text-black font-bold' : 'bg-white/5 text-slate-400 hover:text-white'}`}
              >
                1. Catalog
              </button>
              <span className="text-slate-600">➔</span>
              <button 
                type="button"
                onClick={() => setSimulatedPage(2)} 
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${simulatedPage === 2 ? 'bg-amber-400 text-black font-bold' : 'bg-white/5 text-slate-400 hover:text-white'}`}
              >
                2. Item Specs
              </button>
              <span className="text-slate-600">➔</span>
              <button 
                type="button"
                onClick={() => setSimulatedPage(3)} 
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${simulatedPage === 3 ? 'bg-amber-400 text-black font-bold' : 'bg-white/5 text-slate-400 hover:text-white'}`}
              >
                3. Cart ({cartCount})
              </button>
              <span className="text-slate-600">➔</span>
              <button 
                type="button"
                onClick={() => setSimulatedPage(4)} 
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${simulatedPage === 4 ? 'bg-emerald-400 text-black font-bold' : 'bg-white/5 text-slate-400 hover:text-white'}`}
              >
                4. Order Placed ✓
              </button>
            </div>
          </div>

          {/* PAGE 1: CATALOG */}
          {simulatedPage === 1 && (
            <div className="space-y-3 animate-fade-in">
              <div className="p-3 bg-gradient-to-r from-amber-500/10 via-yellow-500/10 to-transparent border border-amber-500/20 rounded-xl flex justify-between items-center">
                <div>
                  <span className="text-[9px] text-amber-300 uppercase font-mono font-bold block">🔥 ${domain} Store Deals</span>
                  <span className="text-xs font-extrabold text-white">Featured Catalog • Express 1-Day Priority Shipping</span>
                </div>
                <button 
                  type="button"
                  onClick={() => setSimulatedPage(2)}
                  className="px-2.5 py-1 bg-amber-400 text-black text-[10px] font-black rounded-lg hover:scale-105 transition-all cursor-pointer"
                >
                  View Details ➔
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 text-[10px]">
                <div 
                  onClick={() => {
                    setSelectedProduct({ name: `${title} Flagship Edition`, price: budget ? Math.max(99, Math.round(budget * 0.05)) : 299, rating: 4.9, image: '🛍️', tag: 'Bestseller' });
                    setSimulatedPage(2);
                  }}
                  className="p-2.5 bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 rounded-xl space-y-1.5 cursor-pointer transition-all hover:border-amber-400/40 group"
                >
                  <div className="text-xl text-center">🛍️</div>
                  <span className="text-[8px] bg-amber-500/20 text-amber-300 font-bold px-1.5 py-0.5 rounded block text-center">Bestseller</span>
                  <h5 className="font-bold text-white group-hover:text-amber-400 transition-colors truncate">{title} Flagship Edition</h5>
                  <div className="flex justify-between items-center pt-1">
                    <span className="font-extrabold text-amber-400">${budget ? Math.max(99, Math.round(budget * 0.05)) : 299}</span>
                    <span className="text-[8px] text-slate-400">Specs ➔</span>
                  </div>
                </div>

                <div 
                  onClick={() => {
                    setSelectedProduct({ name: `${preferredTech[0] || 'Pro'} Smart Accessory`, price: 149, rating: 4.8, image: '🎧', tag: 'Featured' });
                    setSimulatedPage(2);
                  }}
                  className="p-2.5 bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 rounded-xl space-y-1.5 cursor-pointer transition-all hover:border-amber-400/40 group"
                >
                  <div className="text-xl text-center">🎧</div>
                  <span className="text-[8px] bg-cyan-500/20 text-cyan-300 font-bold px-1.5 py-0.5 rounded block text-center">Featured</span>
                  <h5 className="font-bold text-white group-hover:text-amber-400 transition-colors truncate">{preferredTech[0] || 'Pro'} Smart Accessory</h5>
                  <div className="flex justify-between items-center pt-1">
                    <span className="font-extrabold text-amber-400">$149</span>
                    <span className="text-[8px] text-slate-400">Specs ➔</span>
                  </div>
                </div>

                <div 
                  onClick={() => {
                    setSelectedProduct({ name: 'Enterprise Bundle Addon', price: 299, rating: 5.0, image: '💎', tag: 'Top Rated' });
                    setSimulatedPage(2);
                  }}
                  className="p-2.5 bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 rounded-xl space-y-1.5 cursor-pointer transition-all hover:border-amber-400/40 group"
                >
                  <div className="text-xl text-center">💎</div>
                  <span className="text-[8px] bg-purple-500/20 text-purple-300 font-bold px-1.5 py-0.5 rounded block text-center">Top Rated</span>
                  <h5 className="font-bold text-white group-hover:text-amber-400 transition-colors truncate">Enterprise Bundle Addon</h5>
                  <div className="flex justify-between items-center pt-1">
                    <span className="font-extrabold text-amber-400">$299</span>
                    <span className="text-[8px] text-slate-400">Specs ➔</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PAGE 2: SPECS */}
          {simulatedPage === 2 && (
            <div className="space-y-3 animate-fade-in">
              <div className="flex items-center gap-1.5 text-[9px] text-slate-400 font-mono">
                <button type="button" onClick={() => setSimulatedPage(1)} className="hover:text-white underline">Catalog</button>
                <span>/</span>
                <span className="text-amber-400 font-bold">{selectedProduct.name}</span>
              </div>

              <div className="p-3 bg-white/[0.03] border border-white/10 rounded-xl flex gap-3 items-center">
                <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center justify-center text-3xl shrink-0">
                  {selectedProduct.image}
                </div>
                <div className="space-y-1 flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-extrabold text-white">{selectedProduct.name}</h4>
                    <span className="text-[8px] bg-emerald-500/20 text-emerald-400 font-bold px-1.5 py-0.5 rounded">In Stock</span>
                  </div>
                  <p className="text-[9px] text-slate-300">★★★★★ {selectedProduct.rating} (Verified Customer Reviews)</p>
                  <div className="flex justify-between items-center pt-1">
                    <span className="text-sm font-black text-amber-400">${selectedProduct.price}.00 USD</span>
                    <button 
                      type="button"
                      onClick={() => {
                        setCartCount(c => c + 1);
                        setSimulatedPage(3);
                      }}
                      className="px-3 py-1.5 bg-amber-400 text-black text-[10px] font-extrabold rounded-lg hover:scale-105 transition-all cursor-pointer shadow-glow-cyan"
                    >
                      🛒 Add to Cart & Checkout ➔
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PAGE 3: CHECKOUT */}
          {simulatedPage === 3 && (
            <div className="space-y-3 animate-fade-in">
              <div className="flex justify-between items-center border-b border-white/10 pb-2">
                <span className="text-xs font-bold text-white">Cart & Checkout Summary</span>
                <span className="text-[10px] text-slate-400 font-mono">{cartCount} Items Selected</span>
              </div>

              <div className="p-3 bg-white/[0.03] border border-white/10 rounded-xl space-y-2 text-[10px]">
                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{selectedProduct.image}</span>
                    <div>
                      <span className="font-bold text-white block">{selectedProduct.name}</span>
                      <span className="text-[8px] text-slate-400">Qty: 1 • Express 1-Day Priority Air</span>
                    </div>
                  </div>
                  <span className="font-extrabold text-amber-400">${selectedProduct.price}.00</span>
                </div>

                <div className="space-y-1 pt-1 text-[9px] text-slate-400">
                  <div className="flex justify-between"><span>Subtotal:</span><span>${selectedProduct.price}.00</span></div>
                  <div className="flex justify-between"><span>Express Shipping:</span><span className="text-emerald-400 font-bold">FREE</span></div>
                  <div className="flex justify-between text-xs text-white font-extrabold pt-1 border-t border-white/10">
                    <span>Total Amount Due:</span>
                    <span className="text-amber-400">${selectedProduct.price} USD</span>
                  </div>
                </div>

                <button 
                  type="button"
                  onClick={() => setSimulatedPage(4)}
                  className="w-full py-2 bg-gradient-to-r from-emerald-400 to-teal-500 text-black text-xs font-black rounded-lg hover:scale-[1.02] transition-all cursor-pointer mt-2 shadow-glow-cyan text-center"
                >
                  🔒 Confirm & Place Order Now (${selectedProduct.price}) ➔
                </button>
              </div>
            </div>
          )}

          {/* PAGE 4: CONFIRMATION */}
          {simulatedPage === 4 && (
            <div className="space-y-3 animate-fade-in text-center">
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl space-y-2">
                <div className="w-10 h-10 bg-emerald-500 text-black font-extrabold rounded-full flex items-center justify-center mx-auto text-lg shadow-glow-cyan">
                  ✓
                </div>
                <h4 className="text-sm font-extrabold text-emerald-400">🎉 Order Placed Successfully!</h4>
                <p className="text-[10px] text-slate-300">Confirmation receipt has been issued for {title}.</p>
              </div>
              <button 
                type="button"
                onClick={() => setSimulatedPage(1)}
                className="px-4 py-1.5 bg-white/10 hover:bg-white/20 border border-white/10 text-white text-xs font-bold rounded-lg transition-all cursor-pointer"
              >
                ↩️ Back to Catalog Home
              </button>
            </div>
          )}
        </div>
      );
    }

    // 2. FINTECH / BANKING SIMULATOR
    if (category === 'fintech') {
      return (
        <div className="w-full max-w-xl space-y-3 bg-[#050b14] border border-emerald-500/20 rounded-2xl p-4 shadow-2xl relative overflow-hidden text-left font-sans animate-fade-in">
          {/* Header & Stepper */}
          <div className="flex flex-wrap items-center justify-between border-b border-white/10 pb-2.5 gap-2">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center font-bold text-xs text-emerald-400">
                🏦
              </div>
              <span className="text-xs font-bold text-white tracking-wide">{title} Vault</span>
            </div>

            <div className="flex items-center gap-1 font-mono text-[9px]">
              <button 
                type="button"
                onClick={() => setSimulatedPage(1)} 
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${simulatedPage === 1 ? 'bg-emerald-400 text-black font-bold' : 'bg-white/5 text-slate-400 hover:text-white'}`}
              >
                1. Vault
              </button>
              <span className="text-slate-600">➔</span>
              <button 
                type="button"
                onClick={() => setSimulatedPage(2)} 
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${simulatedPage === 2 ? 'bg-emerald-400 text-black font-bold' : 'bg-white/5 text-slate-400 hover:text-white'}`}
              >
                2. Wire Transfer
              </button>
              <span className="text-slate-600">➔</span>
              <button 
                type="button"
                onClick={() => setSimulatedPage(3)} 
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${simulatedPage === 3 ? 'bg-emerald-400 text-black font-bold' : 'bg-white/5 text-slate-400 hover:text-white'}`}
              >
                3. Audit Hash
              </button>
              <span className="text-slate-600">➔</span>
              <button 
                type="button"
                onClick={() => setSimulatedPage(4)} 
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${simulatedPage === 4 ? 'bg-emerald-400 text-black font-bold' : 'bg-white/5 text-slate-400 hover:text-white'}`}
              >
                4. Verified ✓
              </button>
            </div>
          </div>

          {/* PAGE 1: VAULT OVERVIEW */}
          {simulatedPage === 1 && (
            <div className="space-y-3 animate-fade-in">
              <div className="p-3.5 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-transparent border border-emerald-500/20 rounded-xl flex justify-between items-center">
                <div>
                  <span className="text-[9px] text-slate-400 uppercase font-mono block">Vault Liquidity Reserve</span>
                  <span className="text-lg font-black text-white">$ {vaultBalance.toLocaleString(undefined, {minimumFractionDigits: 2})} USD</span>
                </div>
                <button 
                  type="button"
                  onClick={() => {
                    setVaultBalance(b => b + 5000);
                  }}
                  className="px-3 py-1.5 bg-emerald-400 text-black text-xs font-extrabold rounded-xl hover:scale-105 transition-all shadow-glow-cyan cursor-pointer"
                >
                  + Deposit $5,000
                </button>
              </div>

              <div className="p-3 bg-white/[0.02] border border-white/10 rounded-xl flex justify-between items-center text-xs font-mono">
                <div>
                  <span className="text-slate-400 block text-[10px]">Anti-Fraud Risk Rating</span>
                  <span className="text-emerald-400 font-bold">0.02% (Ultra-Low Risk)</span>
                </div>
                <button 
                  type="button"
                  onClick={() => setSimulatedPage(2)}
                  className="px-3 py-1.5 bg-white/10 text-white hover:bg-white/20 text-xs font-bold rounded-xl cursor-pointer"
                >
                  Send Wire ➔
                </button>
              </div>
            </div>
          )}

          {/* PAGE 2: WIRE TRANSFER */}
          {simulatedPage === 2 && (
            <div className="space-y-3 animate-fade-in">
              <div className="p-3 bg-white/[0.03] border border-white/10 rounded-xl space-y-2 text-xs">
                <span className="text-[10px] text-emerald-400 font-mono font-bold block uppercase">Instant Liquidity Transfer Wire</span>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400">Destination Account / Vault ID</label>
                  <input 
                    type="text" 
                    value={transferRecipient} 
                    onChange={(e) => setTransferRecipient(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg text-white font-mono text-xs focus:outline-none" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400">Transfer Amount ($ USD)</label>
                  <input 
                    type="text" 
                    value={transferAmount} 
                    onChange={(e) => setTransferAmount(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg text-white font-mono text-xs focus:outline-none" 
                  />
                </div>
                <button 
                  type="button"
                  onClick={() => setSimulatedPage(3)}
                  className="w-full py-2 bg-emerald-400 text-black text-xs font-extrabold rounded-lg hover:scale-[1.01] transition-all cursor-pointer mt-1"
                >
                  Execute Cryptographic Transfer ➔
                </button>
              </div>
            </div>
          )}

          {/* PAGE 3: DOUBLE-ENTRY AUDIT HASH */}
          {simulatedPage === 3 && (
            <div className="space-y-3 animate-fade-in">
              <div className="p-3 bg-white/[0.03] border border-white/10 rounded-xl space-y-2 text-xs font-mono">
                <span className="text-[10px] text-emerald-400 font-bold block uppercase">Double-Entry Cryptographic Verification</span>
                <div className="p-2 bg-black/40 rounded border border-white/10 text-[10px] text-slate-300 space-y-1">
                  <div>Hash: <span className="text-emerald-400">0x94f8a2c1b94801e7a...</span></div>
                  <div>Block Height: <span className="text-white">#1,948,201</span></div>
                  <div>Multi-Sig Signatures: <span className="text-emerald-400">3/3 Validated</span></div>
                </div>
                <button 
                  type="button"
                  onClick={() => setSimulatedPage(4)}
                  className="w-full py-2 bg-emerald-400 text-black text-xs font-extrabold rounded-lg hover:scale-[1.01] transition-all cursor-pointer"
                >
                  Confirm Settlement ➔
                </button>
              </div>
            </div>
          )}

          {/* PAGE 4: VERIFIED CONFIRMATION */}
          {simulatedPage === 4 && (
            <div className="space-y-3 animate-fade-in text-center">
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl space-y-2">
                <div className="w-10 h-10 bg-emerald-500 text-black font-extrabold rounded-full flex items-center justify-center mx-auto text-lg shadow-glow-cyan">
                  ✓
                </div>
                <h4 className="text-sm font-extrabold text-emerald-400">🎉 Settlement Complete & Audited!</h4>
                <p className="text-[10px] text-slate-300">Transaction recorded to {title} immutable vault ledger.</p>
              </div>
              <button 
                type="button"
                onClick={() => setSimulatedPage(1)}
                className="px-4 py-1.5 bg-white/10 hover:bg-white/20 border border-white/10 text-white text-xs font-bold rounded-lg transition-all cursor-pointer"
              >
                ↩️ Back to Vault Home
              </button>
            </div>
          )}
        </div>
      );
    }

    // 3. HEALTHCARE / MEDICAL SIMULATOR
    if (category === 'health') {
      return (
        <div className="w-full max-w-xl space-y-3 bg-[#090b14] border border-rose-500/20 rounded-2xl p-4 shadow-2xl relative overflow-hidden text-left font-sans animate-fade-in">
          {/* Header & Stepper */}
          <div className="flex flex-wrap items-center justify-between border-b border-white/10 pb-2.5 gap-2">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-rose-500/20 border border-rose-500/30 flex items-center justify-center font-bold text-xs text-rose-400">
                🏥
              </div>
              <span className="text-xs font-bold text-white tracking-wide">{title} Telemetry</span>
            </div>

            <div className="flex items-center gap-1 font-mono text-[9px]">
              <button 
                type="button"
                onClick={() => setSimulatedPage(1)} 
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${simulatedPage === 1 ? 'bg-rose-500 text-white font-bold' : 'bg-white/5 text-slate-400 hover:text-white'}`}
              >
                1. Vitals
              </button>
              <span className="text-slate-600">➔</span>
              <button 
                type="button"
                onClick={() => setSimulatedPage(2)} 
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${simulatedPage === 2 ? 'bg-rose-500 text-white font-bold' : 'bg-white/5 text-slate-400 hover:text-white'}`}
              >
                2. AI Diagnostic
              </button>
              <span className="text-slate-600">➔</span>
              <button 
                type="button"
                onClick={() => setSimulatedPage(3)} 
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${simulatedPage === 3 ? 'bg-rose-500 text-white font-bold' : 'bg-white/5 text-slate-400 hover:text-white'}`}
              >
                3. Care Plan
              </button>
              <span className="text-slate-600">➔</span>
              <button 
                type="button"
                onClick={() => setSimulatedPage(4)} 
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${simulatedPage === 4 ? 'bg-emerald-400 text-black font-bold' : 'bg-white/5 text-slate-400 hover:text-white'}`}
              >
                4. Encrypted ✓
              </button>
            </div>
          </div>

          {/* PAGE 1: PATIENT VITALS */}
          {simulatedPage === 1 && (
            <div className="space-y-3 animate-fade-in">
              <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-xl flex justify-between items-center">
                <div>
                  <span className="text-[9px] text-rose-300 uppercase font-mono block">Patient Vital Pulse Stream</span>
                  <span className="text-lg font-black text-white">{patientBpm} BPM • SpO2 {patientSpO2}%</span>
                </div>
                <button 
                  type="button"
                  onClick={() => {
                    setIsScanningVitals(true);
                    setTimeout(() => {
                      setPatientBpm(Math.floor(68 + Math.random() * 18));
                      setPatientSpO2(97 + Math.floor(Math.random() * 3));
                      setIsScanningVitals(false);
                    }, 600);
                  }}
                  className="px-3 py-1.5 bg-rose-500 text-white text-xs font-bold rounded-xl hover:bg-rose-600 transition-colors cursor-pointer"
                >
                  {isScanningVitals ? 'Syncing...' : 'Refresh Vitals'}
                </button>
              </div>

              <div className="p-3 bg-white/[0.02] border border-white/10 rounded-xl flex justify-between items-center text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px]">Patient Record Identifier</span>
                  <span className="text-white font-mono font-bold">#PT-8492 (HIPAA Encrypted)</span>
                </div>
                <button 
                  type="button"
                  onClick={() => setSimulatedPage(2)}
                  className="px-3 py-1.5 bg-rose-500 text-white text-xs font-bold rounded-xl hover:bg-rose-600 cursor-pointer"
                >
                  Run AI Scan ➔
                </button>
              </div>
            </div>
          )}

          {/* PAGE 2: DIAGNOSTIC SCANNER */}
          {simulatedPage === 2 && (
            <div className="space-y-3 animate-fade-in">
              <div className="p-3 bg-white/[0.03] border border-white/10 rounded-xl space-y-2 text-xs">
                <span className="text-[10px] text-rose-300 font-mono font-bold block uppercase">AI Biomarker & Imaging Diagnostic Scanner</span>
                <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-lg text-slate-200">
                  Cardiac & Blood Biomarkers analyzed. Diagnostic Accuracy: <strong className="text-emerald-400">99.4% Confidence</strong>
                </div>
                <button 
                  type="button"
                  onClick={() => setSimulatedPage(3)}
                  className="w-full py-2 bg-rose-500 text-white text-xs font-extrabold rounded-lg hover:bg-rose-600 transition-colors cursor-pointer"
                >
                  Generate Treatment & Care Plan ➔
                </button>
              </div>
            </div>
          )}

          {/* PAGE 3: CARE PLAN */}
          {simulatedPage === 3 && (
            <div className="space-y-3 animate-fade-in">
              <div className="p-3 bg-white/[0.03] border border-white/10 rounded-xl space-y-2 text-xs">
                <span className="text-[10px] text-rose-300 font-mono font-bold block uppercase">Clinical Care Plan & Medication Schedule</span>
                <p className="text-slate-300 text-[11px]">Recommended automated intervention for {title}. Zero drug interactions detected.</p>
                <button 
                  type="button"
                  onClick={() => setSimulatedPage(4)}
                  className="w-full py-2 bg-rose-500 text-white text-xs font-extrabold rounded-lg hover:bg-rose-600 cursor-pointer"
                >
                  Export Encrypted EHR File ➔
                </button>
              </div>
            </div>
          )}

          {/* PAGE 4: ENCRYPTED CONFIRMATION */}
          {simulatedPage === 4 && (
            <div className="space-y-3 animate-fade-in text-center">
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl space-y-2">
                <div className="w-10 h-10 bg-emerald-500 text-black font-extrabold rounded-full flex items-center justify-center mx-auto text-lg shadow-glow-cyan">
                  ✓
                </div>
                <h4 className="text-sm font-extrabold text-emerald-400">🎉 EHR Audit Export Complete!</h4>
                <p className="text-[10px] text-slate-300">HIPAA compliant encrypted package verified for {title}.</p>
              </div>
              <button 
                type="button"
                onClick={() => setSimulatedPage(1)}
                className="px-4 py-1.5 bg-white/10 hover:bg-white/20 border border-white/10 text-white text-xs font-bold rounded-lg transition-all cursor-pointer"
              >
                ↩️ Back to Vitals Stream
              </button>
            </div>
          )}
        </div>
      );
    }

    // 4. CYBERSECURITY SIMULATOR
    if (category === 'security') {
      return (
        <div className="w-full max-w-xl space-y-3 bg-[#050912] border border-cyan-500/20 rounded-2xl p-4 shadow-2xl relative overflow-hidden text-left font-sans animate-fade-in">
          {/* Header & Stepper */}
          <div className="flex flex-wrap items-center justify-between border-b border-white/10 pb-2.5 gap-2">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center font-bold text-xs text-cyan-400">
                🛡️
              </div>
              <span className="text-xs font-bold text-white tracking-wide">{title} SOC</span>
            </div>

            <div className="flex items-center gap-1 font-mono text-[9px]">
              <button 
                type="button"
                onClick={() => setSimulatedPage(1)} 
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${simulatedPage === 1 ? 'bg-cyan-400 text-black font-bold' : 'bg-white/5 text-slate-400 hover:text-white'}`}
              >
                1. Incident Map
              </button>
              <span className="text-slate-600">➔</span>
              <button 
                type="button"
                onClick={() => setSimulatedPage(2)} 
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${simulatedPage === 2 ? 'bg-cyan-400 text-black font-bold' : 'bg-white/5 text-slate-400 hover:text-white'}`}
              >
                2. AST Scan
              </button>
              <span className="text-slate-600">➔</span>
              <button 
                type="button"
                onClick={() => setSimulatedPage(3)} 
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${simulatedPage === 3 ? 'bg-cyan-400 text-black font-bold' : 'bg-white/5 text-slate-400 hover:text-white'}`}
              >
                3. Isolation Matrix
              </button>
              <span className="text-slate-600">➔</span>
              <button 
                type="button"
                onClick={() => setSimulatedPage(4)} 
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${simulatedPage === 4 ? 'bg-emerald-400 text-black font-bold' : 'bg-white/5 text-slate-400 hover:text-white'}`}
              >
                4. Hardened ✓
              </button>
            </div>
          </div>

          {/* PAGE 1: INCIDENT MAP */}
          {simulatedPage === 1 && (
            <div className="space-y-3 animate-fade-in">
              <div className="p-3.5 bg-cyan-500/10 border border-cyan-500/20 rounded-xl flex justify-between items-center">
                <div>
                  <span className="text-[9px] text-slate-400 uppercase font-mono block">Zero-Trust Shield Vector</span>
                  <span className="text-lg font-black text-white">{shieldStatus} • {threatCount} Vulnerabilities</span>
                </div>
                <button 
                  type="button"
                  onClick={() => {
                    setIsScanningSecurity(true);
                    setTimeout(() => {
                      setThreatCount(0);
                      setShieldStatus('Fully Hardened');
                      setIsScanningSecurity(false);
                    }, 600);
                  }}
                  className="px-3 py-1.5 bg-cyan-400 text-black text-xs font-extrabold rounded-xl hover:bg-cyan-300 transition-colors cursor-pointer"
                >
                  {isScanningSecurity ? 'Scanning...' : 'Trigger AST Scan'}
                </button>
              </div>

              <div className="p-3 bg-white/[0.02] border border-white/10 rounded-xl flex justify-between items-center text-xs">
                <span className="text-slate-300 font-mono">1,482 Attack Vectors Blocked Today</span>
                <button 
                  type="button"
                  onClick={() => setSimulatedPage(2)}
                  className="px-3 py-1.5 bg-cyan-400 text-black text-xs font-bold rounded-xl cursor-pointer"
                >
                  Run Code Audit ➔
                </button>
              </div>
            </div>
          )}

          {/* PAGE 2: AST SCAN */}
          {simulatedPage === 2 && (
            <div className="space-y-3 animate-fade-in">
              <div className="p-3 bg-white/[0.03] border border-white/10 rounded-xl space-y-2 text-xs font-mono">
                <span className="text-[10px] text-cyan-400 font-bold block uppercase">Static Code & Vulnerability Inspector</span>
                <div className="p-2.5 bg-black/40 rounded border border-white/10 text-[10px] space-y-1 text-slate-300">
                  <div>Repository: <span className="text-white">{title}</span></div>
                  <div>SQL Injection Risks: <span className="text-emerald-400">0 Found</span></div>
                  <div>Hardcoded API Keys: <span className="text-emerald-400">0 Found</span></div>
                </div>
                <button 
                  type="button"
                  onClick={() => setSimulatedPage(3)}
                  className="w-full py-2 bg-cyan-400 text-black text-xs font-extrabold rounded-lg hover:bg-cyan-300 cursor-pointer"
                >
                  Apply Firewall Isolation Rules ➔
                </button>
              </div>
            </div>
          )}

          {/* PAGE 3: ISOLATION MATRIX */}
          {simulatedPage === 3 && (
            <div className="space-y-3 animate-fade-in">
              <div className="p-3 bg-white/[0.03] border border-white/10 rounded-xl space-y-2 text-xs font-mono">
                <span className="text-[10px] text-cyan-400 font-bold block uppercase">Network Isolation & TLS 1.3 Guard</span>
                <p className="text-slate-300 text-[11px]">Enforced zero-trust microsegmentation across active pods.</p>
                <button 
                  type="button"
                  onClick={() => setSimulatedPage(4)}
                  className="w-full py-2 bg-cyan-400 text-black text-xs font-extrabold rounded-lg cursor-pointer"
                >
                  Verify Hardened Shield ➔
                </button>
              </div>
            </div>
          )}

          {/* PAGE 4: HARDENED */}
          {simulatedPage === 4 && (
            <div className="space-y-3 animate-fade-in text-center">
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl space-y-2">
                <div className="w-10 h-10 bg-emerald-500 text-black font-extrabold rounded-full flex items-center justify-center mx-auto text-lg shadow-glow-cyan">
                  ✓
                </div>
                <h4 className="text-sm font-extrabold text-emerald-400">🎉 Security Perimeter Hardened!</h4>
                <p className="text-[10px] text-slate-300">Zero threat vectors detected for {title}.</p>
              </div>
              <button 
                type="button"
                onClick={() => setSimulatedPage(1)}
                className="px-4 py-1.5 bg-white/10 hover:bg-white/20 border border-white/10 text-white text-xs font-bold rounded-lg transition-all cursor-pointer"
              >
                ↩️ Back to Incident Map
              </button>
            </div>
          )}
        </div>
      );
    }

    // 5. AI / MACHINE LEARNING SIMULATOR
    if (category === 'ai') {
      return (
        <div className="w-full max-w-xl space-y-3 bg-[#080812] border border-purple-500/20 rounded-2xl p-4 shadow-2xl relative overflow-hidden text-left font-sans animate-fade-in">
          {/* Header & Stepper */}
          <div className="flex flex-wrap items-center justify-between border-b border-white/10 pb-2.5 gap-2">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-purple-500/20 border border-purple-500/30 flex items-center justify-center font-bold text-xs text-purple-400">
                🤖
              </div>
              <span className="text-xs font-bold text-white tracking-wide">{title} Agent</span>
            </div>

            <div className="flex items-center gap-1 font-mono text-[9px]">
              <button 
                type="button"
                onClick={() => setSimulatedPage(1)} 
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${simulatedPage === 1 ? 'bg-purple-500 text-white font-bold' : 'bg-white/5 text-slate-400 hover:text-white'}`}
              >
                1. RAG Prompt
              </button>
              <span className="text-slate-600">➔</span>
              <button 
                type="button"
                onClick={() => setSimulatedPage(2)} 
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${simulatedPage === 2 ? 'bg-purple-500 text-white font-bold' : 'bg-white/5 text-slate-400 hover:text-white'}`}
              >
                2. Model Tuning
              </button>
              <span className="text-slate-600">➔</span>
              <button 
                type="button"
                onClick={() => setSimulatedPage(3)} 
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${simulatedPage === 3 ? 'bg-purple-500 text-white font-bold' : 'bg-white/5 text-slate-400 hover:text-white'}`}
              >
                3. Execution Trace
              </button>
              <span className="text-slate-600">➔</span>
              <button 
                type="button"
                onClick={() => setSimulatedPage(4)} 
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${simulatedPage === 4 ? 'bg-emerald-400 text-black font-bold' : 'bg-white/5 text-slate-400 hover:text-white'}`}
              >
                4. Output ✓
              </button>
            </div>
          </div>

          {/* PAGE 1: RAG PROMPT */}
          {simulatedPage === 1 && (
            <div className="space-y-3 animate-fade-in">
              <div className="p-3 bg-white/[0.03] border border-white/10 rounded-xl space-y-2 text-xs">
                <span className="text-[10px] text-purple-400 font-mono font-bold block uppercase">Vector RAG Prompt Playground</span>
                <input 
                  type="text" 
                  value={aiPromptInput} 
                  onChange={(e) => setAiPromptInput(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg text-white font-mono text-xs focus:outline-none" 
                />
                <button 
                  type="button"
                  onClick={() => {
                    setIsInferringAI(true);
                    setTimeout(() => {
                      setAiResponseText(`Context Synthesized: Latency optimized to 11ms with 99.4% precision rating.`);
                      setIsInferringAI(false);
                      setSimulatedPage(2);
                    }, 600);
                  }}
                  className="w-full py-2 bg-purple-500 text-white text-xs font-bold rounded-lg hover:bg-purple-600 cursor-pointer"
                >
                  {isInferringAI ? 'Inferring LLM Context...' : 'Run Agent RAG Query ➔'}
                </button>
              </div>
            </div>
          )}

          {/* PAGE 2: MODEL TUNING */}
          {simulatedPage === 2 && (
            <div className="space-y-3 animate-fade-in">
              <div className="p-3 bg-white/[0.03] border border-white/10 rounded-xl space-y-2 text-xs font-mono">
                <span className="text-[10px] text-purple-400 font-bold block uppercase">Model Parameters & Embeddings Config</span>
                <div className="p-2 bg-black/40 rounded border border-white/10 text-[10px] space-y-1 text-slate-300">
                  <div>LLM Architecture: <span className="text-purple-300">Gemini 1.5 Flash (High)</span></div>
                  <div>Temperature: <span className="text-white">0.7</span> • Max Tokens: <span className="text-white">4096</span></div>
                  <div>Vector Index: <span className="text-emerald-400">pgvector cosine RAG</span></div>
                </div>
                <button 
                  type="button"
                  onClick={() => setSimulatedPage(3)}
                  className="w-full py-2 bg-purple-500 text-white text-xs font-bold rounded-lg hover:bg-purple-600 cursor-pointer"
                >
                  View Agent Tracing Pipeline ➔
                </button>
              </div>
            </div>
          )}

          {/* PAGE 3: TRACING */}
          {simulatedPage === 3 && (
            <div className="space-y-3 animate-fade-in">
              <div className="p-3 bg-white/[0.03] border border-white/10 rounded-xl space-y-2 text-xs font-mono">
                <span className="text-[10px] text-purple-400 font-bold block uppercase">Autonomous Multi-Agent Tracing Pipeline</span>
                <div className="space-y-1 text-[10px]">
                  <div className="text-emerald-400">Step 1: RAG Vector Search completed (12ms) ✓</div>
                  <div className="text-emerald-400">Step 2: Semantic Prompt Alignment verified ✓</div>
                  <div className="text-purple-300 animate-pulse">Step 3: Generating TSX Component & Output...</div>
                </div>
                <button 
                  type="button"
                  onClick={() => setSimulatedPage(4)}
                  className="w-full py-2 bg-purple-500 text-white text-xs font-bold rounded-lg hover:bg-purple-600 cursor-pointer"
                >
                  Inspect Final AI Output ➔
                </button>
              </div>
            </div>
          )}

          {/* PAGE 4: OUTPUT */}
          {simulatedPage === 4 && (
            <div className="space-y-3 animate-fade-in text-center">
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl space-y-2">
                <div className="w-10 h-10 bg-emerald-500 text-black font-extrabold rounded-full flex items-center justify-center mx-auto text-lg shadow-glow-cyan">
                  ✓
                </div>
                <h4 className="text-sm font-extrabold text-emerald-400">🎉 AI Inference Benchmark Completed!</h4>
                <p className="text-[10px] text-slate-300">{aiResponseText || `Synthesized intelligent response for ${title}.`}</p>
              </div>
              <button 
                type="button"
                onClick={() => setSimulatedPage(1)}
                className="px-4 py-1.5 bg-white/10 hover:bg-white/20 border border-white/10 text-white text-xs font-bold rounded-lg transition-all cursor-pointer"
              >
                ↩️ Back to RAG Prompt
              </button>
            </div>
          )}
        </div>
      );
    }

    // 6. CLOUD SAAS SIMULATOR
    if (category === 'cloud') {
      return (
        <div className="w-full max-w-xl space-y-3 bg-[#050a14] border border-blue-500/20 rounded-2xl p-4 shadow-2xl relative overflow-hidden text-left font-sans animate-fade-in">
          {/* Header & Stepper */}
          <div className="flex flex-wrap items-center justify-between border-b border-white/10 pb-2.5 gap-2">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-blue-500/20 border border-blue-500/30 flex items-center justify-center font-bold text-xs text-blue-400">
                ☁️
              </div>
              <span className="text-xs font-bold text-white tracking-wide">{title} DevOps</span>
            </div>

            <div className="flex items-center gap-1 font-mono text-[9px]">
              <button 
                type="button"
                onClick={() => setSimulatedPage(1)} 
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${simulatedPage === 1 ? 'bg-blue-500 text-white font-bold' : 'bg-white/5 text-slate-400 hover:text-white'}`}
              >
                1. Cluster
              </button>
              <span className="text-slate-600">➔</span>
              <button 
                type="button"
                onClick={() => setSimulatedPage(2)} 
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${simulatedPage === 2 ? 'bg-blue-500 text-white font-bold' : 'bg-white/5 text-slate-400 hover:text-white'}`}
              >
                2. CI/CD Build
              </button>
              <span className="text-slate-600">➔</span>
              <button 
                type="button"
                onClick={() => setSimulatedPage(3)} 
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${simulatedPage === 3 ? 'bg-blue-500 text-white font-bold' : 'bg-white/5 text-slate-400 hover:text-white'}`}
              >
                3. Deploy Rollout
              </button>
              <span className="text-slate-600">➔</span>
              <button 
                type="button"
                onClick={() => setSimulatedPage(4)} 
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${simulatedPage === 4 ? 'bg-emerald-400 text-black font-bold' : 'bg-white/5 text-slate-400 hover:text-white'}`}
              >
                4. Released ✓
              </button>
            </div>
          </div>

          {/* PAGE 1: CLUSTER */}
          {simulatedPage === 1 && (
            <div className="space-y-3 animate-fade-in">
              <div className="p-3.5 bg-blue-500/10 border border-blue-500/20 rounded-xl flex justify-between items-center">
                <div>
                  <span className="text-[9px] text-slate-400 uppercase font-mono block">Kubernetes Microservices Mesh</span>
                  <span className="text-lg font-black text-white">{clusterStatus} • {activePodsCount} Pods</span>
                </div>
                <button 
                  type="button"
                  onClick={() => {
                    setIsDeployingCloud(true);
                    setTimeout(() => {
                      setActivePodsCount(16);
                      setClusterStatus('Canary Release Active');
                      setIsDeployingCloud(false);
                    }, 600);
                  }}
                  className="px-3 py-1.5 bg-blue-500 text-white text-xs font-bold rounded-xl hover:bg-blue-600 cursor-pointer"
                >
                  {isDeployingCloud ? 'Deploying...' : 'Trigger CI/CD Deploy'}
                </button>
              </div>

              <div className="p-3 bg-white/[0.02] border border-white/10 rounded-xl flex justify-between items-center text-xs">
                <span className="text-slate-300 font-mono">Uptime: 99.99% • Latency: 14ms</span>
                <button 
                  type="button"
                  onClick={() => setSimulatedPage(2)}
                  className="px-3 py-1.5 bg-blue-500 text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  View Build Pipeline ➔
                </button>
              </div>
            </div>
          )}

          {/* PAGE 2: BUILD */}
          {simulatedPage === 2 && (
            <div className="space-y-3 animate-fade-in">
              <div className="p-3 bg-white/[0.03] border border-white/10 rounded-xl space-y-2 text-xs font-mono">
                <span className="text-[10px] text-blue-400 font-bold block uppercase">CI/CD Build & Test Pipeline</span>
                <div className="p-2 bg-black/40 rounded border border-white/10 text-[10px] space-y-1 text-slate-300">
                  <div>Unit Tests: <span className="text-emerald-400">142/142 Passed</span></div>
                  <div>TypeScript Build: <span className="text-emerald-400">Clean compile</span></div>
                  <div>Docker Container: <span className="text-blue-300">projectiq/app:v2.4</span></div>
                </div>
                <button 
                  type="button"
                  onClick={() => setSimulatedPage(3)}
                  className="w-full py-2 bg-blue-500 text-white text-xs font-bold rounded-lg hover:bg-blue-600 cursor-pointer"
                >
                  Rollout to Canary Cluster ➔
                </button>
              </div>
            </div>
          )}

          {/* PAGE 3: DEPLOY */}
          {simulatedPage === 3 && (
            <div className="space-y-3 animate-fade-in">
              <div className="p-3 bg-white/[0.03] border border-white/10 rounded-xl space-y-2 text-xs font-mono">
                <span className="text-[10px] text-blue-400 font-bold block uppercase">Zero Downtime Deployment Rollout</span>
                <p className="text-slate-300 text-[11px]">Shifting 50% live production traffic to release candidate v2.4.</p>
                <button 
                  type="button"
                  onClick={() => setSimulatedPage(4)}
                  className="w-full py-2 bg-blue-500 text-white text-xs font-bold rounded-lg cursor-pointer"
                >
                  Finalize Release Promotion ➔
                </button>
              </div>
            </div>
          )}

          {/* PAGE 4: RELEASED */}
          {simulatedPage === 4 && (
            <div className="space-y-3 animate-fade-in text-center">
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl space-y-2">
                <div className="w-10 h-10 bg-emerald-500 text-black font-extrabold rounded-full flex items-center justify-center mx-auto text-lg shadow-glow-cyan">
                  ✓
                </div>
                <h4 className="text-sm font-extrabold text-emerald-400">🎉 Production Build Released!</h4>
                <p className="text-[10px] text-slate-300">Cluster healthy with 100% traffic routed to {title}.</p>
              </div>
              <button 
                type="button"
                onClick={() => setSimulatedPage(1)}
                className="px-4 py-1.5 bg-white/10 hover:bg-white/20 border border-white/10 text-white text-xs font-bold rounded-lg transition-all cursor-pointer"
              >
                ↩️ Back to Cluster Monitor
              </button>
            </div>
          )}
        </div>
      );
    }

    // 7. CUSTOM / FALLBACK DOMAIN SIMULATOR
    return (
      <div className="w-full max-w-xl space-y-3 bg-[#070c18] border border-cyan-500/20 rounded-2xl p-4 shadow-2xl relative overflow-hidden text-left font-sans animate-fade-in">
        {/* Header & Stepper */}
        <div className="flex flex-wrap items-center justify-between border-b border-white/10 pb-2.5 gap-2">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center font-bold text-xs text-cyan-400">
              ⚡
            </div>
            <span className="text-xs font-bold text-white tracking-wide">{title} Engine</span>
          </div>

          <div className="flex items-center gap-1 font-mono text-[9px]">
            <button 
              type="button"
              onClick={() => setSimulatedPage(1)} 
              className={`px-2 py-0.5 rounded cursor-pointer transition-all ${simulatedPage === 1 ? 'bg-cyan-400 text-black font-bold' : 'bg-white/5 text-slate-400 hover:text-white'}`}
            >
              1. Overview
            </button>
            <span className="text-slate-600">➔</span>
            <button 
              type="button"
              onClick={() => setSimulatedPage(2)} 
              className={`px-2 py-0.5 rounded cursor-pointer transition-all ${simulatedPage === 2 ? 'bg-cyan-400 text-black font-bold' : 'bg-white/5 text-slate-400 hover:text-white'}`}
            >
              2. Workflow
            </button>
            <span className="text-slate-600">➔</span>
            <button 
              type="button"
              onClick={() => setSimulatedPage(3)} 
              className={`px-2 py-0.5 rounded cursor-pointer transition-all ${simulatedPage === 3 ? 'bg-cyan-400 text-black font-bold' : 'bg-white/5 text-slate-400 hover:text-white'}`}
            >
              3. Data Stream
            </button>
            <span className="text-slate-600">➔</span>
            <button 
              type="button"
              onClick={() => setSimulatedPage(4)} 
              className={`px-2 py-0.5 rounded cursor-pointer transition-all ${simulatedPage === 4 ? 'bg-emerald-400 text-black font-bold' : 'bg-white/5 text-slate-400 hover:text-white'}`}
            >
              4. Operational ✓
            </button>
          </div>
        </div>

        {/* PAGE 1: OVERVIEW */}
        {simulatedPage === 1 && (
          <div className="space-y-3 animate-fade-in">
            <div className="p-3.5 bg-cyan-500/10 border border-cyan-500/20 rounded-xl flex justify-between items-center">
              <div>
                <span className="text-[9px] text-slate-400 uppercase font-mono block">{domain} Engine Telemetry</span>
                <span className="text-lg font-black text-white">{customWorkflowStatus} • {customProcessedCount.toLocaleString()} Events</span>
              </div>
              <button 
                type="button"
                onClick={() => {
                  setIsCustomProcessing(true);
                  setTimeout(() => {
                    setCustomProcessedCount(c => c + 150);
                    setCustomWorkflowStatus('Task Completed ✓');
                    setIsCustomProcessing(false);
                  }, 600);
                }}
                className="px-3 py-1.5 bg-cyan-400 text-black text-xs font-extrabold rounded-xl hover:bg-cyan-300 transition-colors cursor-pointer"
              >
                {isCustomProcessing ? 'Processing...' : 'Run Action'}
              </button>
            </div>

            <div className="p-3 bg-white/[0.02] border border-white/10 rounded-xl flex justify-between items-center text-xs">
              <span className="text-slate-300 font-mono">Target Scale: {difficulty}</span>
              <button 
                type="button"
                onClick={() => setSimulatedPage(2)}
                className="px-3 py-1.5 bg-cyan-400 text-black text-xs font-bold rounded-xl cursor-pointer"
              >
                Trigger Workflow ➔
              </button>
            </div>
          </div>
        )}

        {/* PAGE 2: WORKFLOW */}
        {simulatedPage === 2 && (
          <div className="space-y-3 animate-fade-in">
            <div className="p-3 bg-white/[0.03] border border-white/10 rounded-xl space-y-2 text-xs font-mono">
              <span className="text-[10px] text-cyan-400 font-bold block uppercase">Custom Feature & Task Pipeline</span>
              <p className="text-slate-300 text-[11px]">{description}</p>
              <button 
                type="button"
                onClick={() => setSimulatedPage(3)}
                className="w-full py-2 bg-cyan-400 text-black text-xs font-extrabold rounded-lg hover:bg-cyan-300 cursor-pointer"
              >
                Verify Data Stream ➔
              </button>
            </div>
          </div>
        )}

        {/* PAGE 3: DATA STREAM */}
        {simulatedPage === 3 && (
          <div className="space-y-3 animate-fade-in">
            <div className="p-3 bg-white/[0.03] border border-white/10 rounded-xl space-y-2 text-xs font-mono">
              <span className="text-[10px] text-cyan-400 font-bold block uppercase">Configured Technology Stack Integration</span>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(preferredTech.length > 0 ? preferredTech : ['React', 'Node.js', 'Tailwind']).map((t, idx) => (
                  <span key={idx} className="px-2 py-0.5 bg-white/5 border border-white/10 rounded text-[10px] text-cyan-300 font-mono">
                    {t}
                  </span>
                ))}
              </div>
              <button 
                type="button"
                onClick={() => setSimulatedPage(4)}
                className="w-full py-2 bg-cyan-400 text-black text-xs font-extrabold rounded-lg hover:bg-cyan-300 mt-2 cursor-pointer"
              >
                Complete Operational Run ➔
              </button>
            </div>
          </div>
        )}

        {/* PAGE 4: OPERATIONAL */}
        {simulatedPage === 4 && (
          <div className="space-y-3 animate-fade-in text-center">
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl space-y-2">
              <div className="w-10 h-10 bg-emerald-500 text-black font-extrabold rounded-full flex items-center justify-center mx-auto text-lg shadow-glow-cyan">
                ✓
              </div>
              <h4 className="text-sm font-extrabold text-emerald-400">🎉 Workspace Operations Complete!</h4>
              <p className="text-[10px] text-slate-300">All features verified for {title}. Budget: ${budget.toLocaleString()}</p>
            </div>
            <button 
              type="button"
              onClick={() => setSimulatedPage(1)}
              className="px-4 py-1.5 bg-white/10 hover:bg-white/20 border border-white/10 text-white text-xs font-bold rounded-lg transition-all cursor-pointer"
            >
              ↩️ Back to Engine Overview
            </button>
          </div>
        )}
      </div>
    );
  };

  const copyStoryboardJson = () => {
    if (!script) return;
    navigator.clipboard.writeText(JSON.stringify(script, null, 2));
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
  };

  // Print Storyboard trigger
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-darkBorder pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Video className="w-5 h-5 text-aiCyan" />
            <span>Future Product Showcase Demo Video Generator</span>
          </h2>
          <p className="text-xs text-slate-400">Generate high-fidelity, interactive product demo videos previewing how your project will look, feel, and function when fully built</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-aiCyan bg-aiCyan/10 border border-aiCyan/20 px-2 py-0.5 rounded font-bold uppercase tracking-widest">
            Future App Preview Mode
          </span>
        </div>
      </div>

      {/* AI Live Streaming Video Synthesizer Bar */}
      <div className="glass-panel p-4.5 rounded-3xl border border-cyan-500/30 bg-gradient-to-r from-[#060e1a] via-[#091526] to-[#040810] space-y-3 no-print shadow-2xl">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 pb-2 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
              <Video size={18} className="animate-pulse text-cyan-400" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <span>AI Live Streaming Video Generator Tool</span>
                <span className="text-[9px] bg-red-500/20 text-red-400 border border-red-500/40 font-mono px-2 py-0.5 rounded-full flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping"></span>
                  LIVE STREAM SYNTHESIZER
                </span>
              </h3>
              <p className="text-[10px] text-slate-400">Synthesize real-time live streaming video walkthroughs for any custom search prompt or trading platform</p>
            </div>
          </div>
        </div>

        <form onSubmit={handlePromptStreamSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <input 
            type="text"
            value={streamPrompt}
            onChange={(e) => setStreamPrompt(e.target.value)}
            placeholder="Search or enter any prompt (e.g. 'Live Trading Platform', 'E-Commerce Store', 'Healthcare App')..."
            className="flex-1 px-4 py-2.5 bg-black/60 border border-cyan-500/30 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-mono"
          />
          <button 
            type="button"
            onClick={handleEnhancePrompt}
            disabled={isEnhancingPrompt}
            className="px-3.5 py-2.5 bg-white/[0.04] border border-cyan-500/30 hover:bg-cyan-950/40 text-cyan-400 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-50"
            title="Enhance prompt with AI camera angles, lighting, and details"
          >
            <Wand2 size={14} className={isEnhancingPrompt ? 'animate-spin' : ''} />
            <span>{isEnhancingPrompt ? 'Enhancing...' : 'Enhance Prompt'}</span>
          </button>
          <button 
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs rounded-xl shadow-glow-cyan flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
          >
            <Sparkles size={15} />
            <span>Generate Live Video Stream</span>
          </button>
        </form>
      </div>

      {/* Grid containing details */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        
        {/* Left Side: Customizer Inputs Panel */}
        <div className="xl:col-span-1 glass-panel p-5.5 rounded-3xl border border-white/[0.05] space-y-5 no-print">
          <div className="flex items-center justify-between pb-2 border-b border-darkBorder">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-aiCyan" />
              <h3 className="font-bold text-xs text-slate-300 uppercase tracking-wider">AI Video Customizer</h3>
            </div>
            <button 
              type="button"
              onClick={() => setShowApiKeyModal(true)}
              className="text-[10px] font-mono text-cyan-400 hover:text-cyan-300 bg-cyan-950/40 border border-cyan-500/30 px-2 py-1 rounded-lg flex items-center gap-1 cursor-pointer"
            >
              <Key size={11} />
              <span>{replicateApiKey ? 'API Key Set' : 'Configure API Key'}</span>
            </button>
          </div>

          {/* Description input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400">Project Title</label>
            <input 
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 bg-white/[0.02] border border-white/[0.05] rounded-xl text-xs text-white focus:outline-none focus:border-aiCyan/40"
              placeholder="e.g. Crypto Trade Ledger"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400">Project Vision & Summary</label>
            <textarea 
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 bg-white/[0.02] border border-white/[0.05] rounded-xl text-xs text-white focus:outline-none focus:border-aiCyan/40 resize-none font-sans"
              placeholder="Describe what your project does..."
            />
          </div>

          {/* AI Video Specific Controls */}
          <div className="grid grid-cols-2 gap-3 pt-1 border-t border-white/[0.05]">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400">AI Video Engine</label>
              <select 
                value={videoEngine}
                onChange={(e: any) => setVideoEngine(e.target.value)}
                className="w-full px-3 py-2.5 bg-darkCard border border-white/[0.05] rounded-xl text-xs text-slate-300 focus:outline-none focus:border-aiCyan/40 font-mono text-[11px]"
              >
                <option value="local-canvas">Local Canvas (Zero Cost)</option>
                <option value="replicate">Replicate AI (Stable Video)</option>
                <option value="fal-ai">Fal.ai (HunyuanVideo)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400">Video Style</label>
              <select 
                value={videoStyle}
                onChange={(e: any) => setVideoStyle(e.target.value)}
                className="w-full px-3 py-2.5 bg-darkCard border border-white/[0.05] rounded-xl text-xs text-slate-300 focus:outline-none focus:border-aiCyan/40 font-mono text-[11px]"
              >
                <option value="cyber-neon">Cyberpunk Neon</option>
                <option value="photorealistic">Photorealistic 3D</option>
                <option value="corporate-saas">Corporate SaaS</option>
                <option value="cinematic-scifi">Cinematic Sci-Fi</option>
                <option value="minimalist">Minimalist Dark</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400">Aspect Ratio</label>
              <select 
                value={videoAspectRatio}
                onChange={(e: any) => setVideoAspectRatio(e.target.value)}
                className="w-full px-3 py-2.5 bg-darkCard border border-white/[0.05] rounded-xl text-xs text-slate-300 focus:outline-none focus:border-aiCyan/40 font-mono text-[11px]"
              >
                <option value="16:9">16:9 Widescreen</option>
                <option value="9:16">9:16 Portrait (Mobile)</option>
                <option value="1:1">1:1 Square</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400">Resolution</label>
              <select 
                value={videoResolution}
                onChange={(e: any) => setVideoResolution(e.target.value)}
                className="w-full px-3 py-2.5 bg-darkCard border border-white/[0.05] rounded-xl text-xs text-slate-300 focus:outline-none focus:border-aiCyan/40 font-mono text-[11px]"
              >
                <option value="1080p">1080p Full HD</option>
                <option value="720p">720p HD</option>
                <option value="4K">4K Ultra HD</option>
              </select>
            </div>
          </div>

          {/* Dropdown grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400">Domain Category</label>
              <select 
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="w-full px-3 py-2.5 bg-darkCard border border-white/[0.05] rounded-xl text-xs text-slate-300 focus:outline-none focus:border-aiCyan/40"
              >
                <option value="Cloud SaaS">Cloud SaaS</option>
                <option value="Fintech">Fintech / Banking</option>
                <option value="Healthcare SaaS">Healthcare / Medical</option>
                <option value="Cybersecurity">Cybersecurity / SOC</option>
                <option value="E-Commerce">E-Commerce / Store</option>
                <option value="AI / Machine Learning">AI / Machine Learning</option>
                <option value="Developer Tools">Developer Tools / SaaS</option>
              </select>
            </div>
            
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400">Video Duration</label>
              <select 
                value={videoDuration}
                onChange={(e: any) => setVideoDuration(parseInt(e.target.value))}
                className="w-full px-3 py-2.5 bg-darkCard border border-white/[0.05] rounded-xl text-xs text-slate-300 focus:outline-none focus:border-aiCyan/40 font-mono text-[11px]"
              >
                <option value={15}>15 Seconds (Short)</option>
                <option value={30}>30 Seconds (Standard)</option>
                <option value={60}>60 Seconds (Full Demo)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400">UI Frontend Layout</label>
              <select 
                value={uiStyle}
                onChange={(e: any) => setUiStyle(e.target.value)}
                className="w-full px-3 py-2.5 bg-darkCard border border-white/[0.05] rounded-xl text-xs text-slate-300 focus:outline-none focus:border-aiCyan/40 font-mono text-[11px]"
              >
                <option value="bento-grid">Bento Grid Modern</option>
                <option value="glassmorphism">Glassmorphism Cyber</option>
                <option value="executive-minimal">Executive Dark Minimal</option>
                <option value="split-code">Split Code & Terminal</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400">Color Palette</label>
              <select 
                value={theme}
                onChange={(e: any) => setTheme(e.target.value)}
                className="w-full px-3 py-2.5 bg-darkCard border border-white/[0.05] rounded-xl text-xs text-slate-300 focus:outline-none focus:border-aiCyan/40 font-mono text-[11px]"
              >
                <option value="neon-cyber">Neon Cyber (Cyan/Blue)</option>
                <option value="obsidian-gold">Obsidian Gold (Gold/Black)</option>
                <option value="ocean-blue">Ocean Blue (Royal Tech)</option>
              </select>
            </div>
          </div>

          {/* Budget Configurator */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400">Target Build Budget: ${budget.toLocaleString()}</label>
            <input 
              type="range"
              min={1000}
              max={150000}
              step={5000}
              value={budget}
              onChange={(e) => setBudget(parseInt(e.target.value))}
              className="w-full accent-aiCyan"
            />
          </div>

          {/* Preferred Tech Stack Chips */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 block">Target Technology Features</label>
            <div className="flex flex-wrap gap-1.5 p-2 bg-white/[0.01] border border-white/[0.03] rounded-xl min-h-[50px]">
              {preferredTech.map((tech, i) => (
                <span 
                  key={i}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-white/[0.04] border border-white/[0.06] text-[10px] text-slate-300 font-medium"
                >
                  <span>{tech}</span>
                  <button 
                    onClick={() => removeTechKeyword(tech)}
                    className="text-slate-500 hover:text-rose-400 ml-0.5 cursor-pointer font-bold"
                  >
                    ×
                  </button>
                </span>
              ))}
              {preferredTech.length === 0 && (
                <span className="text-[10px] text-slate-600 italic">No tech specified</span>
              )}
            </div>

            <div className="flex gap-2">
              <input 
                type="text"
                value={customTechInput}
                onChange={(e) => setCustomTechInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addTechKeyword()}
                className="flex-1 px-3 py-2 bg-white/[0.02] border border-white/[0.05] rounded-lg text-xs text-white focus:outline-none focus:border-aiCyan/40"
                placeholder="Add feature tag (e.g. Next.js)..."
              />
              <button 
                onClick={addTechKeyword}
                className="px-3 bg-white/[0.04] border border-white/[0.08] text-xs text-slate-300 rounded-lg hover:bg-white/[0.08]"
              >
                Add
              </button>
            </div>
          </div>

          {/* Trigger button */}
          <button 
            onClick={handleGenerateVideo}
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-aiCyan to-aiBlue hover:from-cyan-400 hover:to-blue-500 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2 shadow-glow-cyan disabled:opacity-50 transition-all cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Generate Future Product Showcase Video</span>
          </button>
        </div>

        {/* Right Side: Media Container Player & Storyboard info */}
        <div className="xl:col-span-2 space-y-6">
          
          {/* Generation Loader screen */}
          {loading && (
            <div className="glass-panel rounded-3xl border border-white/[0.06] p-10 h-[500px] flex flex-col items-center justify-center space-y-6 text-center bg-[#070b13] relative overflow-hidden no-print">
              <div className="absolute top-0 right-0 w-64 h-64 bg-aiCyan/5 rounded-full blur-[80px] -mr-20 -mt-20"></div>
              
              <div className="w-16 h-16 rounded-2xl bg-white/[0.02] border border-white/[0.05] flex items-center justify-center relative">
                <Cpu className="w-8 h-8 text-aiCyan animate-pulse" />
                <div className="absolute inset-0 border border-aiCyan rounded-2xl animate-ping opacity-25"></div>
              </div>

              <div className="space-y-2 max-w-sm">
                <h4 className="text-sm font-bold text-slate-100">Compiling AI Video Package...</h4>
                <p className="text-xs text-slate-500">Constructing code structures, synthesizing voiceover audio, and compiling visual storyboards.</p>
              </div>

              {/* Steps timeline loader */}
              <div className="w-full max-w-xs space-y-3 pt-4">
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                  <span>Rendering Progress</span>
                  <span>{loadStep * 25}%</span>
                </div>
                <div className="w-full h-1.5 bg-white/[0.04] rounded-full overflow-hidden border border-white/[0.05]">
                  <div 
                    className="h-full bg-gradient-to-r from-aiCyan to-aiBlue transition-all duration-700"
                    style={{ width: `${loadStep * 25}%` }}
                  ></div>
                </div>

                <div className="space-y-1.5 pt-1 text-left font-mono text-[9px]">
                  <div className={`flex items-center gap-2 ${loadStep >= 1 ? 'text-emerald-400' : 'text-slate-500 animate-pulse'}`}>
                    <span className="w-1 h-1 rounded-full bg-current"></span>
                    <span>Parsing Project Vision context...</span>
                  </div>
                  <div className={`flex items-center gap-2 ${loadStep >= 2 ? 'text-emerald-400' : loadStep === 1 ? 'text-slate-500 animate-pulse' : 'text-slate-600'}`}>
                    <span className="w-1 h-1 rounded-full bg-current"></span>
                    <span>Generating customized voiceover track...</span>
                  </div>
                  <div className={`flex items-center gap-2 ${loadStep >= 3 ? 'text-emerald-400' : loadStep === 2 ? 'text-slate-500 animate-pulse' : 'text-slate-600'}`}>
                    <span className="w-1 h-1 rounded-full bg-current"></span>
                    <span>Compiling terminal snippets & mockup charts...</span>
                  </div>
                  <div className={`flex items-center gap-2 ${loadStep >= 4 ? 'text-emerald-400' : loadStep === 3 ? 'text-slate-500 animate-pulse' : 'text-slate-600'}`}>
                    <span className="w-1 h-1 rounded-full bg-current"></span>
                    <span>Finalizing MP4 media package container...</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Active Video Player screen */}
          {!loading && script && (
            <div className="space-y-6">
              
              {/* View Mode Navigation Tabs */}
              <div className="flex items-center justify-between border-b border-white/10 pb-3 no-print">
                <div className="flex gap-2">
                  <button 
                    onClick={() => setActiveViewTab('video-player')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                      activeViewTab === 'video-player'
                        ? 'bg-aiCyan/15 text-aiCyan border border-aiCyan/30 shadow-glow-cyan'
                        : 'bg-white/[0.03] text-slate-400 hover:text-white border border-white/[0.06]'
                    }`}
                  >
                    <Video className="w-4 h-4" />
                    <span>🎬 Video Showcase Walkthrough</span>
                  </button>

                  <button 
                    onClick={() => setActiveViewTab('live-code-sandbox')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                      activeViewTab === 'live-code-sandbox'
                        ? 'bg-aiCyan/15 text-aiCyan border border-aiCyan/30 shadow-glow-cyan'
                        : 'bg-white/[0.03] text-slate-400 hover:text-white border border-white/[0.06]'
                    }`}
                  >
                    <Code2 className="w-4 h-4" />
                    <span>💻 Live Frontend Code & App Sandbox</span>
                  </button>
                </div>

                <div className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>Frontend Spec Active: <strong>{title}</strong></span>
                </div>
              </div>

              {/* LIVE FRONTEND CODE & APP SANDBOX VIEW */}
              {activeViewTab === 'live-code-sandbox' && (
                <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-4 no-print">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2">
                      <Code2 className="w-5 h-5 text-aiCyan" />
                      <div>
                        <h3 className="font-bold text-sm text-white">Generated React TSX Frontend Code & Interactive Sandbox</h3>
                        <p className="text-xs text-slate-400">Production-grade React component code generated specifically for your {domain} platform</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(customReactCode);
                        setCopiedScript(true);
                        setTimeout(() => setCopiedScript(false), 2000);
                      }}
                      className="px-3 py-1.5 bg-aiCyan/10 border border-aiCyan/30 text-aiCyan hover:bg-aiCyan/20 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Copy size={13} />
                      <span>{copiedScript ? '✓ Code Copied' : 'Copy React TSX Code'}</span>
                    </button>
                  </div>

                  {/* Split Pane: Code Editor on Left, Live Interactive App on Right */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start pt-2">
                    {/* Left Pane: Code Editor */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                        <span>src/components/{title.replace(/[^a-zA-Z0-9]/g, '') || 'App'}.tsx</span>
                        <span className="text-aiCyan">React 19 + Tailwind CSS</span>
                      </div>
                      <textarea
                        rows={16}
                        value={customReactCode}
                        onChange={(e) => setCustomReactCode(e.target.value)}
                        className="w-full p-4 bg-[#050811] border border-white/10 rounded-2xl text-xs font-mono text-cyan-300 focus:outline-none focus:border-aiCyan/50 leading-relaxed resize-none shadow-inner"
                      />
                    </div>

                    {/* Right Pane: Live Interactive Rendered Web App Simulator */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                        <span>Multi-Page Live App Simulator</span>
                        <span className="text-emerald-400 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                          <span>Interactive Multi-Screen Flow</span>
                        </span>
                      </div>

                      {renderMultiPageWebAppSimulator()}
                    </div>
                  </div>
                </div>
              )}

              {/* MEDIA PLAYER FRAME (Shown when activeViewTab === 'video-player') */}
              {activeViewTab === 'video-player' && (
                <div 
                  className={`glass-panel border-2 rounded-3xl overflow-hidden relative shadow-2xl flex flex-col no-print ${
                    theme === 'obsidian-gold' 
                      ? 'border-amber-500/30 shadow-amber-500/5 bg-[#0b0c10]'
                      : theme === 'ocean-blue'
                        ? 'border-blue-500/30 shadow-blue-500/5 bg-[#020813]'
                        : 'border-aiCyan/30 shadow-cyan-500/5 bg-[#050811]'
                  }`}
                >
                {/* Simulated Screen (16:9 Aspect ratio) */}
                <div className="w-full aspect-video bg-black/95 relative overflow-hidden select-none flex items-center justify-center">
                  
                  {/* Theme backgrounds */}
                  {theme === 'neon-cyber' && (
                    <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none"></div>
                  )}
                  {theme === 'ocean-blue' && (
                    <div className="absolute inset-0 bg-radial-gradient from-blue-950/10 via-black to-black opacity-90 pointer-events-none"></div>
                  )}

                  {/* 1. Prompt-Generated AI Visual Keyframe Media Layer (Generated specifically for user input) */}
                  {activeScene?.image_url && (viewMode === 'ai-visual' || viewMode === 'hybrid') && (
                    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
                      <img 
                        src={activeScene.image_url} 
                        alt={activeScene.title}
                        className={`w-full h-full object-cover transition-all duration-1000 ${
                          isPlaying ? 'scale-110 transition-transform duration-[8000ms] ease-out' : 'scale-100'
                        } filter brightness-95 saturate-125`}
                        onError={(e: any) => {
                          e.target.style.display = 'none';
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
                      <div className="absolute inset-0 bg-radial-gradient from-transparent via-black/30 to-black/90"></div>
                    </div>
                  )}

                  {/* Rendering Scene Content */}
                  {activeScene && (
                    <div className="absolute inset-0 p-8 flex flex-col justify-between text-left z-10">
                      
                      {/* Top Scene Stats Badge overlay */}
                      <div className="flex justify-between items-center relative z-10">
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] uppercase tracking-wider font-mono px-2 py-0.5 bg-black/60 border border-white/15 rounded-md text-slate-300">
                            Scene {activeScene.id} / 5: {activeScene.visual_type.toUpperCase()}
                          </span>
                          
                          {/* View Mode Selectors */}
                          <div className="flex items-center gap-1 bg-black/60 border border-white/15 rounded-lg p-0.5 font-mono text-[9px]">
                            <button
                              type="button"
                              onClick={() => setViewMode('hybrid')}
                              className={`px-2 py-0.5 rounded transition-all cursor-pointer ${viewMode === 'hybrid' ? 'bg-aiCyan text-black font-bold' : 'text-slate-400 hover:text-white'}`}
                            >
                              ✨ Hybrid View
                            </button>
                            <button
                              type="button"
                              onClick={() => setViewMode('ai-visual')}
                              className={`px-2 py-0.5 rounded transition-all cursor-pointer ${viewMode === 'ai-visual' ? 'bg-aiCyan text-black font-bold' : 'text-slate-400 hover:text-white'}`}
                            >
                              📷 AI Visual Stream
                            </button>
                            <button
                              type="button"
                              onClick={() => setViewMode('ui-overlay')}
                              className={`px-2 py-0.5 rounded transition-all cursor-pointer ${viewMode === 'ui-overlay' ? 'bg-aiCyan text-black font-bold' : 'text-slate-400 hover:text-white'}`}
                            >
                              🖥️ UI Mockup Overlay
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 text-[9px] text-slate-300 font-mono bg-black/60 px-2 py-0.5 rounded-md border border-white/15">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
                          <span>PROMPT-TAILORED AI STREAM</span>
                        </div>
                      </div>

                      {/* CENTER VIEW RENDERER BASED ON VISUAL TYPE */}
                      <div className="flex-1 flex items-center justify-center w-full py-4 px-4 overflow-hidden">
                        
                        {/* 1. PRODUCT HERO SCENE (Future App Reveal) */}
                        {(activeScene.visual_type === 'product-hero' || activeScene.visual_type === 'intro') && (
                          <div className="space-y-4 text-center max-w-xl w-full animate-fade-in">
                            <div className="inline-flex items-center gap-2 px-3 py-1 bg-aiCyan/10 border border-aiCyan/30 rounded-full text-aiCyan text-[10px] font-medium tracking-wide">
                              <Sparkles className="w-3.5 h-3.5 text-aiCyan" />
                              <span>{activeScene.visual_data.badge || "Future App Showcase"}</span>
                            </div>

                            <div className="space-y-2">
                              <h3 className="text-xl md:text-3xl font-extrabold tracking-tight text-white drop-shadow-md">
                                {activeScene.visual_data.title || title}
                              </h3>
                              <p className="text-xs text-aiCyan font-mono tracking-wider uppercase font-semibold">
                                {activeScene.visual_data.tagline || `${domain} Platform`}
                              </p>
                            </div>

                            {/* Floating App Hero Window Card */}
                            <div className="p-4 bg-gradient-to-b from-white/[0.06] to-white/[0.01] border border-white/10 rounded-2xl shadow-2xl backdrop-blur-xl max-w-md mx-auto relative group">
                              <div className="flex items-center gap-1.5 border-b border-white/10 pb-2 mb-3">
                                <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 inline-block"></span>
                                <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 inline-block"></span>
                                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 inline-block"></span>
                                <span className="text-[9px] text-slate-400 font-mono ml-2">app.{title.toLowerCase().replace(/[^a-z0-9]/g, '')}.io</span>
                              </div>
                              <p className="text-xs text-slate-300 font-light leading-relaxed line-clamp-3 italic">
                                "{activeScene.visual_data.description || description}"
                              </p>
                              <div className="mt-3 flex items-center justify-center gap-2">
                                <span className="px-2.5 py-1 rounded-md bg-aiCyan/20 text-aiCyan text-[9px] font-bold">🚀 1-Click Automation</span>
                                <span className="px-2.5 py-1 rounded-md bg-aiBlue/20 text-aiBlue text-[9px] font-bold">⚡ Enterprise Ready</span>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 2. APP DASHBOARD SCENE (Future Main Interface - Dynamic UI/UX Layout) */}
                        {(activeScene.visual_type === 'app-dashboard' || activeScene.visual_type === 'ui-mockup') && (
                          <div className={`w-full max-w-xl space-y-3 p-4 rounded-2xl shadow-2xl relative overflow-hidden transition-all ${
                            uiStyle === 'glassmorphism'
                              ? 'bg-white/[0.03] backdrop-blur-xl border border-white/20'
                              : uiStyle === 'executive-minimal'
                                ? 'bg-[#0a0d14] border border-slate-800'
                                : uiStyle === 'split-code'
                                  ? 'bg-[#070b12] border border-cyan-500/30 font-mono'
                                  : 'bg-[#060b13] border border-white/10'
                          }`}>
                            {/* App Header Bar */}
                            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-aiCyan to-aiBlue flex items-center justify-center font-bold text-[10px] text-black">
                                  {title.charAt(0)}
                                </div>
                                <span className="text-xs font-bold text-white tracking-wide">{title}</span>
                                <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono">v1.0 Live UI Preview</span>
                              </div>
                              <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
                                <span>UI Layout: <strong className="text-aiCyan uppercase">{uiStyle}</strong></span>
                              </div>
                            </div>

                            {/* DOMAIN SPECIFIC FRONTEND MOCKUP RENDERING */}
                            {domain.toLowerCase().includes('fintech') || domain.toLowerCase().includes('bank') || domain.toLowerCase().includes('crypto') ? (
                              /* 🏦 FINTECH / CRYPTO FRONTEND DESIGN MOCKUP */
                              <div className="space-y-2.5">
                                <div className="p-3 bg-gradient-to-r from-emerald-500/10 via-cyan-500/10 to-transparent border border-emerald-500/20 rounded-xl flex justify-between items-center">
                                  <div>
                                    <span className="text-[9px] text-slate-400 uppercase block font-mono">Vault Balance</span>
                                    <span className="text-base font-extrabold text-white tracking-tight">$142,850.00 USD</span>
                                  </div>
                                  <div className="text-right">
                                    <span className="text-[9px] text-emerald-400 font-bold block">+18.4% 24h Vol</span>
                                    <span className="text-[8px] text-slate-500 font-mono">Anti-Fraud Score: 0.02%</span>
                                  </div>
                                </div>
                                <div className="grid grid-cols-3 gap-2 text-[10px]">
                                  <div className="p-2 bg-white/[0.03] border border-white/5 rounded-lg text-slate-300">
                                    <span className="text-[8px] text-slate-500 block">BTC / USD</span>
                                    <span className="font-bold text-emerald-400">$94,200</span>
                                  </div>
                                  <div className="p-2 bg-white/[0.03] border border-white/5 rounded-lg text-slate-300">
                                    <span className="text-[8px] text-slate-500 block">ETH / USD</span>
                                    <span className="font-bold text-aiCyan">$3,450</span>
                                  </div>
                                  <div className="p-2 bg-white/[0.03] border border-white/5 rounded-lg text-slate-300">
                                    <span className="text-[8px] text-slate-500 block">Ledger Status</span>
                                    <span className="font-bold text-purple-400">Verified</span>
                                  </div>
                                </div>
                              </div>
                            ) : domain.toLowerCase().includes('health') || domain.toLowerCase().includes('medical') || domain.toLowerCase().includes('patient') ? (
                              /* 🏥 HEALTHCARE FRONTEND DESIGN MOCKUP */
                              <div className="space-y-2.5">
                                <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl flex justify-between items-center">
                                  <div>
                                    <span className="text-[9px] text-rose-300 uppercase block font-mono">Patient Vital Telemetry Stream</span>
                                    <span className="text-sm font-bold text-white">ECG Pulse: 72 BPM • SpO2 98%</span>
                                  </div>
                                  <span className="text-[9px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono">HIPAA Encrypted</span>
                                </div>
                                <div className="grid grid-cols-3 gap-2 text-[10px]">
                                  <div className="p-2 bg-white/[0.03] border border-white/5 rounded-lg text-slate-300">
                                    <span className="text-[8px] text-slate-500 block">Blood Pressure</span>
                                    <span className="font-bold text-emerald-400">120 / 80 mmHg</span>
                                  </div>
                                  <div className="p-2 bg-white/[0.03] border border-white/5 rounded-lg text-slate-300">
                                    <span className="text-[8px] text-slate-500 block">Biomarker Scan</span>
                                    <span className="font-bold text-aiCyan">Normal</span>
                                  </div>
                                  <div className="p-2 bg-white/[0.03] border border-white/5 rounded-lg text-slate-300">
                                    <span className="text-[8px] text-slate-500 block">EHR Sync</span>
                                    <span className="font-bold text-purple-400">100% Live</span>
                                  </div>
                                </div>
                              </div>
                            ) : domain.toLowerCase().includes('cyber') || domain.toLowerCase().includes('security') ? (
                              /* 🛡️ CYBERSECURITY SOC FRONTEND DESIGN MOCKUP */
                              <div className="space-y-2.5 font-mono">
                                <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl flex justify-between items-center">
                                  <div>
                                    <span className="text-[9px] text-blue-300 uppercase block">Zero-Trust SOC Matrix</span>
                                    <span className="text-sm font-bold text-white">Threat Shield Active • 0 High Vulnerabilities</span>
                                  </div>
                                  <span className="text-[9px] px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 font-mono">99.9% Shielded</span>
                                </div>
                                <div className="grid grid-cols-3 gap-2 text-[10px]">
                                  <div className="p-2 bg-white/[0.03] border border-white/5 rounded-lg text-slate-300">
                                    <span className="text-[8px] text-slate-500 block">AST Scanner</span>
                                    <span className="font-bold text-emerald-400">Clean Pass</span>
                                  </div>
                                  <div className="p-2 bg-white/[0.03] border border-white/5 rounded-lg text-slate-300">
                                    <span className="text-[8px] text-slate-500 block">Sandbox Runner</span>
                                    <span className="font-bold text-aiCyan">Isolated</span>
                                  </div>
                                  <div className="p-2 bg-white/[0.03] border border-white/5 rounded-lg text-slate-300">
                                    <span className="text-[8px] text-slate-500 block">Firewall Latency</span>
                                    <span className="font-bold text-purple-400">8ms</span>
                                  </div>
                                </div>
                              </div>
                            ) : domain.toLowerCase().includes('e-commerce') || domain.toLowerCase().includes('store') || domain.toLowerCase().includes('retail') || domain.toLowerCase().includes('amazon') ? (
                              /* 🛒 E-COMMERCE MULTI-PAGE APP SIMULATOR */
                              renderMultiPageWebAppSimulator()
                            ) : domain.toLowerCase().includes('ai') || domain.toLowerCase().includes('machine') ? (
                              /* 🤖 AI / ML RAG WORKBENCH FRONTEND DESIGN MOCKUP */
                              <div className="space-y-2.5">
                                <div className="p-3 bg-aiCyan/10 border border-aiCyan/20 rounded-xl flex justify-between items-center">
                                  <div>
                                    <span className="text-[9px] text-aiCyan uppercase block font-mono">Semantic RAG Vector Workbench</span>
                                    <span className="text-sm font-bold text-white">1.2M Embeddings • 12ms Inference Latency</span>
                                  </div>
                                  <span className="text-[9px] px-2 py-0.5 rounded bg-aiCyan/20 text-aiCyan font-mono">GPT-4o / RAG</span>
                                </div>
                                <div className="grid grid-cols-3 gap-2 text-[10px]">
                                  <div className="p-2 bg-white/[0.03] border border-white/5 rounded-lg text-slate-300">
                                    <span className="text-[8px] text-slate-500 block">Model Accuracy</span>
                                    <span className="font-bold text-emerald-400">99.4% Optimal</span>
                                  </div>
                                  <div className="p-2 bg-white/[0.03] border border-white/5 rounded-lg text-slate-300">
                                    <span className="text-[8px] text-slate-500 block">Token Counter</span>
                                    <span className="font-bold text-aiCyan">1,420 Tokens</span>
                                  </div>
                                  <div className="p-2 bg-white/[0.03] border border-white/5 rounded-lg text-slate-300">
                                    <span className="text-[8px] text-slate-500 block">Agent Status</span>
                                    <span className="font-bold text-purple-400">Active</span>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              /* 💻 DEVOPS / SAAS FRONTEND DESIGN MOCKUP */
                              <div className="space-y-2.5">
                                <div className="grid grid-cols-4 gap-2 text-[10px]">
                                  <div className="p-2 bg-white/[0.03] border border-white/5 rounded-lg text-slate-300">
                                    <span className="text-[8px] text-slate-500 block">Active Devs</span>
                                    <span className="font-bold text-white">24.8k</span>
                                  </div>
                                  <div className="p-2 bg-white/[0.03] border border-white/5 rounded-lg text-slate-300">
                                    <span className="text-[8px] text-slate-500 block">CI/CD Pipeline</span>
                                    <span className="font-bold text-emerald-400">Build Succeeded</span>
                                  </div>
                                  <div className="p-2 bg-white/[0.03] border border-white/5 rounded-lg text-slate-300">
                                    <span className="text-[8px] text-slate-500 block">Avg Latency</span>
                                    <span className="font-bold text-aiCyan">18ms</span>
                                  </div>
                                  <div className="p-2 bg-white/[0.03] border border-white/5 rounded-lg text-slate-300">
                                    <span className="text-[8px] text-slate-500 block">Uptime</span>
                                    <span className="font-bold text-purple-400">99.99%</span>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Simulated Live Feed Visual Footer */}
                            <div className="p-2.5 bg-white/[0.02] border border-white/[0.05] rounded-xl flex items-center justify-between">
                              <span className="text-[9px] text-slate-400">Live Stack: <strong>{preferredTech[0] || 'React'}</strong> + <strong>{preferredTech[1] || 'Node.js'}</strong></span>
                              <div className="flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                                <span className="text-[8px] text-emerald-400 font-mono">LIVE PREVIEW READY</span>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 3. FEATURE INTERACTION SCENE (Core Action In-Action) */}
                        {(activeScene.visual_type === 'feature-interaction' || activeScene.visual_type === 'code-sandbox') && (
                          <div className="w-full max-w-lg bg-[#070d18] border border-aiCyan/30 rounded-2xl p-5 shadow-2xl space-y-4 relative">
                            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                              <div className="flex items-center gap-2">
                                <Zap className="w-4 h-4 text-aiCyan" />
                                <span className="text-xs font-bold text-slate-100">{activeScene.visual_data.featureName || "Smart AI Automation Engine"}</span>
                              </div>
                              <span className="text-[9px] font-mono px-2 py-0.5 bg-aiCyan/20 text-aiCyan rounded-full">Interactive Demo</span>
                            </div>

                            {/* Action Simulation Box */}
                            <div className="p-4 bg-black/50 border border-white/10 rounded-xl space-y-3 text-center relative overflow-hidden">
                              <div className="flex items-center justify-between text-xs text-slate-300">
                                <span>Feature Action Trigger:</span>
                                <span className="font-mono text-aiCyan">POST /api/v1/automate</span>
                              </div>

                              {/* Interactive Click Button Mockup */}
                              <div className="relative inline-block my-2">
                                <button className="px-5 py-2.5 bg-gradient-to-r from-aiCyan to-aiBlue text-black font-extrabold text-xs rounded-xl shadow-glow-cyan flex items-center gap-2 mx-auto cursor-default">
                                  <Sparkles className="w-3.5 h-3.5 fill-black" />
                                  <span>{activeScene.visual_data.actionLabel || "Trigger AI Recommendation"}</span>
                                </button>
                                {/* Animated Cursor Icon clicking the button */}
                                <div className="absolute -bottom-2 -right-2 text-white animate-bounce">
                                  <MousePointer className="w-5 h-5 text-amber-300 fill-amber-300 drop-shadow-md" />
                                </div>
                              </div>

                              {/* Live Process Result Output */}
                              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg flex items-center justify-between text-left">
                                <div className="space-y-0.5">
                                  <span className="text-[10px] font-bold text-emerald-400 block">✓ {activeScene.visual_data.outputHeader || "Result Generated in 18ms"}</span>
                                  <span className="text-[9px] text-slate-400 block">AI Confidence Score: {activeScene.visual_data.confidenceScore || "99.4%"}</span>
                                </div>
                                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 4. MULTI-DEVICE SCENE (Cross-Platform Showcase) */}
                        {(activeScene.visual_type === 'multi-device' || activeScene.visual_type === 'tech-stack') && (
                          <div className="w-full max-w-xl space-y-3 text-center">
                            <h4 className="text-xs text-slate-400 uppercase tracking-widest font-mono font-semibold">
                              Seamless Responsive Multi-Device Experience
                            </h4>
                            
                            <div className="grid grid-cols-3 gap-3 items-end pt-2">
                              {/* 💻 Desktop Frame */}
                              <div className="p-3 bg-[#080e1a] border border-white/10 rounded-xl space-y-2 flex flex-col items-center">
                                <Monitor className="w-6 h-6 text-aiCyan" />
                                <span className="text-[10px] font-bold text-slate-200">Desktop App</span>
                                <div className="w-full h-12 bg-white/[0.04] rounded-md border border-white/10 flex items-center justify-center text-[8px] text-slate-400 font-mono">
                                  1920x1080 4K
                                </div>
                              </div>

                              {/* 📱 Tablet Frame */}
                              <div className="p-3 bg-[#080e1a] border border-white/10 rounded-xl space-y-2 flex flex-col items-center">
                                <Tablet className="w-6 h-6 text-aiBlue" />
                                <span className="text-[10px] font-bold text-slate-200">Tablet View</span>
                                <div className="w-full h-14 bg-white/[0.04] rounded-md border border-white/10 flex items-center justify-center text-[8px] text-slate-400 font-mono">
                                  iPad Pro UI
                                </div>
                              </div>

                              {/* 📱 Mobile Frame */}
                              <div className="p-3 bg-[#080e1a] border border-white/10 rounded-xl space-y-2 flex flex-col items-center">
                                <Smartphone className="w-6 h-6 text-purple-400" />
                                <span className="text-[10px] font-bold text-slate-200">Mobile App</span>
                                <div className="w-full h-16 bg-white/[0.04] rounded-md border border-white/10 flex items-center justify-center text-[8px] text-slate-400 font-mono">
                                  iOS & Android
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 5. PRODUCT LAUNCH SCENE (Outro Call-To-Action) */}
                        {(activeScene.visual_type === 'product-launch' || activeScene.visual_type === 'outro') && (
                          <div className="text-center space-y-4 max-w-md w-full">
                            <div className="w-14 h-14 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-2xl flex items-center justify-center mx-auto shadow-glow-cyan animate-bounce-slow">
                              <Star className="w-7 h-7 text-emerald-400 fill-emerald-400" />
                            </div>

                            <div className="space-y-1">
                              <h4 className="text-lg font-black text-white uppercase tracking-wider">
                                Ready for Launch
                              </h4>
                              <p className="text-xs text-slate-400">
                                {title} is fully designed & engineered for peak performance
                              </p>
                            </div>

                            {/* Launch Stats row */}
                            <div className="grid grid-cols-3 gap-2.5 py-1">
                              {activeScene.visual_data.stats ? (
                                activeScene.visual_data.stats.map((st: any, i: number) => (
                                  <div key={i} className="p-2 bg-white/[0.03] border border-white/10 rounded-xl">
                                    <span className="text-[8px] text-slate-400 uppercase font-mono block">{st.label}</span>
                                    <span className="text-xs font-extrabold text-aiCyan mt-0.5 block">{st.value}</span>
                                  </div>
                                ))
                              ) : (
                                <div className="col-span-3 text-xs text-slate-400">Production Ready Build Spec</div>
                              )}
                            </div>

                            {/* Primary Call to Action button */}
                            <button className="px-6 py-2.5 bg-gradient-to-r from-aiCyan to-aiBlue text-black font-extrabold text-xs rounded-xl shadow-glow-cyan flex items-center gap-2 mx-auto cursor-pointer hover:scale-105 transition-transform">
                              <span>{activeScene.visual_data.ctaText || "Launch Product Workspace"}</span>
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          </div>
                        )}

                      </div>

                      {/* BOTTOM SUBTITLE CAPTION PILL OVERLAY */}
                      <div className="w-full flex justify-center pb-2 relative z-10">
                        <div className="px-5 py-2.5 rounded-full bg-black/80 border border-white/[0.06] backdrop-blur-md max-w-lg text-center shadow-lg shadow-black/80">
                          <p className="text-[10.5px] text-slate-200 leading-normal font-sans tracking-wide">
                            {activeScene.narration}
                          </p>
                        </div>
                      </div>

                    </div>
                  )}

                </div>

                {/* TIMELINE PLAYER CONTROLS FOOTER */}
                <div className="border-t border-darkBorder bg-[#080d17] p-4.5 space-y-3.5">
                  
                  {/* Progress slider bar & Timer row */}
                  <div className="flex items-center gap-4.5">
                    <input 
                      type="range"
                      min={0}
                      max={script.total_duration}
                      step={0.1}
                      value={currentTime}
                      onChange={(e) => handleSeek(parseFloat(e.target.value))}
                      className="flex-1 accent-aiCyan h-1 bg-white/10 rounded-full appearance-none cursor-pointer"
                    />
                    <span className="text-[10px] font-mono text-slate-400 shrink-0 select-none">
                      {Math.floor(currentTime / 60).toString().padStart(2, '0')}:
                      {Math.floor(currentTime % 60).toString().padStart(2, '0')} / 
                      {Math.floor(script.total_duration / 60).toString().padStart(2, '0')}:
                      {Math.floor(script.total_duration % 60).toString().padStart(2, '0')}
                    </span>
                  </div>

                  {/* Buttons Row */}
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    
                    {/* Left: Play Speed and theme togglers */}
                    <div className="flex items-center gap-3.5 shrink-0">
                      <button 
                        onClick={handlePlayToggle}
                        className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white hover:bg-white/10 active:scale-95 transition-all cursor-pointer shadow-md"
                      >
                        {isPlaying ? <Pause className="w-4 h-4 text-aiCyan" /> : <Play className="w-4 h-4 fill-white text-white ml-0.5" />}
                      </button>

                      {/* Playback rate select */}
                      <select 
                        value={playbackSpeed}
                        onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
                        className="bg-white/5 border border-white/10 hover:border-white/20 text-slate-300 text-[10px] px-2.5 py-1.5 rounded-lg focus:outline-none cursor-pointer"
                      >
                        <option value="0.5" className="bg-darkBg">0.5x</option>
                        <option value="1.0" className="bg-darkBg">1.0x (Normal)</option>
                        <option value="1.5" className="bg-darkBg">1.5x</option>
                        <option value="2.0" className="bg-darkBg">2.0x</option>
                      </select>

                      {/* Theme selection style */}
                      <select 
                        value={theme}
                        onChange={(e) => setTheme(e.target.value as any)}
                        className="bg-white/5 border border-white/10 hover:border-white/20 text-slate-300 text-[10px] px-2.5 py-1.5 rounded-lg focus:outline-none cursor-pointer"
                      >
                        <option value="neon-cyber" className="bg-darkBg">Cyberpunk Neon</option>
                        <option value="obsidian-gold" className="bg-darkBg">Obsidian Gold</option>
                        <option value="ocean-blue" className="bg-darkBg">Ocean Blue</option>
                      </select>
                    </div>

                    {/* Middle: Speech Engine Synthesis settings */}
                    <div className="flex items-center gap-3 py-1 px-3 bg-white/[0.02] border border-white/[0.04] rounded-xl max-w-xs xl:max-w-md shrink-0">
                      <button 
                        onClick={() => setIsNarrating(!isNarrating)}
                        className={`flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-md transition-all cursor-pointer ${
                          isNarrating 
                            ? 'bg-aiCyan/10 text-aiCyan border border-aiCyan/25' 
                            : 'bg-white/5 text-slate-500 border border-white/10'
                        }`}
                      >
                        <Languages className="w-3.5 h-3.5" />
                        <span>{isNarrating ? "Voice ON" : "Muted"}</span>
                      </button>

                      {isNarrating && voices.length > 0 && (
                        <select 
                          value={selectedVoiceName}
                          onChange={(e) => setSelectedVoiceName(e.target.value)}
                          className="bg-transparent text-slate-400 text-[9px] border-none focus:outline-none max-w-[120px] truncate cursor-pointer"
                        >
                          {voices.map((v, i) => (
                            <option key={i} value={v.name} className="bg-darkBg text-slate-300">
                              {v.name} ({v.lang})
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    {/* Right: Sound volume slider */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button 
                        onClick={() => setIsMuted(!isMuted)}
                        className="text-slate-400 hover:text-white"
                      >
                        {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
                      </button>
                      <input 
                        type="range"
                        min={0}
                        max={1}
                        step={0.1}
                        value={volume}
                        onChange={(e) => {
                          setVolume(parseFloat(e.target.value));
                          if (isMuted) setIsMuted(false);
                        }}
                        className="w-16 accent-aiCyan h-1"
                      />
                    </div>

                  </div>

                </div>
              </div>
            )}

              {/* Storyboard timeline list */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-darkBorder pb-2.5 no-print">
                  <h3 className="font-bold text-xs text-slate-400 uppercase tracking-widest px-1">Compiled Walkthrough Storyboard</h3>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={handleExportMP4Video}
                      disabled={isRecordingMP4}
                      className={`px-3 py-1.5 border rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer ${
                        isRecordingMP4 
                          ? 'bg-red-500/20 border-red-500/50 text-red-400 animate-pulse' 
                          : 'bg-cyan-500/10 hover:bg-cyan-500/20 border-cyan-500/30 text-cyan-300'
                      }`}
                    >
                      <Film className="w-3 h-3 text-cyan-400" />
                      <span>{isRecordingMP4 ? `Recording... (${recordingSeconds}s)` : "Export MP4 Video"}</span>
                    </button>
                    <button 
                      onClick={copyStoryboardJson}
                      className="px-3 py-1.5 bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.06] text-slate-300 hover:text-white rounded-lg text-[10px] font-semibold transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-3 h-3 text-aiCyan" />
                      <span>{copiedScript ? "Copied!" : "Copy JSON"}</span>
                    </button>
                    <button 
                      onClick={handlePrint}
                      className="px-3 py-1.5 bg-[#0e1628] hover:bg-[#152037] border border-white/[0.06] text-slate-200 rounded-lg text-[10px] font-semibold transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3 h-3 text-aiBlue" />
                      <span>Print Storyboard Document</span>
                    </button>
                  </div>
                </div>

                {/* Printable Storyboard View & normal view */}
                <div className="grid grid-cols-1 gap-3">
                  {script.scenes.map((scene: Scene) => {
                    const start = getSceneStartTime(scene.id);
                    const isSceneActive = activeScene?.id === scene.id;
                    return (
                      <div 
                        key={scene.id}
                        onClick={() => handleSeek(start)}
                        className={`p-4.5 rounded-2xl border transition-all text-left flex gap-4 cursor-pointer group ${
                          isSceneActive 
                            ? 'border-aiCyan/40 bg-aiCyan/[0.01] shadow-glow-cyan/5' 
                            : 'border-white/[0.04] bg-[#070b13]/60 hover:bg-white/[0.01] hover:border-white/[0.08]'
                        }`}
                      >
                        {/* Thumbnail visual mockup representation */}
                        <div className="w-16 h-12 bg-black rounded-lg border border-white/5 flex items-center justify-center shrink-0 text-slate-600 group-hover:text-slate-400 transition-colors">
                          {scene.visual_type === 'intro' && <Video className="w-5 h-5 text-aiCyan" />}
                          {scene.visual_type === 'tech-stack' && <Cpu className="w-5 h-5 text-aiBlue" />}
                          {scene.visual_type === 'code-sandbox' && <Code2 className="w-5 h-5 text-purple-400" />}
                          {scene.visual_type === 'ui-mockup' && <LayoutDashboard className="w-5 h-5 text-amber-400" />}
                          {scene.visual_type === 'outro' && <Server className="w-5 h-5 text-emerald-400" />}
                        </div>

                        {/* Details */}
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex justify-between items-start gap-2">
                            <h4 className="text-xs font-bold text-slate-200 group-hover:text-white transition-colors truncate">
                              Scene {scene.id}: {scene.title}
                            </h4>
                            <span className="text-[9px] font-mono text-slate-500 shrink-0 font-semibold uppercase tracking-wider bg-white/5 px-2 py-0.5 rounded">
                              {start}s - {start + scene.duration}s ({scene.duration}s)
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400 font-light leading-normal line-clamp-2">
                            {scene.narration}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>

            </div>
          )}

        </div>

      </div>

      {/* API Key Modal */}
      {showApiKeyModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-[#0b0f19] border border-cyan-500/30 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Key className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">AI Video Provider Credentials</h3>
              </div>
              <button 
                onClick={() => setShowApiKeyModal(false)}
                className="text-slate-400 hover:text-white text-xs font-mono"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Enter your <strong>Replicate API Token</strong> (`r8_...`) or <strong>Fal.ai Key</strong> to generate cloud AI videos using text-to-video models like Stable Video Diffusion or HunyuanVideo.
            </p>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Replicate / Fal API Token</label>
              <input 
                type="password"
                value={replicateApiKey}
                onChange={(e) => setReplicateApiKey(e.target.value)}
                placeholder="r8_xxxxxxxxxxxxxxxxxxxxxxxxxx"
                className="w-full px-3 py-2.5 bg-black/60 border border-white/10 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-400 font-mono"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button 
                type="button"
                onClick={() => setShowApiKeyModal(false)}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
              <button 
                type="button"
                onClick={() => setShowApiKeyModal(false)}
                className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white rounded-xl text-xs font-bold shadow-glow-cyan cursor-pointer"
              >
                Save Credentials
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
