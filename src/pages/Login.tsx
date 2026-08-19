import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { api } from '../api';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      // 1. Attempt authentication with Node.js backend API
      const res = await api.auth.login({ email, password });
      if (res.data && res.data.success) {
        localStorage.setItem('token', res.data.data.tokens.accessToken);
        localStorage.setItem('user', JSON.stringify(res.data.data.user));
        window.dispatchEvent(new Event('user-profile-updated'));
        setLoading(false);
        navigate('/dashboard');
        return;
      } else {
        setError(res.data?.message || 'Invalid email or password.');
        setLoading(false);
        return;
      }
    } catch (err: any) {
      // 2. Handle HTTP response errors from backend (e.g. 401 Unauthorized, 400 Bad Request)
      if (err.response) {
        const serverMsg = err.response.data?.message || err.response.data?.error || 'Invalid credentials. Please check your email and password.';
        setError(serverMsg);
        setLoading(false);
        return;
      }

      // 3. Backend is offline / unreachable -> Fallback with STRICT password validation
      console.warn('Backend server offline. Verifying credentials against local secure store.');

      // Check registered users in local storage first
      const storedUsersRaw = localStorage.getItem('registered_users');
      const registeredUsers: Array<{ name: string; email: string; password: string }> = storedUsersRaw ? JSON.parse(storedUsersRaw) : [];

      const foundUser = registeredUsers.find(u => u.email.toLowerCase() === email.toLowerCase());

      if (foundUser) {
        if (foundUser.password !== password) {
          setError('Access Denied: Incorrect password entered.');
          setLoading(false);
          return;
        }
        // Valid local registered user
        localStorage.setItem('token', 'mock_jwt_token_2026');
        localStorage.setItem('user', JSON.stringify({ name: foundUser.name, email: foundUser.email, role: 'user' }));
        window.dispatchEvent(new Event('user-profile-updated'));
        setLoading(false);
        navigate('/dashboard');
        return;
      }

      // Predefined default demo accounts with strict password checking
      const demoAccounts: Record<string, { name: string; pass: string }> = {
        'demo@projectiq.ai': { name: 'Demo Architect', pass: 'password123' },
        'admin@projectiq.ai': { name: 'Admin Lead', pass: 'admin123' },
        'engineer@projectiq.ai': { name: 'Lead Engineer', pass: 'password123' }
      };

      const matchedDemo = demoAccounts[email.toLowerCase()];
      if (matchedDemo) {
        if (matchedDemo.pass !== password) {
          setError('Access Denied: Incorrect password. Demo credentials require valid password.');
          setLoading(false);
          return;
        }
        localStorage.setItem('token', 'mock_jwt_token_2026');
        localStorage.setItem('user', JSON.stringify({ name: matchedDemo.name, email, role: 'user' }));
        window.dispatchEvent(new Event('user-profile-updated'));
        setLoading(false);
        navigate('/dashboard');
        return;
      }

      // Reject unknown email/password combinations
      setError('Invalid credentials. Email or password is incorrect.');
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#040805] min-h-screen text-slate-100 flex items-center justify-center relative overflow-hidden font-sans px-4">
      {/* Background patterns in Matrix Black & Emerald Green */}
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none"></div>
      <div className="absolute w-[500px] h-[500px] bg-emerald-500/15 rounded-full blur-[140px] pointer-events-none top-1/4 left-1/4 animate-pulse-slow"></div>
      <div className="absolute w-[350px] h-[350px] bg-emerald-900/20 rounded-full blur-[100px] pointer-events-none bottom-1/4 right-1/4"></div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md"
      >
        {/* Branding header */}
        <div className="flex flex-col items-center mb-8 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 via-emerald-500 to-green-400 flex items-center justify-center shadow-[0_0_25px_rgba(16,185,129,0.5)] border border-emerald-400/40 mb-3">
            <ShieldCheck className="w-6 h-6 text-black font-bold" />
          </div>
          <h2 className="font-black text-2xl tracking-wide text-white">Welcome Back to ProjectIQ</h2>
          <p className="text-emerald-400 text-xs mt-1 font-bold uppercase tracking-wider">Emerald Cyber Security Portal</p>
        </div>

        {/* Card Form */}
        <div className="glass-panel p-8 rounded-3xl border border-emerald-500/30 shadow-[0_20px_50px_rgba(0,0,0,0.9)] relative">
          {error && (
            <div className="mb-5 p-3.5 rounded-xl border border-red-500/40 bg-red-950/40 text-red-400 text-xs font-semibold flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping inline-block"></span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-emerald-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="engineer@projectiq.ai"
                  className="w-full pl-11 pr-4 py-3 bg-black/40 border border-emerald-500/20 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400/50 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition-all"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">Password</label>
                <span
                  onClick={() => navigate('/forgot-password')}
                  className="text-xs text-emerald-400 hover:text-emerald-300 hover:underline cursor-pointer font-semibold"
                >
                  Forgot Password?
                </span>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-emerald-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-11 py-3 bg-black/40 border border-emerald-500/20 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400/50 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-emerald-400"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="btn-green-primary w-full py-3.5 rounded-xl font-extrabold text-sm shadow-[0_0_20px_rgba(16,185,129,0.4)] flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <span>Verifying Security Access...</span>
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-slate-400">
            Don't have an account?{' '}
            <span
              onClick={() => navigate('/register')}
              className="text-emerald-400 font-bold hover:underline cursor-pointer ml-1"
            >
              Create Account
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

