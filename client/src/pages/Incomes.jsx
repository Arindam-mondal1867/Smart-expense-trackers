import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import { formatCurrency, formatDate } from '../utils/formatters';
import { Plus, TrendingUp, Trash2, IndianRupee } from 'lucide-react';

export const Incomes = () => {
  const queryClient = useQueryClient();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [source, setSource] = useState('Salary');

  const { data: incomes, isLoading } = useQuery({
    queryKey: ['incomes'],
    queryFn: async () => {
      const res = await api.get('/incomes');
      return res.data.data;
    },
  });

  const addIncomeMutation = useMutation({
    mutationFn: (newInc) => api.post('/incomes', newInc),
    onSuccess: () => {
      queryClient.invalidateQueries(['incomes']);
      queryClient.invalidateQueries(['dashboardMetrics']);
      setIsAddModalOpen(false);
      setTitle('');
      setAmount('');
      setSource('Salary');
    },
  });

  const deleteIncomeMutation = useMutation({
    mutationFn: (id) => api.delete(`/incomes/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['incomes']);
      queryClient.invalidateQueries(['dashboardMetrics']);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    addIncomeMutation.mutate({
      title,
      amount: parseFloat(amount),
      source,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl md:text-3xl font-extrabold gradient-heading">
              Income Streams
            </h1>
            <span className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/30">
              <IndianRupee className="w-3.5 h-3.5" /> INR (₹)
            </span>
          </div>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">Track all your incoming revenue streams and salary in Indian Rupees.</p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm transition-all shadow-lg shadow-emerald-500/30 hover:scale-105"
        >
          <Plus className="w-4 h-4" />
          Add Income Stream (₹)
        </button>
      </div>

      {/* Income List */}
      <div className="glass-card-3d overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/90 text-xs uppercase text-slate-400 border-b border-slate-800">
                <th className="p-4">Income Source Title</th>
                <th className="p-4">Category</th>
                <th className="p-4">Date</th>
                <th className="p-4">Amount (₹)</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-sm">
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-400">Loading incomes...</td>
                </tr>
              ) : !incomes || incomes.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-400">No income records found. Click 'Add Income Stream' to get started.</td>
                </tr>
              ) : (
                incomes.map((inc) => (
                  <tr key={inc._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-4">
                      <p className="font-semibold text-slate-200">{inc.title}</p>
                    </td>
                    <td className="p-4">
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-950/80 text-emerald-300 border border-emerald-800/50">
                        {inc.source}
                      </span>
                    </td>
                    <td className="p-4 text-slate-400">{formatDate(inc.date)}</td>
                    <td className="p-4 font-bold text-emerald-400">+{formatCurrency(inc.amount)}</td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => deleteIncomeMutation.mutate(inc._id)}
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
          <div className="glass-card-3d w-full max-w-md p-6 space-y-4 border-emerald-500/30">
            <h2 className="text-xl font-bold text-slate-200">Add Income Stream (₹)</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Income Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Monthly Salary or Freelance Project"
                  className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Amount (₹ INR)</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 text-slate-400 font-bold">₹</span>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="50000.00"
                    className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl pl-8 pr-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Source Category</label>
                <select
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Salary">Salary</option>
                  <option value="Freelance & Side Hustle">Freelance & Side Hustle</option>
                  <option value="Business Profits">Business Profits</option>
                  <option value="Investments & Dividends">Investments & Dividends</option>
                  <option value="Rental Income">Rental Income</option>
                  <option value="Gifts & Bonus">Gifts & Bonus</option>
                  <option value="Other Income">Other Income</option>
                </select>
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-sm font-semibold text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-md"
                >
                  Save Income Stream
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
