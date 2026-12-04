import React from 'react';

/**
 * Enterprise Emblem for CampusCare AI.
 * Represents an architectural campus shield integrated with a neural dispatch matrix.
 */
export const EnterpriseLogo = ({ size = 'md', showText = true, className = '' }) => {
  const sizeMap = {
    sm: { icon: 26, textClass: 'text-base', subClass: 'text-[9px]' },
    md: { icon: 34, textClass: 'text-lg', subClass: 'text-[10px]' },
    lg: { icon: 44, textClass: 'text-2xl', subClass: 'text-xs' },
    xl: { icon: 56, textClass: 'text-3xl', subClass: 'text-xs' },
  };

  const { icon: iconSize, textClass, subClass } = sizeMap[size] || sizeMap.md;

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {/* Precision Geometric Vector Emblem */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform hover:scale-105 duration-200"
      >
        <defs>
          <linearGradient id="shieldGrad" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="50%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="coreNexus" x1="16" y1="12" x2="32" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id="edgeGleam" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#1E293B" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Outer Hexagonal Shield Foundation */}
        <polygon
          points="24,3 43,12 43,33 24,45 5,33 5,12"
          fill="#0B1220"
          stroke="url(#shieldGrad)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Top-Edge Architectural Gleam */}
        <polyline
          points="5,12 24,3 43,12"
          stroke="url(#edgeGleam)"
          strokeWidth="1.75"
          strokeLinecap="round"
        />

        {/* Neural Grid Interconnect Lines */}
        <line x1="24" y1="14" x2="24" y2="24" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
        <line x1="15" y1="30" x2="24" y2="24" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
        <line x1="33" y1="30" x2="24" y2="24" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round" opacity="0.7" />

        {/* Central Intelligence Nexus (Diamond Node) */}
        <polygon
          points="24,19 29,24 24,29 19,24"
          fill="url(#coreNexus)"
          stroke="#93C5FD"
          strokeWidth="1.2"
        />
        <circle cx="24" cy="24" r="2.2" fill="#FFFFFF" />

        {/* Tri-Node Dispatch Vertices */}
        <circle cx="24" cy="13" r="2.5" fill="#38BDF8" />
        <circle cx="14" cy="31" r="2.5" fill="#60A5FA" />
        <circle cx="34" cy="31" r="2.5" fill="#60A5FA" />

        {/* Baseline Status Arc */}
        <path
          d="M 14 36 Q 24 41 34 36"
          stroke="#0284C7"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
          opacity="0.6"
        />
      </svg>

      {/* Enterprise Brand Identity Typography */}
      {showText && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className={`font-black tracking-tight text-slate-900 dark:text-white ${textClass} font-sans`}>
              CAMPUS<span className="text-cobalt-600 dark:text-cobalt-400">CARE</span>
            </span>
            <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider bg-slate-900 text-cyan-400 dark:bg-cobalt-950 dark:text-cyan-300 border border-slate-700/60 dark:border-cobalt-800">
              CORE AI
            </span>
          </div>
          <span className={`font-mono font-semibold text-slate-500 dark:text-slate-400 tracking-wider uppercase ${subClass}`}>
            INSTITUTIONAL DISPATCH MATRIX
          </span>
        </div>
      )}
    </div>
  );
};
