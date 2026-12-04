import React from 'react';

export const StatCard = ({ title, value, subtitle, icon: Icon, color = 'cobalt', badge }) => {
  const accentBorder = {
    cobalt: 'hover:border-cobalt-500/50',
    teal: 'hover:border-cyan-500/50',
    amber: 'hover:border-amber-500/50',
    rose: 'hover:border-rose-500/50',
    emerald: 'hover:border-emerald-500/50',
  }[color] || 'hover:border-cobalt-500/50';

  const dotColor = {
    cobalt: 'bg-cobalt-500',
    teal: 'bg-cyan-500',
    amber: 'bg-amber-500',
    rose: 'bg-rose-500',
    emerald: 'bg-emerald-500',
  }[color] || 'bg-cobalt-500';

  return (
    <div
      className={`relative overflow-hidden rounded-xl bg-white dark:bg-obsidian-900 border border-slate-200 dark:border-white/10 p-5 transition-all shadow-sm ${accentBorder}`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {title}
          </span>
        </div>
        {Icon && (
          <div className="text-slate-400 dark:text-slate-500">
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div className="flex items-baseline gap-2">
        <div className="text-2xl sm:text-3xl font-extrabold font-mono text-slate-900 dark:text-white tracking-tight">
          {value}
        </div>
        {badge && (
          <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-obsidian-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10">
            {badge}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 font-sans">
          {subtitle}
        </p>
      )}
    </div>
  );
};
