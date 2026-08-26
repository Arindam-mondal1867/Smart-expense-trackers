import React, { useState } from 'react';
import api from '../services/api';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Send, Wallet, Sparkles, CheckCircle2, IndianRupee } from 'lucide-react';

export const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');
    setError('');
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setMsg(res.data.message || 'Password reset link has been dispatched to your email.');
    } catch (err) {
      setError(err.response?.data?.message || 'Request failed. Please check the email address.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-950 text-white relative overflow-hidden bg-ambient-grid">
      {/* Background Glow Orbs */}
      <div className="orb-glow-purple -top-32 -left-32"></div>
      <div className="orb-glow-indigo -bottom-32 -right-32"></div>

      <div className="glass-card-3d w-full max-w-md p-8 space-y-6 relative z-10 border-indigo-500/30">
        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-xs text-indigo-400 font-semibold hover:text-indigo-300 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Sign In
        </Link>

        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 mx-auto flex items-center justify-center shadow-xl shadow-indigo-500/40 transform hover:rotate-6 transition-transform">
            <Wallet className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-extrabold bg-gradient-to-r from-indigo-300 via-purple-200 to-pink-300 bg-clip-text text-transparent">
            Reset Password
          </h1>
          <p className="text-xs text-slate-400">Enter your registered email to receive a password reset token.</p>
        </div>

        {msg && (
          <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-800/60 text-emerald-300 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{msg}</span>
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-800/50 text-rose-300 text-xs font-semibold flex items-center gap-2">
            <span>⚠️</span> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Registered Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-indigo-950/40 border border-indigo-800/40 text-[11px] text-indigo-300 flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-semibold">
              <IndianRupee className="w-3.5 h-3.5 text-emerald-400" /> Operating Currency: ₹ INR
            </span>
            <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-bold text-sm transition-all shadow-lg shadow-indigo-500/30 flex items-center justify-center gap-2 transform active:scale-95 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            {loading ? 'Sending Reset Token...' : 'Send Reset Instructions'}
          </button>
        </form>
      </div>
    </div>
  );
};

