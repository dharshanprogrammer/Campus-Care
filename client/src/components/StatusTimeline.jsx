import React from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';

const STEPS = [
  { key: 'submitted', label: 'SUBMITTED', code: '01' },
  { key: 'assigned', label: 'ASSIGNED', code: '02' },
  { key: 'in_progress', label: 'IN PROGRESS', code: '03' },
  { key: 'resolved', label: 'RESOLVED', code: '04' },
  { key: 'closed', label: 'CLOSED', code: '05' },
];

export const StatusTimeline = ({ currentStatus, statusHistory = [] }) => {
  const isNeedsReview = currentStatus === 'needs_review';
  const statusOrder = ['submitted', 'assigned', 'in_progress', 'resolved', 'closed'];
  const currentIndex = statusOrder.indexOf(currentStatus);

  return (
    <div className="w-full py-4">
      {isNeedsReview && (
        <div className="mb-6 p-3.5 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center gap-3">
          <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
          <div>
            <p className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400">
              PENDING MANUAL VERIFICATION [FLAG_LOW_CONFIDENCE]
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Classification confidence below deterministic threshold. Routed to human-in-the-loop review.
            </p>
          </div>
        </div>
      )}

      {/* Industrial Stepper Track */}
      <div className="relative flex items-center justify-between">
        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-200 dark:bg-white/10 -translate-y-1/2 z-0" />
        <div
          className="absolute top-1/2 left-0 h-0.5 bg-cobalt-600 dark:bg-cyan-500 -translate-y-1/2 z-0 transition-all duration-300"
          style={{
            width: `${Math.max(0, (currentIndex / (STEPS.length - 1)) * 100)}%`,
          }}
        />

        {STEPS.map((step, idx) => {
          const isDone = currentIndex > idx;
          const isCurrent = currentIndex === idx;
          const historyEntry = statusHistory.find((h) => h.status === step.key);

          return (
            <div key={step.key} className="relative z-10 flex flex-col items-center">
              <div
                className={`w-7 h-7 rounded flex items-center justify-center font-mono text-[11px] font-bold transition-all border ${
                  isDone
                    ? 'bg-cobalt-600 border-cobalt-600 text-white'
                    : isCurrent
                    ? 'bg-white dark:bg-obsidian-900 border-cobalt-600 dark:border-cyan-400 text-cobalt-600 dark:text-cyan-400 ring-2 ring-cobalt-500/20'
                    : 'bg-slate-100 dark:bg-obsidian-800 border-slate-300 dark:border-white/10 text-slate-400'
                }`}
              >
                {isDone ? (
                  <CheckCircle2 className="w-4 h-4 text-white" />
                ) : (
                  <span>{step.code}</span>
                )}
              </div>
              <span
                className={`mt-2 font-mono text-[10px] font-bold tracking-wider whitespace-nowrap ${
                  isCurrent
                    ? 'text-cobalt-600 dark:text-cyan-400'
                    : isDone
                    ? 'text-slate-800 dark:text-slate-200'
                    : 'text-slate-400 dark:text-slate-600'
                }`}
              >
                {step.label}
              </span>
              {historyEntry?.at && (
                <span className="font-mono text-[9px] text-slate-400 mt-0.5">
                  {new Date(historyEntry.at).toLocaleDateString(undefined, { month: 'numeric', day: 'numeric' })}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
