import { Bell, Search, Command, Sun, Moon, PanelLeftOpen, PanelLeftClose } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useSidebar } from './SidebarContext';

const PATH_MAP = {
  '/': ['Home', 'Dashboard'],
  '/equipment': ['Home', 'Equipment & Sites', 'Equipment'],
  '/projects': ['Home', 'Equipment & Sites', 'Projects'],
  '/users': ['Home', 'System', 'User Management'],
  '/master-data': ['Home', 'System', 'Master Data'],
  '/meter-readings': ['Home', 'Operations', 'Meter Readings'],
  '/transfers': ['Home', 'Operations', 'Deployments & Transfers'],
  '/maintenance': ['Home', 'Operations', 'Repair & Maintenance'],
  '/finance': ['Home', 'Operations', 'Finance Rates'],
  '/drivers': ['Home', 'System', 'Drivers'],
};

export default function TopNav() {
  const location = useLocation();
  const breadcrumbs = PATH_MAP[location.pathname] || ['Home'];
  const { collapsed, toggle } = useSidebar();

  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('theme');
      if (stored) return stored === 'dark';
      return false;
    }
    return false;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      root.classList.remove('light');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  return (
    <header className="h-16 flex items-center justify-between px-6 shrink-0 glass-panel border-x-0 border-t-0 rounded-none z-10 sticky top-0 gap-4">

      {/* Left — Sidebar toggle + Breadcrumbs */}
      <div className="flex items-center gap-4 min-w-0">
        {/* Sidebar toggle (visible from topnav too) */}
        <button
          onClick={toggle}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="shrink-0 w-8 h-8 flex items-center justify-center rounded-lg text-[var(--color-textSecondary)] hover:text-[var(--color-textPrimary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-borderLight)] transition-all"
        >
          {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
        </button>

        {/* Breadcrumbs */}
        <div className="flex items-center text-sm font-display tracking-wide min-w-0 overflow-hidden">
          {breadcrumbs.map((crumb, idx) => (
            <span key={idx} className="flex items-center shrink-0">
              <span className={`${idx === breadcrumbs.length - 1 ? 'text-[var(--color-primary-500)] font-bold' : 'text-[var(--color-textSecondary)] font-medium'}`}>
                {crumb}
              </span>
              {idx < breadcrumbs.length - 1 && (
                <span className="text-[var(--color-textSecondary)]/30 mx-2.5 font-light select-none">/</span>
              )}
            </span>
          ))}
        </div>
      </div>

      {/* Right — Search, theme, notifications */}
      <div className="flex items-center gap-3 shrink-0">
        <button className="hidden sm:flex items-center gap-3 text-xs font-medium text-[var(--color-textSecondary)] bg-[var(--color-surface)] border border-[var(--color-borderLight)] px-4 py-2 rounded-lg hover:border-[var(--color-primary-500)]/40 hover:bg-[var(--color-surface-hover)] transition-all w-52">
          <Search size={13} className="text-[var(--color-primary-500)] shrink-0" />
          <span className="flex-1 text-left">Search command...</span>
          <div className="flex items-center gap-1 opacity-50">
            <Command size={10} />
            <span className="text-[10px] font-bold">K</span>
          </div>
        </button>

        <div className="h-5 w-px bg-[var(--color-borderLight)]" />

        {/* Theme toggle */}
        <button
          onClick={() => setIsDark(d => !d)}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-[var(--color-textSecondary)] hover:text-[var(--color-textPrimary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-borderLight)] transition-all"
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark
            ? <Sun size={15} strokeWidth={2} />
            : <Moon size={15} strokeWidth={2} className="text-primary-500" />
          }
        </button>

        {/* Notifications */}
        <button className="relative w-8 h-8 flex items-center justify-center rounded-lg text-[var(--color-textSecondary)] hover:text-[var(--color-textPrimary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-borderLight)] transition-all">
          <Bell size={15} strokeWidth={2} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[var(--color-accent-500)] rounded-full shadow-[0_0_6px_rgba(6,182,212,1)]" />
        </button>
      </div>
    </header>
  );
}
