import React, { useState, useEffect } from 'react';
import { Navbar } from '../common/Navbar';
import { Sidebar } from '../common/Sidebar';
import { Outlet, useLocation } from 'react-router-dom';

export const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  // Close mobile sidebar on route change
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  // Close sidebar on Escape key
  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') setSidebarOpen(false); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 relative w-full max-w-[100vw] overflow-x-hidden bg-ambient-grid">
      {/* Ambient Glow Background Container (Strictly clipped to viewport, 0 overflow) */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0" aria-hidden="true">
        <div className="orb-glow-purple -top-40 -left-40"></div>
        <div className="orb-glow-indigo top-1/3 -right-40"></div>
        <div className="orb-glow-pink -bottom-40 left-1/3"></div>
      </div>

      {/* ── STICKY NAVBAR (always on top) ── */}
      <div className="sticky top-0 z-50 w-full">
        <Navbar onMenuClick={() => setSidebarOpen(true)} />
      </div>

      {/* ── BODY BELOW NAVBAR ── */}
      <div className="flex flex-1 relative z-10 w-full">

        {/* Desktop Sidebar — hidden on mobile */}
        <div className="hidden md:block flex-shrink-0">
          <Sidebar />
        </div>

        {/* Mobile Sidebar Overlay */}
        {sidebarOpen && (
          <div
            className="sidebar-overlay md:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Mobile Sidebar Drawer */}
        <div className={`mobile-sidebar ${sidebarOpen ? 'open' : ''} glass-sidebar-3d md:hidden overflow-y-auto`}>
          <Sidebar onClose={() => setSidebarOpen(false)} mobile />
        </div>

        {/* ── MAIN CONTENT (Smooth Natural Window Scroll) ── */}
        <main className="flex-1 min-w-0 pb-12">
          <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-4">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

