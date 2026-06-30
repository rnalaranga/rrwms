import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Truck, MapPin, Repeat, FileText, Wrench, Users, Settings, DollarSign, UserCheck, Gauge, ChevronLeft, ChevronRight, PanelLeftClose, PanelLeftOpen, Package } from 'lucide-react';
import { useSidebar } from './SidebarContext';
import { motion, AnimatePresence } from 'framer-motion';

const MENU_GROUPS = [
  {
    title: "Overview",
    items: [
      { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    ]
  },
  {
    title: "Equipment & Operations",
    items: [
      { path: '/equipment',      label: 'Equipment',               icon: Truck },
      { path: '/projects',       label: 'Projects & Sites',        icon: MapPin },
      { path: '/transfers',      label: 'Deployments & Transfers', icon: Repeat },
      { path: '/purchasing',     label: 'Purchasing & Spares',     icon: Package },
      { path: '/maintenance',    label: 'Repair & Maintenance',    icon: Wrench },
      { path: '/meter-readings', label: 'Meter Readings',          icon: Gauge },
      { path: '/finance',        label: 'Finance Rates',           icon: DollarSign },
    ]
  },
  {
    title: "System",
    items: [
      { path: '/users',       label: 'Users',       icon: Users },
      { path: '/drivers',     label: 'Drivers',     icon: UserCheck },
      { path: '/master-data', label: 'Master Data', icon: FileText },
    ]
  }
];

export default function Sidebar() {
  const { collapsed, toggle } = useSidebar();

  return (
    <motion.aside
      animate={{ width: collapsed ? 68 : 256 }}
      transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
      className="glass-panel border-y-0 border-l-0 rounded-none h-screen flex flex-col shrink-0 z-20 relative overflow-hidden"
    >
      {/* Logo Header */}
      <div className="h-16 flex items-center px-4 border-b border-[var(--color-borderLight)] shrink-0 relative">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="h-8 w-8 shrink-0 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-[0_0_15px_rgba(123,17,19,0.45)]">
            R
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.18 }}
                className="font-semibold font-display text-[var(--color-textPrimary)] tracking-tight text-lg whitespace-nowrap"
              >
                RRVMS<span className="text-primary-500">.</span>
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* Collapse Toggle Button */}
        <button
          onClick={toggle}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={`absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-lg text-[var(--color-textSecondary)] hover:text-[var(--color-textPrimary)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-borderLight)] transition-all ${collapsed ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}
        >
          {collapsed ? <PanelLeftOpen size={14} /> : <PanelLeftClose size={14} />}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-6 space-y-6" style={{ paddingLeft: collapsed ? 8 : 16, paddingRight: collapsed ? 8 : 16 }}>
        {MENU_GROUPS.map((group, gIdx) => (
          <div key={gIdx}>
            {/* Group title — hidden when collapsed */}
            <AnimatePresence>
              {!collapsed && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.55 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="px-3 text-[10px] font-bold font-display text-[var(--color-textSecondary)] mb-2 uppercase tracking-widest whitespace-nowrap overflow-hidden"
                >
                  {group.title}
                </motion.p>
              )}
            </AnimatePresence>

            {collapsed && gIdx > 0 && (
              <div className="my-3 mx-2 h-px bg-[var(--color-borderLight)]" />
            )}

            <div className="space-y-0.5">
              {group.items.map(item => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `relative flex items-center gap-3 rounded-lg text-sm transition-all duration-200 font-medium overflow-hidden group ${
                      collapsed ? 'px-0 py-2.5 justify-center' : 'px-3 py-2.5'
                    } ${
                      isActive
                        ? 'bg-[var(--color-primary-500)]/10 text-[var(--color-primary-600)] border border-[var(--color-primary-500)]/20 dark:text-[var(--color-primary-400)]'
                        : 'text-[var(--color-textSecondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-textPrimary)] border border-transparent'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {/* Active indicator bar */}
                      {isActive && !collapsed && (
                        <div className="absolute left-0 inset-y-2 w-0.5 bg-primary-500 rounded-r-full shadow-[0_0_8px_rgba(123,17,19,0.7)]" />
                      )}

                      <item.icon
                        size={18}
                        strokeWidth={isActive ? 2.5 : 2}
                        className={`shrink-0 transition-colors ${isActive ? 'text-[var(--color-primary-500)]' : 'opacity-60 group-hover:opacity-90'}`}
                      />

                      <AnimatePresence>
                        {!collapsed && (
                          <motion.span
                            initial={{ opacity: 0, x: -6 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -6 }}
                            transition={{ duration: 0.16 }}
                            className="whitespace-nowrap overflow-hidden text-ellipsis"
                          >
                            {item.label}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* User Profile Footer */}
      <div className="p-3 border-t border-[var(--color-borderLight)] shrink-0">
        <div
          className={`flex items-center gap-3 cursor-pointer hover:bg-[var(--color-surface)] border border-transparent hover:border-[var(--color-borderLight)] p-2 rounded-lg transition-all overflow-hidden ${collapsed ? 'justify-center' : ''}`}
          title={collapsed ? 'System Admin — admin@rrvms.app' : undefined}
        >
          <div className="h-8 w-8 shrink-0 bg-gradient-to-br from-accent-500 to-primary-600 shadow-[0_0_12px_rgba(14,165,233,0.25)] rounded-lg flex items-center justify-center text-white font-bold text-xs">
            SA
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.16 }}
                className="flex-1 min-w-0"
              >
                <p className="text-sm font-semibold text-[var(--color-textPrimary)] truncate">System Admin</p>
                <p className="text-[10px] text-[var(--color-textSecondary)] truncate">admin@rrvms.app</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.aside>
  );
}
