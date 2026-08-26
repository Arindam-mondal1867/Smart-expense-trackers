import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  TrendingDown,
  TrendingUp,
  PieChart,
  Target,
  Repeat,
  Bot,
  ShieldCheck,
  User,
  IndianRupee,
  X,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar = ({ mobile = false, onClose }) => {
  const { user } = useAuth();

  const links = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/expenses', label: 'Expenses', icon: TrendingDown },
    { to: '/incomes', label: 'Income', icon: TrendingUp },
    { to: '/budgets', label: 'Budgets', icon: PieChart },
    { to: '/savings', label: 'Savings Goals', icon: Target },
    { to: '/recurring', label: 'Recurring & Subs', icon: Repeat },
    { to: '/ai-assistant', label: 'AI Financial Hub', icon: Bot, badge: 'AI' },
    { to: '/profile', label: 'Profile Settings', icon: User },
  ];

  if (user?.role === 'admin') {
    links.push({ to: '/admin', label: 'Admin Metrics', icon: ShieldCheck, badge: 'ADMIN' });
  }

  return (
    <aside
      className={`
        glass-sidebar-3d flex flex-col h-full
        ${mobile ? 'w-[280px] pt-safe' : 'w-64 min-h-[calc(100vh-60px)] sticky top-[60px]'}
      `}
    >
      <div className="flex flex-col h-full p-4 justify-between">
        <div className="space-y-4">
          {/* Mobile Close Header */}
          {mobile && (
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800/80">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white">
                  <IndianRupee className="w-4 h-4" />
                </div>
                <span className="text-sm font-extrabold text-slate-800 dark:text-slate-200">SmartExpense AI</span>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label="Close sidebar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Section Label */}
          {!mobile && (
            <div className="px-3 py-1 flex items-center justify-between">
              <p className="text-[11px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Main Menu
              </p>
              <span className="flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-500/30">
                <IndianRupee className="w-2.5 h-2.5" /> INR
              </span>
            </div>
          )}

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  onClick={mobile ? onClose : undefined}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3.5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 group ${
                      isActive
                        ? 'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white shadow-md shadow-indigo-500/25 border border-white/10'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`p-1.5 rounded-lg transition-colors flex-shrink-0 ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-indigo-400 group-hover:text-indigo-600 dark:group-hover:text-white group-hover:bg-indigo-50 dark:group-hover:bg-slate-700'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="truncate">{link.label}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {link.badge && (
                          <span
                            className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-full flex-shrink-0 ${
                              isActive
                                ? 'bg-white/25 text-white'
                                : 'bg-pink-100 text-pink-700 dark:bg-pink-500 dark:text-white'
                            }`}
                          >
                            {link.badge}
                          </span>
                        )}
                        {!isActive && (
                          <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 text-slate-400 transition-opacity" />
                        )}
                      </div>
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Minimal Clean Pro Footer */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800/80 px-2">
          <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500 text-center">
            SmartExpense AI • v1.0 PRO
          </p>
        </div>
      </div>
    </aside>
  );
};

