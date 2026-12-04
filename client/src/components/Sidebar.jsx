import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  LayoutDashboard,
  PlusCircle,
  FolderOpen,
  ClipboardCheck,
  Cpu,
  Users,
  Shield,
  Activity,
} from 'lucide-react';

export const Sidebar = () => {
  const { user } = useAuth();

  const getLinks = () => {
    if (user?.role === 'admin') {
      return [
        { to: '/admin', label: 'Command Overview', icon: LayoutDashboard, end: true },
        { to: '/admin/review-queue', label: 'Manual Review Queue', icon: ClipboardCheck },
        { to: '/admin/complaints', label: 'Global Registry', icon: FolderOpen },
        { to: '/admin/models', label: 'ML Telemetry & Models', icon: Cpu },
        { to: '/admin/management', label: 'Access & Directory', icon: Users },
      ];
    }
    if (user?.role === 'staff') {
      return [
        { to: '/staff', label: 'Department Queue', icon: LayoutDashboard, end: true },
      ];
    }
    // Student
    return [
      { to: '/student', label: 'Student Console', icon: LayoutDashboard, end: true },
      { to: '/student/submit', label: 'Dispatch New Grievance', icon: PlusCircle },
      { to: '/student/complaints', label: 'My Ticket History', icon: FolderOpen },
    ];
  };

  const links = getLinks();

  return (
    <aside className="w-64 shrink-0 hidden md:block select-none">
      <div className="sticky top-20 rounded-xl bg-white dark:bg-obsidian-900 border border-slate-200 dark:border-white/10 p-3 shadow-sm">
        {/* User Identity Matrix */}
        <div className="mb-4 p-3 rounded-lg bg-slate-50 dark:bg-obsidian-950 border border-slate-200/80 dark:border-white/5">
          <div className="flex items-center justify-between mb-1">
            <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-400">
              SESSION CONTEXT
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          </div>
          <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{user?.name}</p>
          <div className="flex items-center gap-1.5 mt-1.5 font-mono">
            <span className="text-[10px] font-bold uppercase px-1.5 py-0.2 rounded bg-cobalt-500/10 text-cobalt-600 dark:text-cyan-400 border border-cobalt-500/20">
              {user?.role}
            </span>
            {user?.department && (
              <span className="text-[10px] text-slate-500 truncate max-w-[120px]">
                {user.department}
              </span>
            )}
          </div>
        </div>

        {/* Navigation items */}
        <nav className="space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-obsidian-950 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-obsidian-800 hover:text-slate-900 dark:hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="font-sans">{link.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </aside>
  );
};
