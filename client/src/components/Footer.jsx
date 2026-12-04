import React from 'react';
import { EnterpriseLogo } from './EnterpriseLogo';
import { ShieldCheck, Cpu, Terminal, GitBranch } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="border-t border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-obsidian-950 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-3">
            <EnterpriseLogo size="md" />
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md leading-relaxed pt-1">
              Autonomous campus grievance classification, triage, and programmatic dispatch engine. Developed with a high-throughput multi-class NLP pipeline and Human-in-the-Loop active learning.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-2 text-[11px] font-mono text-slate-500">
              <span className="px-2 py-0.5 rounded border border-slate-200 dark:border-white/10 bg-white dark:bg-obsidian-900">
                DISTILBERT + BILSTM + SVM
              </span>
              <span className="px-2 py-0.5 rounded border border-slate-200 dark:border-white/10 bg-white dark:bg-obsidian-900">
                MERN GATEWAY
              </span>
              <span className="px-2 py-0.5 rounded border border-slate-200 dark:border-white/10 bg-white dark:bg-obsidian-900">
                FASTAPI v1.0
              </span>
            </div>
          </div>

          {/* Institutional Architecture */}
          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
              Infrastructure
            </h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400 font-medium">
              <li>
                <a href="#capabilities" className="hover:text-cobalt-600 dark:hover:text-cyan-400 transition-colors">
                  Multi-Class Triage Matrix
                </a>
              </li>
              <li>
                <a href="#architecture" className="hover:text-cobalt-600 dark:hover:text-cyan-400 transition-colors">
                  Urgency Escalation Engine
                </a>
              </li>
              <li>
                <a href="#ml-benchmark" className="hover:text-cobalt-600 dark:hover:text-cyan-400 transition-colors">
                  Model Latency Benchmarks
                </a>
              </li>
              <li>
                <a href="#routing-matrix" className="hover:text-cobalt-600 dark:hover:text-cyan-400 transition-colors">
                  Department Routing Map
                </a>
              </li>
            </ul>
          </div>

          {/* Laboratory Engineering Credits */}
          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
              Project Engineering
            </h4>
            <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
              <div>
                <p className="font-bold text-slate-800 dark:text-slate-200">Dharshan S</p>
                <p className="text-[11px] text-slate-500 font-mono">ML Engineering & Full-Stack Architecture</p>
              </div>
              <p className="text-[10px] text-slate-500 pt-1 font-mono uppercase">
                Machine Learning Laboratory Capstone
              </p>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-slate-200 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400 font-mono">
          <p>© {new Date().getFullYear()} CampusCare AI. Institutional Dispatch Matrix.</p>
          <div className="flex items-center gap-4 text-[11px]">
            <span>STRICT PRIVACY VAULT</span>
            <span>•</span>
            <span>WCAG 2.1 AA COMPLIANT</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
