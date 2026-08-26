import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import { formatCurrency } from '../utils/formatters';
import { Repeat, Sparkles, IndianRupee, Calendar, AlertTriangle } from 'lucide-react';

export const RecurringExpenses = () => {
  const { data: recurringData, isLoading: recurringLoading } = useQuery({
    queryKey: ['recurring'],
    queryFn: async () => {
      const res = await api.get('/recurring');
      return res.data.data;
    },
  });

  const { data: detectedSubs, isLoading: subsLoading } = useQuery({
    queryKey: ['detectedSubscriptions'],
    queryFn: async () => {
      const res = await api.get('/ai/subscriptions');
      return res.data.data;
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl md:text-3xl font-extrabold gradient-heading">
            Recurring & Subscriptions
          </h1>
          <span className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/30">
            <IndianRupee className="w-3.5 h-3.5" /> INR (₹)
          </span>
        </div>
        <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">Track repeating bills, active software subscriptions, and AI-detected recurring payments.</p>
      </div>

      {/* AI Subscription Detector Banner */}
      <div className="glass-card-3d p-6 border-pink-500/40 space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-pink-500/20 text-pink-400">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-200">Groq AI Detected Subscriptions</h2>
            <p className="text-xs text-slate-400">Automatically identified from your recurring expense patterns</p>
          </div>
        </div>

        {subsLoading ? (
          <div className="flex items-center justify-center py-6">
            <div className="w-8 h-8 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : !detectedSubs || detectedSubs.length === 0 ? (
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-center space-y-2">
            <AlertTriangle className="w-8 h-8 text-yellow-400 mx-auto opacity-60" />
            <p className="text-sm text-slate-400">No active subscription patterns detected yet in your expense logs.</p>
            <p className="text-xs text-slate-500">Add more expense entries and the AI will identify recurring patterns automatically.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {detectedSubs.map((sub, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-slate-900/80 border border-pink-800/40 hover:border-pink-500/40 transition-all space-y-2 group"
              >
                <div className="flex items-center justify-between">
                  <p className="font-bold text-sm text-slate-200 group-hover:text-pink-300 transition-colors">{sub.name}</p>
                  <span className="font-extrabold text-indigo-300 text-sm">{formatCurrency(sub.amount)}</span>
                </div>
                <p className="text-xs text-slate-500">{sub.occurrences} billing cycles logged</p>
                <div className="flex items-center gap-1 text-[11px] text-pink-400 font-semibold">
                  <Repeat className="w-3 h-3" />
                  <span>Auto-detected recurring</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recurring Expenses List */}
      <div className="glass-card-3d overflow-hidden">
        <div className="p-4 border-b border-slate-800/80 flex items-center gap-3">
          <Calendar className="w-5 h-5 text-indigo-400" />
          <h2 className="font-bold text-slate-200">Scheduled Recurring Expenses</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/90 text-xs uppercase text-slate-400 border-b border-slate-800">
                <th className="p-4">Title</th>
                <th className="p-4">Category</th>
                <th className="p-4">Frequency</th>
                <th className="p-4">Amount (₹)</th>
                <th className="p-4">Next Due</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-sm">
              {recurringLoading ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-400">Loading recurring expenses...</td>
                </tr>
              ) : !recurringData || recurringData.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-400">No scheduled recurring expenses. Add recurring bills like rent, EMI, or subscriptions.</td>
                </tr>
              ) : (
                recurringData.map((r) => (
                  <tr key={r._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-4 font-semibold text-slate-200">{r.title}</td>
                    <td className="p-4">
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-950/80 text-indigo-300 border border-indigo-800/50">
                        {r.category}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-purple-950/80 text-purple-300 border border-purple-800/50 capitalize">
                        {r.frequency}
                      </span>
                    </td>
                    <td className="p-4 font-bold text-rose-400">{formatCurrency(r.amount)}</td>
                    <td className="p-4 text-slate-400 text-xs">{r.nextDueDate ? new Date(r.nextDueDate).toLocaleDateString('en-IN') : '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
