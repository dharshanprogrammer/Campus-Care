import React from 'react';
import { Link } from 'react-router-dom';
import { UrgencyBadge } from './UrgencyBadge';
import { Building2, Calendar, MapPin, ChevronRight, ShieldCheck } from 'lucide-react';

export const ComplaintCard = ({ complaint }) => {
  const statusStyles = {
    submitted: 'bg-slate-100 text-slate-700 dark:bg-obsidian-800 dark:text-slate-300 border-slate-300 dark:border-white/10',
    assigned: 'bg-blue-50 text-blue-700 dark:bg-cobalt-950/70 dark:text-cyan-300 border-blue-200 dark:border-cobalt-800',
    in_progress: 'bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    resolved: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    closed: 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700',
    needs_review: 'bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300 border-rose-300 dark:border-rose-800',
  };

  const statusLabel = {
    submitted: 'SUBMITTED',
    assigned: 'ASSIGNED',
    in_progress: 'IN PROGRESS',
    resolved: 'RESOLVED',
    closed: 'CLOSED',
    needs_review: 'REVIEW NEEDED',
  }[complaint.status] || String(complaint.status).toUpperCase();

  const isCritical = complaint.final?.urgency === 'Critical';

  return (
    <div
      className={`rounded-xl bg-white dark:bg-obsidian-900 border transition-all duration-150 p-5 shadow-sm hover:border-slate-400 dark:hover:border-cobalt-500/50 ${
        isCritical
          ? 'border-rose-400/80 dark:border-rose-600/60 bg-rose-500/[0.02] dark:bg-rose-950/[0.15]'
          : 'border-slate-200 dark:border-white/10'
      }`}
    >
      {/* Top Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-bold text-cobalt-600 dark:text-cyan-400 bg-slate-100 dark:bg-obsidian-800 border border-slate-200 dark:border-white/10 px-2 py-0.5 rounded">
            {complaint.ticketId}
          </span>
          <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-obsidian-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/5">
            {complaint.final?.category || complaint.prediction?.category}
          </span>
          {complaint.isAnonymous && (
            <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> ANONYMOUS
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <UrgencyBadge urgency={complaint.final?.urgency} size="sm" />
          <span
            className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
              statusStyles[complaint.status] || statusStyles.submitted
            }`}
          >
            {statusLabel}
          </span>
        </div>
      </div>

      {/* Title */}
      <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mb-1.5 line-clamp-1">
        {complaint.title}
      </h3>

      {/* Description Snippet */}
      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2 mb-4 leading-relaxed font-sans">
        {complaint.description}
      </p>

      {/* Footer Info */}
      <div className="pt-3 border-t border-slate-100 dark:border-white/5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono">
          <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-medium">
            <Building2 className="w-3.5 h-3.5 text-cobalt-500" />
            {complaint.final?.department}
          </span>
          {complaint.location && (
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              {complaint.location}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            {new Date(complaint.createdAt).toLocaleDateString()}
          </span>
        </div>

        <Link
          to={`/complaints/${complaint._id}`}
          className="inline-flex items-center gap-1 font-mono text-xs font-bold text-cobalt-600 dark:text-cyan-400 hover:text-cobalt-700 dark:hover:text-cyan-300 transition-colors"
        >
          <span>INSPECT RECORD</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};
