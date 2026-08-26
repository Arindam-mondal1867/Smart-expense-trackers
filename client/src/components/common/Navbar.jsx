import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { ThemeToggle } from './ThemeToggle';
import { LogOut, Wallet, IndianRupee, Sparkles, Menu } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

export const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const { theme } = useTheme();

  return (
    <header className="glass-nav-3d px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between w-full max-w-full min-h-[56px] sm:min-h-[60px] overflow-hidden">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        {/* Mobile Hamburger */}
        <button
          onClick={onMenuClick}
          className="md:hidden p-1.5 sm:p-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700/60 text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white transition-colors flex-shrink-0"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link to="/" className="flex items-center gap-2 sm:gap-2.5 group min-w-0">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center shadow-md shadow-indigo-500/30 group-hover:scale-105 transition-all duration-300 flex-shrink-0">
            <Wallet className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-base sm:text-xl font-extrabold gradient-heading tracking-tight leading-none truncate">
                SmartExpense AI
              </span>
              <span className="hidden lg:inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-500/30 flex-shrink-0">
                <Sparkles className="w-3 h-3 text-yellow-500" /> PRO
              </span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium hidden sm:block leading-tight truncate">
              AI Financial Intelligence
            </p>
          </div>
        </Link>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
        {/* INR Badge */}
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700/80 text-emerald-700 dark:text-emerald-400 font-mono text-xs font-bold flex-shrink-0">
          <IndianRupee className="w-3.5 h-3.5" />
          <span>INR (₹)</span>
        </div>

        <ThemeToggle />

        {user && (
          <div className="flex items-center gap-1.5 sm:gap-3 pl-1.5 sm:pl-3 border-l border-slate-300 dark:border-slate-700/60 flex-shrink-0">
            <div className="hidden lg:block text-right">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 leading-tight truncate max-w-[120px]">{user.name}</p>
              <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium capitalize">{user.role}</p>
            </div>
            <Link
              to="/profile"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center font-bold text-xs sm:text-sm shadow-md shadow-indigo-500/20 hover:ring-2 ring-indigo-400 transition-all flex-shrink-0 overflow-hidden"
              aria-label="Profile settings"
            >
              {user.avatar ? (
                <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <span>{user.name?.charAt(0).toUpperCase()}</span>
              )}
            </Link>

            <button
              onClick={logout}
              className="p-1.5 sm:p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-transparent transition-all flex-shrink-0"
              title="Sign Out"
              aria-label="Sign out"
            >
              <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

