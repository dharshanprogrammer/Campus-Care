import React from 'react';
import { ShieldAlert, AlertTriangle, Clock, CheckCircle } from 'lucide-react';

export const UrgencyBadge = ({ urgency = 'Medium', size = 'md' }) => {
  const urgencyUpper = String(urgency).toLowerCase();

  const configs = {
    critical: {
      label: 'CRITICAL',
      tier: 'L4',
      classes: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30 dark:border-rose-500/40',
      dot: 'bg-rose-500',
    },
    high: {
      label: 'HIGH',
      tier: 'L3',
      classes: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 dark:border-amber-500/40',
      dot: 'bg-amber-500',
    },
    medium: {
      label: 'MEDIUM',
      tier: 'L2',
      classes: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30 dark:border-blue-500/40',
      dot: 'bg-blue-500',
    },
    low: {
      label: 'LOW',
      tier: 'L1',
      classes: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 dark:border-emerald-500/40',
      dot: 'bg-emerald-500',
    },
  };

  const config = configs[urgencyUpper] || configs.medium;

  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5 gap-1.5',
    md: 'text-xs px-2.5 py-1 gap-1.5 font-bold',
    lg: 'text-xs px-3 py-1.5 gap-2 font-bold',
  }[size] || 'text-xs px-2.5 py-1 gap-1.5 font-bold';

  return (
    <span
      className={`inline-flex items-center rounded border font-mono tracking-wider ${config.classes} ${sizeClasses}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot} shrink-0`} />
      <span>{config.label}</span>
      <span className="opacity-60 text-[9px] font-normal">[{config.tier}]</span>
    </span>
  );
};
