import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import { formatCurrency } from '../utils/formatters';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PieChart as PieIcon,
  Sparkles,
  Download,
  IndianRupee,
  BarChart2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from 'recharts';
import { ExportService } from '../services/exportService';
import { useTheme } from '../context/ThemeContext';

const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#14b8a6'];

const CustomTooltip = ({ active, payload, label, isDark }) => {
  if (active && payload && payload.length) {
    return (
      <div className={`px-4 py-3 rounded-xl border text-sm shadow-xl ${isDark ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-800'}`}>
        {label && <p className="font-bold mb-1">{label}</p>}
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color || p.fill }}>
            {p.name}: <strong>{formatCurrency(p.value)}</strong>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const CustomLegend = ({ payload }) => (
  <div className="flex flex-wrap gap-2 justify-center mt-3">
    {payload.map((entry, i) => (
      <div key={i} className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
        <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: entry.color }}></div>
        <span className="truncate max-w-[80px] sm:max-w-none">{entry.value}</span>
      </div>
    ))}
  </div>
);

export const Dashboard = () => {
  const [quickPrompt, setQuickPrompt] = useState('');
  const [isCategorizing, setIsCategorizing] = useState(false);
  const [chartType, setChartType] = useState('pie'); // 'pie' | 'bar'
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const { data: metrics, isLoading, refetch } = useQuery({
    queryKey: ['dashboardMetrics'],
    queryFn: async () => {
      const res = await api.get('/expenses?limit=100');
      const expenses = res.data.data;
      const incRes = await api.get('/incomes');
      const incomes = incRes.data.data;
      const budgetRes = await api.get('/budgets');

      const totalIncome = incomes.reduce((acc, c) => acc + c.amount, 0);
      const totalExpense = expenses.reduce((acc, c) => acc + c.amount, 0);

      const categoryMap = {};
      expenses.forEach((e) => {
        categoryMap[e.category] = (categoryMap[e.category] || 0) + e.amount;
      });

      const pieData = Object.entries(categoryMap)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);

      return {
        totalIncome,
        totalExpense,
        netBalance: totalIncome - totalExpense,
        monthlyBudget: budgetRes.data.data?.totalBudget || 0,
        recentExpenses: expenses.slice(0, 6),
        pieData,
      };
    },
  });

  const handleQuickAddAI = async (e) => {
    e.preventDefault();
    if (!quickPrompt.trim()) return;
    setIsCategorizing(true);
    try {
      const res = await api.post('/expenses/auto-categorize', { prompt: quickPrompt });
      await api.post('/expenses', res.data.data);
      setQuickPrompt('');
      refetch();
    } catch {
      alert('Failed to parse AI prompt');
    } finally {
      setIsCategorizing(false);
    }
  };

  const gridColor = isDark ? '#1e293b' : '#e2e8f0';
  const tickColor = isDark ? '#64748b' : '#94a3b8';

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5 w-full min-w-0 max-w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold gradient-heading truncate">
              Financial Dashboard
            </h1>
            <span className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-500/30 flex-shrink-0">
              <IndianRupee className="w-3.5 h-3.5" /> INR (₹)
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium truncate">
            Real-time overview of your income, spending &amp; budget.
          </p>
        </div>
        <button
          onClick={() => metrics && ExportService.exportToExcel?.('Financial_Summary_INR', metrics.recentExpenses)}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700/60 hover:bg-slate-200 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 transition-all self-start sm:self-auto flex-shrink-0"
        >
          <Download className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
          Export
        </button>
      </div>

      {/* AI Quick Add */}
      <form onSubmit={handleQuickAddAI} className="glass-card-3d p-3 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 w-full min-w-0">
        <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-300 font-semibold text-xs sm:text-sm whitespace-nowrap flex-shrink-0">
          <Sparkles className="w-4 h-4 text-pink-500 animate-pulse flex-shrink-0" />
          <span className="hidden sm:inline">AI Quick Add (₹):</span>
          <span className="sm:hidden">AI Add (₹):</span>
        </div>
        <input
          type="text"
          value={quickPrompt}
          onChange={(e) => setQuickPrompt(e.target.value)}
          placeholder='e.g. "Spent ₹450 on groceries at Blinkit"'
          className="flex-1 bg-white dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700/60 rounded-xl px-3.5 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all min-w-0 w-full"
        />
        <button
          type="submit"
          disabled={isCategorizing}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:opacity-90 text-white font-bold text-xs sm:text-sm shadow-md disabled:opacity-50 transition-all flex-shrink-0"
        >
          {isCategorizing ? 'Parsing...' : 'Auto Add'}
        </button>
      </form>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 w-full min-w-0">
        {[
          { label: 'Net Balance', value: metrics.netBalance, icon: Wallet, color: metrics.netBalance >= 0 ? 'text-emerald-500 dark:text-emerald-400' : 'text-rose-500 dark:text-rose-400', bg: 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400' },
          { label: 'Total Income', value: metrics.totalIncome, icon: TrendingUp, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' },
          { label: 'Total Expenses', value: metrics.totalExpense, icon: TrendingDown, color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400' },
          { label: 'Monthly Budget', value: metrics.monthlyBudget, icon: PieIcon, color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-500/15 text-purple-600 dark:text-purple-400' },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="glass-card-3d p-3 sm:p-5 space-y-1 sm:space-y-2 min-w-0 overflow-hidden">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">{card.label}</span>
                <div className={`p-1.5 sm:p-2 rounded-lg sm:rounded-xl flex-shrink-0 ${card.bg}`}>
                  <Icon className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                </div>
              </div>
              <p className={`text-sm sm:text-xl md:text-2xl font-extrabold ${card.color} leading-tight truncate`}>
                {formatCurrency(card.value)}
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6 w-full min-w-0">
        {/* Category Chart */}

        <div className="glass-card-3d p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-slate-200 dark:border-slate-800/80">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-800 dark:text-slate-200">
                Expenses by Category
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Distribution of spending in ₹ INR
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700/60">
              <button
                onClick={() => setChartType('pie')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  chartType === 'pie'
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <PieIcon className="w-3.5 h-3.5" /> Donut
              </button>
              <button
                onClick={() => setChartType('bar')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  chartType === 'bar'
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <BarChart2 className="w-3.5 h-3.5" /> Bar
              </button>
            </div>
          </div>

          {metrics.pieData.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 text-sm gap-2">
              <PieIcon className="w-10 h-10 opacity-30" />
              <p>No expense records logged yet.</p>
            </div>
          ) : chartType === 'pie' ? (
            <div className="space-y-4">
              {/* Donut with Sleek Center Metric */}
              <div className="relative h-64 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={metrics.pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius="58%"
                      outerRadius="82%"
                      paddingAngle={metrics.pieData.length > 1 ? 4 : 0}
                      dataKey="value"
                      cornerRadius={6}
                    >
                      {metrics.pieData.map((_, idx) => (
                        <Cell key={idx} fill={COLORS[idx % COLORS.length]} stroke="transparent" />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip isDark={isDark} />} />
                  </PieChart>
                </ResponsiveContainer>

                {/* Donut Center Display */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                    Total Spent
                  </span>
                  <span className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-100">
                    {formatCurrency(metrics.totalExpense)}
                  </span>
                  <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                    {metrics.pieData.length} {metrics.pieData.length === 1 ? 'Category' : 'Categories'}
                  </span>
                </div>
              </div>

              {/* Enhanced Progress Breakdown List */}
              <div className="space-y-2 max-h-56 overflow-y-auto no-scrollbar pt-1">
                {metrics.pieData.map((item, idx) => {
                  const pct = metrics.totalExpense > 0 ? ((item.value / metrics.totalExpense) * 100).toFixed(1) : '0.0';
                  const color = COLORS[idx % COLORS.length];
                  return (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/70 hover:border-indigo-400/40 transition-all space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: color }}></div>
                          <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">{item.name}</span>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0 font-mono">
                          <span className="font-bold text-slate-900 dark:text-slate-100">{formatCurrency(item.value)}</span>
                          <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            {pct}%
                          </span>
                        </div>
                      </div>
                      {/* Mini Percentage Bar */}
                      <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{ width: `${pct}%`, background: color }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="h-64 pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={metrics.pieData}
                  margin={{ top: 10, right: 12, left: 0, bottom: 25 }}
                  barCategoryGap={metrics.pieData.length === 1 ? '40%' : '20%'}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: tickColor, fontWeight: 500 }}
                    tickFormatter={(name) => (name.length > 14 ? `${name.substring(0, 12)}..` : name)}
                    interval={0}
                    height={30}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: tickColor }}
                    tickFormatter={(v) => {
                      if (v >= 100000) return `₹${(v / 100000).toFixed(1)}L`;
                      if (v >= 1000) return `₹${(v / 1000).toFixed(0)}k`;
                      return `₹${v}`;
                    }}
                    width={56}
                  />
                  <Tooltip content={<CustomTooltip isDark={isDark} />} />
                  <Bar
                    dataKey="value"
                    name="Amount"
                    maxBarSize={44}
                    radius={[8, 8, 2, 2]}
                  >
                    {metrics.pieData.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Recent Transactions */}
        <div className="glass-card-3d p-4 sm:p-6 space-y-4">
          <h2 className="text-base sm:text-lg font-bold text-slate-200">Recent Transactions (₹)</h2>
          <div className="space-y-2">
            {metrics.recentExpenses.length === 0 ? (
              <div className="py-8 flex flex-col items-center gap-2 text-slate-500 text-sm">
                <TrendingDown className="w-10 h-10 opacity-30" />
                <p>No transactions recorded yet.</p>
              </div>
            ) : (
              metrics.recentExpenses.map((exp) => (
                <div
                  key={exp._id}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800/60 hover:border-slate-700 transition-all gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm text-slate-200 truncate">{exp.title}</p>
                    <p className="text-xs text-slate-400 truncate">{exp.category} • {new Date(exp.date).toLocaleDateString('en-IN')}</p>
                  </div>
                  <span className="font-bold text-rose-400 text-sm flex-shrink-0">-{formatCurrency(exp.amount)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
