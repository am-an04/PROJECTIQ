import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck, Lock, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';

export const ResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || !confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    setError('');

    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
    }, 1200);
  };

  return (
    <div className="bg-[#040805] min-h-screen text-slate-100 flex items-center justify-center relative overflow-hidden font-sans px-4">
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none"></div>
      <div className="absolute w-[450px] h-[450px] bg-emerald-500/15 rounded-full blur-[140px] pointer-events-none top-1/4 left-1/4 animate-pulse-slow"></div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 via-emerald-500 to-green-400 flex items-center justify-center shadow-[0_0_25px_rgba(16,185,129,0.5)] border border-emerald-400/40 mb-3">
            <ShieldCheck className="w-6 h-6 text-black font-bold" />
          </div>
          <h2 className="font-bold text-2xl tracking-wide text-white">Choose New Password</h2>
          <p className="text-emerald-400 text-xs mt-1 font-semibold">Set a secure, strong password for your workspace access</p>
        </div>

        <div className="glass-panel p-8 rounded-3xl border border-emerald-500/30 shadow-[0_20px_50px_rgba(0,0,0,0.9)] relative">
          {error && (
            <div className="mb-4 p-3.5 rounded-xl border border-red-500/40 bg-red-950/40 text-red-400 text-xs font-semibold flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping inline-block"></span>
              <span>{error}</span>
            </div>
          )}

          {success ? (
            <div className="text-center space-y-4 py-4">
              <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-slate-100">Password Changed</h3>
              <p className="text-slate-400 text-xs leading-relaxed max-w-xs mx-auto">
                Your password has been successfully updated. You can now use your new password to sign in.
              </p>
              <button 
                onClick={() => navigate('/login')}
                className="btn-green-primary w-full mt-4 flex items-center justify-center gap-1.5 py-3.5 rounded-xl text-xs font-extrabold shadow-[0_0_20px_rgba(16,185,129,0.4)]"
              >
                <span>Back to Login</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">New Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-emerald-400" />
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••" 
                    className="w-full pl-11 pr-4 py-3 bg-black/40 border border-emerald-500/20 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400/50 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-emerald-400" />
                  <input 
                    type="password" 
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••" 
                    className="w-full pl-11 pr-4 py-3 bg-black/40 border border-emerald-500/20 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400/50 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition-all"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="btn-green-primary w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-extrabold shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all disabled:opacity-50 disabled:pointer-events-none"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span>Reset Password</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {!success && (
            <>
              <div className="h-[1px] bg-emerald-500/20 my-5"></div>
              <button 
                onClick={() => navigate('/login')}
                className="flex items-center gap-2 text-xs text-slate-400 hover:text-emerald-400 font-medium transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Login</span>
              </button>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
};

