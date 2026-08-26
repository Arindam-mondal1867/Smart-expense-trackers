import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import { formatCurrency } from '../utils/formatters';
import { PieChart, Save, IndianRupee } from 'lucide-react';

export const Budgets = () => {
  const queryClient = useQueryClient();
  const currentDate = new Date();
  const [totalBudget, setTotalBudget] = useState('');

  const { data: budgetData, isLoading } = useQuery({
    queryKey: ['budget'],
    queryFn: async () => {
      const res = await api.get('/budgets');
      if (res.data.data?.totalBudget) {
        setTotalBudget(res.data.data.totalBudget.toString());
      }
      return res.data.data;
    },
  });

  const saveBudgetMutation = useMutation({
    mutationFn: (data) => api.post('/budgets', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['budget']);
      queryClient.invalidateQueries(['dashboardMetrics']);
      alert('Monthly budget updated successfully');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    saveBudgetMutation.mutate({
      month: currentDate.getMonth() + 1,
      year: currentDate.getFullYear(),
      totalBudget: parseFloat(totalBudget || 0),
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl md:text-3xl font-extrabold gradient-heading">
            Monthly Budget Cap
          </h1>
          <span className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/30">
            <IndianRupee className="w-3.5 h-3.5" /> INR (₹)
          </span>
        </div>
        <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">Configure your total monthly spending limits in Indian Rupees (₹ - INR).</p>
      </div>

      <div className="glass-card-3d p-6 md:p-8 space-y-6 border-indigo-500/30">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-indigo-500/20 text-indigo-400">
            <PieChart className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-200">Set Monthly Spending Cap (₹)</h2>
            <p className="text-xs text-slate-400">Target for {currentDate.toLocaleString('en-IN', { month: 'long', year: 'numeric' })}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Total Monthly Cap (₹ INR)</label>
            <div className="relative">
              <span className="absolute left-4 top-3 text-slate-400 font-bold">₹</span>
              <input
                type="number"
                step="500"
                required
                value={totalBudget}
                onChange={(e) => setTotalBudget(e.target.value)}
                placeholder="25000"
                className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl pl-9 pr-4 py-3 text-lg font-bold text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
            <p className="text-xs font-semibold text-slate-300">Active Monthly Cap Preview:</p>
            <p className="text-2xl font-extrabold text-purple-400">{formatCurrency(parseFloat(totalBudget || 0))}</p>
          </div>

          <button
            type="submit"
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-bold text-sm transition-all shadow-lg shadow-indigo-500/30 hover:scale-105"
          >
            <Save className="w-4 h-4" />
            Save Budget Cap
          </button>
        </form>
      </div>
    </div>
  );
};
