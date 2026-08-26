import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import { formatCurrency, formatDate } from '../utils/formatters';
import { Target, Plus, Trash2, IndianRupee, Sparkles } from 'lucide-react';

export const SavingsGoals = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [depositModalId, setDepositModalId] = useState(null);
  const [depositAmount, setDepositAmount] = useState('');

  const { data: goals, isLoading } = useQuery({
    queryKey: ['savingsGoals'],
    queryFn: async () => {
      const res = await api.get('/savings');
      return res.data.data;
    },
  });

  const createGoalMutation = useMutation({
    mutationFn: (newGoal) => api.post('/savings', newGoal),
    onSuccess: () => {
      queryClient.invalidateQueries(['savingsGoals']);
      setIsModalOpen(false);
      setTitle('');
      setTargetAmount('');
      setTargetDate('');
    },
  });

  const addFundsMutation = useMutation({
    mutationFn: ({ id, amountToAdd }) => api.patch(`/savings/${id}/progress`, { amountToAdd }),
    onSuccess: () => {
      queryClient.invalidateQueries(['savingsGoals']);
      setDepositModalId(null);
      setDepositAmount('');
    },
  });

  const deleteGoalMutation = useMutation({
    mutationFn: (id) => api.delete(`/savings/${id}`),
    onSuccess: () => queryClient.invalidateQueries(['savingsGoals']),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createGoalMutation.mutate({
      title,
      targetAmount: parseFloat(targetAmount),
      targetDate,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl md:text-3xl font-extrabold gradient-heading">
              Savings Goals
            </h1>
            <span className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/30">
              <IndianRupee className="w-3.5 h-3.5" /> INR (₹)
            </span>
          </div>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">Plan and achieve long-term financial targets in Indian Rupees.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-bold text-sm transition-all shadow-lg shadow-indigo-500/30 hover:scale-105"
        >
          <Plus className="w-4 h-4" />
          New Goal (₹)
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full flex items-center justify-center py-12">
            <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : !goals || goals.length === 0 ? (
          <div className="col-span-full glass-card-3d p-10 text-center space-y-3">
            <Target className="w-12 h-12 text-indigo-400 mx-auto opacity-50" />
            <p className="text-slate-400 text-sm">No active savings goals found.</p>
            <p className="text-xs text-slate-500">Create a goal for an emergency fund, home downpayment (गृह ऋण), or vacation!</p>
          </div>
        ) : (
          goals.map((g) => {
            const pct = Math.min(((g.currentAmount / g.targetAmount) * 100).toFixed(0), 100);
            const isComplete = pct >= 100;
            return (
              <div
                key={g._id}
                className={`glass-card-3d p-5 space-y-4 relative overflow-hidden ${isComplete ? 'border-emerald-500/40' : 'border-indigo-500/20'}`}
              >
                {/* Glow accent strip */}
                <div className={`absolute top-0 left-0 right-0 h-0.5 ${isComplete ? 'bg-gradient-to-r from-emerald-400 to-teal-400' : 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500'}`}></div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl ${isComplete ? 'bg-emerald-500/20 text-emerald-400' : 'bg-indigo-500/20 text-indigo-400'}`}>
                      <Target className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-slate-200">{g.title}</h3>
                      <p className="text-xs text-slate-400">Target: {formatDate(g.targetDate)}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteGoalMutation.mutate(g._id)}
                    className="p-2 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold text-slate-300">
                    <span className="text-emerald-400">{formatCurrency(g.currentAmount)} saved</span>
                    <span className="text-slate-400">Goal: {formatCurrency(g.targetAmount)}</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${isComplete ? 'bg-gradient-to-r from-emerald-400 to-teal-400' : 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500'}`}
                      style={{ width: `${pct}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>{pct}% complete</span>
                    <span>{isComplete ? '🎉 Goal Achieved!' : `${formatCurrency(g.targetAmount - g.currentAmount)} remaining`}</span>
                  </div>
                </div>

                <button
                  onClick={() => { setDepositModalId(g._id); setDepositAmount(''); }}
                  className="w-full py-2.5 rounded-xl bg-slate-800/80 border border-slate-700/80 hover:bg-indigo-600/80 hover:border-indigo-500 text-xs font-bold text-slate-300 hover:text-white transition-all"
                >
                  + Add Deposit (₹)
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Deposit Modal */}
      {depositModalId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
          <div className="glass-card-3d w-full max-w-sm p-6 space-y-4 border-emerald-500/30">
            <h2 className="text-lg font-bold text-slate-200">Add Deposit (₹)</h2>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Deposit Amount (₹ INR)</label>
              <div className="relative">
                <span className="absolute left-3.5 top-2.5 text-slate-400 font-bold">₹</span>
                <input
                  type="number"
                  step="0.01"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  placeholder="1000.00"
                  className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl pl-8 pr-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  autoFocus
                />
              </div>
            </div>
            <div className="flex gap-3 justify-end pt-1">
              <button
                onClick={() => setDepositModalId(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 text-sm font-semibold text-slate-300 hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (depositAmount && !isNaN(depositAmount)) {
                    addFundsMutation.mutate({ id: depositModalId, amountToAdd: parseFloat(depositAmount) });
                  }
                }}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-md"
              >
                Confirm Deposit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Goal Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
          <div className="glass-card-3d w-full max-w-md p-6 space-y-4 border-indigo-500/30">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-yellow-400" />
              <h2 className="text-xl font-bold text-slate-200">New Savings Goal (₹)</h2>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Goal Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Emergency Fund or Home Downpayment"
                  className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Target Amount (₹ INR)</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 text-slate-400 font-bold">₹</span>
                  <input
                    type="number"
                    required
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    placeholder="100000"
                    className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl pl-8 pr-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Target Date</label>
                <input
                  type="date"
                  required
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-sm font-semibold text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-bold text-sm shadow-md"
                >
                  Create Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
