import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import { formatCurrency, formatDate } from '../utils/formatters';
import { ShieldCheck, Users, IndianRupee, Database, Activity, CheckCircle2 } from 'lucide-react';

export const AdminDashboard = () => {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['adminStats'],
    queryFn: async () => {
      const res = await api.get('/admin/stats');
      return res.data.data;
    },
  });

  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ['adminUsers'],
    queryFn: async () => {
      const res = await api.get('/admin/users');
      return res.data.data;
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-2xl bg-pink-500/20 text-pink-400 shadow-lg shadow-pink-500/20">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl md:text-3xl font-extrabold gradient-heading">
              Admin Console
            </h1>
            <span className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-pink-100 text-pink-700 dark:bg-pink-500/20 dark:text-pink-300 border border-pink-300 dark:border-pink-500/30">
              ADMIN
            </span>
          </div>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-0.5 font-medium">System-wide platform analytics and user access control — all in ₹ INR.</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="glass-card-3d p-5 space-y-3">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Total Platform Users</span>
            <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-slate-200">{statsLoading ? '—' : (stats?.totalUsers || 0)}</p>
          <p className="text-xs text-slate-500">Registered across all roles</p>
        </div>

        <div className="glass-card-3d p-5 space-y-3">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Platform Volume (₹)</span>
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
              <IndianRupee className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-emerald-400">
            {statsLoading ? '—' : formatCurrency(stats?.totalPlatformExpenseVolume || 0)}
          </p>
          <p className="text-xs text-slate-500">Total expense volume logged</p>
        </div>

        <div className="glass-card-3d p-5 space-y-3">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Total Transactions</span>
            <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400">
              <Database className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-slate-200">{statsLoading ? '—' : (stats?.totalExpensesCount || 0)}</p>
          <p className="text-xs text-slate-500">Total expense records</p>
        </div>
      </div>

      {/* System Status */}
      <div className="glass-card-3d p-5 space-y-3">
        <div className="flex items-center gap-2 mb-2">
          <Activity className="w-4 h-4 text-emerald-400" />
          <h2 className="font-bold text-slate-200 text-sm">System Status</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'API Server', status: 'Operational' },
            { label: 'MongoDB', status: 'Connected' },
            { label: 'Groq AI', status: 'Active' },
            { label: 'Currency', status: '₹ INR' },
          ].map((s, i) => (
            <div key={i} className="p-3 rounded-xl bg-slate-900/80 border border-emerald-800/40 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <div>
                <p className="text-[11px] font-bold text-slate-300">{s.label}</p>
                <p className="text-[10px] text-emerald-400 font-semibold">{s.status}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <div className="glass-card-3d overflow-hidden">
        <div className="p-4 border-b border-slate-800/80 flex items-center gap-3">
          <Users className="w-5 h-5 text-indigo-400" />
          <h2 className="font-bold text-slate-200">Registered Platform Users</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-900/90 text-xs uppercase text-slate-400 border-b border-slate-800">
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Role</th>
                <th className="p-4">Currency</th>
                <th className="p-4">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-sm">
              {usersLoading ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-400">Loading users...</td>
                </tr>
              ) : !users || users.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-400">No users found in the system.</td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {u.name?.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-semibold text-slate-200">{u.name}</span>
                      </div>
                    </td>
                    <td className="p-4 text-slate-400 font-mono text-xs">{u.email}</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${u.role === 'admin' ? 'bg-pink-950/80 text-pink-300 border-pink-800/50' : 'bg-indigo-950/80 text-indigo-300 border-indigo-800/50'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="flex items-center gap-1 text-xs font-bold text-emerald-400">
                        <IndianRupee className="w-3 h-3" />
                        {u.currency || 'INR'}
                      </span>
                    </td>
                    <td className="p-4 text-slate-400 text-xs">{formatDate(u.createdAt)}</td>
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
