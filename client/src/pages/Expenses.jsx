import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import { formatCurrency, formatDate } from '../utils/formatters';
import { Plus, Search, Camera, Trash2, FileSpreadsheet, IndianRupee } from 'lucide-react';
import { ExportService } from '../services/exportService';

export const Expenses = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isOCRModalOpen, setIsOCRModalOpen] = useState(false);
  const [ocrLoading, setOcrLoading] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [catSelect, setCatSelect] = useState('Groceries & Food');
  const [merchant, setMerchant] = useState('');

  const { data: expensesData, isLoading } = useQuery({
    queryKey: ['expenses', search, category],
    queryFn: async () => {
      const res = await api.get(`/expenses?search=${search}&category=${category}`);
      return res.data.data;
    },
  });

  const addExpenseMutation = useMutation({
    mutationFn: (newExp) => api.post('/expenses', newExp),
    onSuccess: () => {
      queryClient.invalidateQueries(['expenses']);
      queryClient.invalidateQueries(['dashboardMetrics']);
      setIsAddModalOpen(false);
      resetForm();
    },
  });

  const deleteExpenseMutation = useMutation({
    mutationFn: (id) => api.delete(`/expenses/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['expenses']);
      queryClient.invalidateQueries(['dashboardMetrics']);
    },
  });

  const resetForm = () => {
    setTitle('');
    setAmount('');
    setCatSelect('Groceries & Food');
    setMerchant('');
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    addExpenseMutation.mutate({
      title,
      amount: parseFloat(amount),
      category: catSelect,
      merchant,
    });
  };

  const handleOCRUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setOcrLoading(true);
    const formData = new FormData();
    formData.append('receipt', file);

    try {
      const res = await api.post('/expenses/scan-receipt', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const ocr = res.data.data;
      setTitle(`Receipt - ${ocr.merchant}`);
      setAmount(ocr.amount);
      setCatSelect(ocr.category);
      setMerchant(ocr.merchant);
      setIsOCRModalOpen(false);
      setIsAddModalOpen(true);
    } catch (err) {
      alert('Failed to scan receipt');
    } finally {
      setOcrLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl md:text-3xl font-extrabold gradient-heading">
              Expense Tracker
            </h1>
            <span className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/30">
              <IndianRupee className="w-3.5 h-3.5" /> INR (₹)
            </span>
          </div>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">Manage and track all your outgoing expenses in Indian Rupees.</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsOCRModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600/90 hover:bg-purple-600 text-white font-medium text-sm transition-all shadow-lg shadow-purple-500/30 hover:scale-105"
          >
            <Camera className="w-4 h-4" />
            Scan Receipt OCR
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-bold text-sm transition-all shadow-lg shadow-indigo-500/30 hover:scale-105"
          >
            <Plus className="w-4 h-4" />
            Add Expense (₹)
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="glass-card-3d p-4 flex flex-col sm:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by title, merchant..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="bg-slate-900/90 border border-slate-700/80 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
        >
          <option value="All">All Categories</option>
          <option value="Groceries & Food">Groceries & Food</option>
          <option value="Dining Out">Dining Out</option>
          <option value="Transportation & Fuel">Transportation & Fuel</option>
          <option value="Housing & Rent">Housing & Rent</option>
          <option value="Subscriptions & Software">Subscriptions & Software</option>
          <option value="Shopping & Clothes">Shopping & Clothes</option>
          <option value="Miscellaneous">Miscellaneous</option>
        </select>

        <button
          onClick={() => ExportService.exportToCSV('Expenses_Report_INR', expensesData || [])}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700/80 hover:bg-slate-800 text-sm font-semibold text-slate-200 transition-all hover:scale-105"
        >
          <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
          Export CSV
        </button>
      </div>

      {/* Expense Table */}
      <div className="glass-card-3d overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/90 text-xs uppercase text-slate-400 border-b border-slate-800">
                <th className="p-4">Title / Merchant</th>
                <th className="p-4">Category</th>
                <th className="p-4">Date</th>
                <th className="p-4">Amount (₹)</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-sm">
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-400">Loading expenses...</td>
                </tr>
              ) : !expensesData || expensesData.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-400">No expenses found matching filter criteria.</td>
                </tr>
              ) : (
                expensesData.map((exp) => (
                  <tr key={exp._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-4">
                      <p className="font-semibold text-slate-200">{exp.title}</p>
                      <p className="text-xs text-slate-400">{exp.merchant || 'General Merchant'}</p>
                    </td>
                    <td className="p-4">
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-950/80 text-indigo-300 border border-indigo-800/50">
                        {exp.category}
                      </span>
                    </td>
                    <td className="p-4 text-slate-400">{formatDate(exp.date)}</td>
                    <td className="p-4 font-bold text-rose-400">-{formatCurrency(exp.amount)}</td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => deleteExpenseMutation.mutate(exp._id)}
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
          <div className="glass-card-3d w-full max-w-md p-6 space-y-4 border-indigo-500/30">
            <h2 className="text-xl font-bold text-slate-200">Add New Expense (₹)</h2>
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Expense Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Grocery Shopping"
                  className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
                    placeholder="0.00"
                    className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl pl-8 pr-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Category</label>
                <select
                  value={catSelect}
                  onChange={(e) => setCatSelect(e.target.value)}
                  className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Groceries & Food">Groceries & Food</option>
                  <option value="Dining Out">Dining Out</option>
                  <option value="Transportation & Fuel">Transportation & Fuel</option>
                  <option value="Housing & Rent">Housing & Rent</option>
                  <option value="Subscriptions & Software">Subscriptions & Software</option>
                  <option value="Shopping & Clothes">Shopping & Clothes</option>
                  <option value="Miscellaneous">Miscellaneous</option>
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
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-bold text-sm shadow-md"
                >
                  Save Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* OCR Modal */}
      {isOCRModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
          <div className="glass-card-3d w-full max-w-md p-6 space-y-4 text-center border-indigo-500/30">
            <Camera className="w-12 h-12 text-indigo-400 mx-auto animate-bounce" />
            <h2 className="text-xl font-bold text-slate-200">Upload Receipt Image (₹)</h2>
            <p className="text-xs text-slate-400">Our OCR engine will automatically extract the merchant, total sum in ₹ INR, date, and category.</p>

            <input
              type="file"
              accept="image/*"
              onChange={handleOCRUpload}
              disabled={ocrLoading}
              className="block w-full text-sm text-slate-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-gradient-to-r file:from-indigo-600 file:to-purple-600 file:text-white hover:file:opacity-90"
            />

            {ocrLoading && <p className="text-sm text-indigo-300 font-semibold animate-pulse">Running Tesseract / Vision Scan...</p>}

            <button
              onClick={() => setIsOCRModalOpen(false)}
              className="w-full py-2.5 rounded-xl bg-slate-800 text-sm font-semibold text-slate-300 hover:bg-slate-700"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
