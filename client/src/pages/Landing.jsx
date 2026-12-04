import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { EnterpriseLogo } from '../components/EnterpriseLogo';
import { useAuth } from '../hooks/useAuth';
import {
  ArrowRight,
  CheckCircle2,
  XCircle,
  Building2,
  GraduationCap,
  Wrench,
  UtensilsCrossed,
  Bus,
  Wifi,
  FileText,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  Cpu,
  BarChart3,
  Lock,
  Zap,
  Activity,
  Layers,
  Terminal,
  Server,
  Crosshair,
} from 'lucide-react';

export const Landing = () => {
  const { user } = useAuth();
  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (idx) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  const categoriesList = [
    { code: 'SEC-01', name: 'Hostel & Housing', icon: Building2, desc: 'Residences, water networks, warden escalations' },
    { code: 'SEC-02', name: 'Academic Affairs', icon: GraduationCap, desc: 'Curriculum schedules, internal assessments, exam cell' },
    { code: 'SEC-03', name: 'Civil & Infrastructure', icon: Wrench, desc: 'Power grids, civil repairs, elevators & campus facilities' },
    { code: 'SEC-04', name: 'Mess & Food Quality', icon: UtensilsCrossed, desc: 'Dining hygiene audits, food supply, cafeteria pricing' },
    { code: 'SEC-05', name: 'Campus Transport', icon: Bus, desc: 'Fleet telemetry, shuttle schedules, transit safety' },
    { code: 'SEC-06', name: 'IT & Digital Systems', icon: Wifi, desc: 'WLAN access, network gateways, computer labs, ERP' },
    { code: 'SEC-07', name: 'General Administration', icon: FileText, desc: 'Accounts, scholarship verification, bonafide credentials' },
    {
      code: 'SEC-08',
      name: 'Safety & Discipline',
      icon: ShieldAlert,
      desc: 'Anti-ragging cell, sexual harassment, 24/7 emergency response',
      highlight: true,
    },
  ];

  const faqs = [
    {
      q: 'How does the system ensure student privacy during sensitive complaints?',
      a: 'When "Anonymous Submission" is toggled, student identifying attributes (name, institutional email, roll number) are cryptographic-hashed and zeroed out before being presented to department operators. Only the incident narrative and location coordinates remain visible.',
    },
    {
      q: 'How does the deterministic safety override interact with machine learning predictions?',
      a: 'CampusCare AI pairs probabilistic NLP classification with a deterministic rule-based safety interceptor. If safety-critical keywords (such as ragging, assault, harassment, fire, or electrocution) are detected, the urgency is deterministically elevated to Critical [L4], notifying central administration within seconds regardless of model probability.',
    },
    {
      q: 'What occurs when the model produces low-confidence classifications?',
      a: 'Any prediction with classification confidence falling below the 60.0% threshold is automatically intercepted and directed to the Human-in-the-Loop Manual Review Queue. Administrators review the grievance, confirm true labels, and save the result into the Feedback collection for iterative retraining.',
    },
    {
      q: 'What is the operational latency between student submission and staff receipt?',
      a: 'End-to-end processing—encompassing text preprocessing, TF-IDF vectorization, calibrated linear inference, routing rules execution, and database persistence—operates in under 20 milliseconds on standard CPU hardware.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-obsidian-950 text-slate-900 dark:text-slate-100 selection:bg-cobalt-600 selection:text-white">
      <Navbar />

      <main className="flex-1">
        {/* ================= HERO SECTION ================= */}
        <section className="relative overflow-hidden border-b border-slate-200 dark:border-white/10 bg-grid-blueprint pt-16 pb-20 lg:pt-24 lg:pb-32">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Left Column: Architectural Specification */}
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded border border-slate-300 dark:border-white/10 bg-white dark:bg-obsidian-900 text-xs font-mono text-slate-700 dark:text-slate-300 shadow-sm">
                  <Terminal className="w-3.5 h-3.5 text-cobalt-600 dark:text-cyan-400" />
                  <span>CAMPUSCARE // INSTITUTIONAL DISPATCH MATRIX v2.4</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.08] font-sans">
                  Institutional Grievance Intelligence &{' '}
                  <span className="text-cobalt-600 dark:text-cyan-400">
                    Automated Dispatch.
                  </span>
                </h1>

                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed font-sans">
                  Autonomous student grievance triage powered by dual-output NLP classification, deterministic safety net overrides, and zero-latency departmental dispatch for campus administration.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2 font-mono text-xs">
                  <Link
                    to={user ? (user.role === 'student' ? '/student/submit' : `/${user.role}`) : '/login'}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg font-bold text-white bg-cobalt-600 hover:bg-cobalt-500 shadow-sm transition-all"
                  >
                    <span>INITIALIZE TICKET DISPATCH</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <a
                    href="#architecture"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg font-bold text-slate-800 dark:text-slate-200 bg-white dark:bg-obsidian-900 hover:bg-slate-100 dark:hover:bg-obsidian-800 border border-slate-200 dark:border-white/10 transition-all"
                  >
                    <span>VIEW ARCHITECTURE</span>
                  </a>
                </div>

                {/* Industrial Metric Ribbons */}
                <div className="pt-6 border-t border-slate-200 dark:border-white/10 grid grid-cols-3 gap-4 text-left font-mono">
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase block font-semibold">Triage Latency</span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">&lt; 20 ms / query</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase block font-semibold">Coverage Matrix</span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">8 Sectors // 4 Tiers</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase block font-semibold">Safety Override</span>
                    <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">Deterministic</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Industrial Telemetry Card */}
              <div className="lg:col-span-5">
                <div className="rounded-xl bg-white dark:bg-obsidian-900 border border-slate-300 dark:border-white/15 p-5 shadow-xl font-mono text-xs space-y-4">
                  {/* Console Top Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="font-bold text-[11px] text-slate-700 dark:text-slate-300">
                        INFERENCE RUNTIME // ACTIVE
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-obsidian-800 border border-slate-200 dark:border-white/5">
                      SVM_CALIBRATED
                    </span>
                  </div>

                  {/* Grievance Ingestion Stream */}
                  <div>
                    <span className="text-[10px] uppercase text-slate-400 block font-bold mb-1">
                      INGESTION_PAYLOAD [RAW_TEXT]
                    </span>
                    <div className="p-3 rounded bg-slate-50 dark:bg-obsidian-950 border border-slate-200 dark:border-white/5 text-slate-700 dark:text-slate-300 text-[11px] leading-relaxed">
                      "The Kaveri hostel water supply has been completely off for 48 hours. Sanitation is compromised."
                    </div>
                  </div>

                  {/* Dual Head Prediction Output Matrix */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-2 rounded bg-slate-50 dark:bg-obsidian-950 border border-slate-200 dark:border-white/5">
                      <span className="text-slate-400 text-[11px]">TARGET_CATEGORY:</span>
                      <span className="font-bold text-cobalt-600 dark:text-cyan-400">Hostel & Residences</span>
                    </div>

                    <div className="flex items-center justify-between p-2 rounded bg-slate-50 dark:bg-obsidian-950 border border-slate-200 dark:border-white/5">
                      <span className="text-slate-400 text-[11px]">URGENCY_TIER:</span>
                      <span className="font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                        HIGH [L3]
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-2 rounded bg-slate-50 dark:bg-obsidian-950 border border-slate-200 dark:border-white/5">
                      <span className="text-slate-400 text-[11px]">DISPATCH_DESK:</span>
                      <span className="font-bold text-slate-900 dark:text-white">Hostel Administration (Warden)</span>
                    </div>
                  </div>

                  {/* Calibrated Confidence Gauge */}
                  <div>
                    <div className="flex justify-between text-[11px] font-bold mb-1">
                      <span className="text-slate-400">CALIBRATED_PROBABILITY</span>
                      <span className="text-cobalt-600 dark:text-cyan-400 font-mono">0.962 [HIGH_CONFIDENCE]</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-obsidian-950 overflow-hidden">
                      <div className="h-full bg-cobalt-600 dark:bg-cyan-400 rounded-full w-[96.2%]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= TELEMETRY STRIP ================= */}
        <section className="border-b border-slate-200 dark:border-white/10 bg-white dark:bg-obsidian-900 py-8 font-mono">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-left">
              <div className="border-l-2 border-cobalt-600 pl-4">
                <p className="text-2xl font-black text-slate-900 dark:text-white">8 SECTORS</p>
                <p className="text-[11px] text-slate-500 uppercase mt-0.5">Campus Administrative Divisions</p>
              </div>
              <div className="border-l-2 border-cyan-500 pl-4">
                <p className="text-2xl font-black text-slate-900 dark:text-white">4 TIERS</p>
                <p className="text-[11px] text-slate-500 uppercase mt-0.5">Low → Medium → High → Critical</p>
              </div>
              <div className="border-l-2 border-emerald-500 pl-4">
                <p className="text-2xl font-black text-slate-900 dark:text-white">&lt; 20 MS</p>
                <p className="text-[11px] text-slate-500 uppercase mt-0.5">Avg Model Ingestion Latency</p>
              </div>
              <div className="border-l-2 border-amber-500 pl-4">
                <p className="text-2xl font-black text-slate-900 dark:text-white">HITL LOOP</p>
                <p className="text-[11px] text-slate-500 uppercase mt-0.5">Active Retraining Ingestion</p>
              </div>
            </div>
          </div>
        </section>

        {/* ================= CAPABILITIES & FEATURES ================= */}
        <section id="capabilities" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-14">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-cobalt-600 dark:text-cyan-400 block mb-1">
              SYSTEM CAPABILITIES
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Engineered for Institutional Reliability
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Cpu,
                title: 'Dual-Output NLP Classification',
                desc: 'Simultaneously predicts complaint category and urgency distribution using calibrated LinearSVC with sub-second inference.',
              },
              {
                icon: Crosshair,
                title: 'Deterministic Safety Interceptor',
                desc: 'Bypasses statistical uncertainty to deterministically escalate harassment, physical safety, and hazard keywords directly to Critical tier.',
              },
              {
                icon: Server,
                title: 'Programmatic Desk Dispatch',
                desc: 'Zero-touch ticket dispatch assigns grievances directly into responsible department queues with urgency-first sorting.',
              },
              {
                icon: Activity,
                title: 'Milestone Status Pipeline',
                desc: 'End-to-end transparent state machine tracking: Submitted → Assigned → In Progress → Resolved with timestamped operator notes.',
              },
              {
                icon: Lock,
                title: 'Cryptographic Identity Masking',
                desc: 'Zero-knowledge anonymization protects student identities for harassment or whistleblower reports without operational disruption.',
              },
              {
                icon: BarChart3,
                title: 'Active Learning Feedback Loop',
                desc: 'Administrator corrections on borderline cases are persisted into a dedicated Feedback registry for model retraining.',
              },
            ].map((cap, i) => {
              const Icon = cap.icon;
              return (
                <div
                  key={i}
                  className="rounded-xl p-6 bg-white dark:bg-obsidian-900 border border-slate-200 dark:border-white/10 shadow-sm space-y-3"
                >
                  <div className="w-10 h-10 rounded bg-slate-100 dark:bg-obsidian-800 text-cobalt-600 dark:text-cyan-400 flex items-center justify-center border border-slate-200 dark:border-white/5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{cap.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-sans">{cap.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ================= 8 ROUTING SECTORS ================= */}
        <section id="routing-matrix" className="py-20 border-y border-slate-200 dark:border-white/10 bg-slate-100/60 dark:bg-obsidian-900/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-14">
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-cobalt-600 dark:text-cyan-400 block mb-1">
                DISPATCH DOMAINS
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                8 Dedicated Campus Routing Sectors
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {categoriesList.map((cat, i) => {
                const Icon = cat.icon;
                return (
                  <div
                    key={i}
                    className={`rounded-xl p-5 border bg-white dark:bg-obsidian-900 transition-all ${
                      cat.highlight
                        ? 'border-rose-500/50 dark:border-rose-500/50 bg-rose-50/10'
                        : 'border-slate-200 dark:border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3 font-mono text-[11px]">
                      <span className="text-slate-400 font-bold">{cat.code}</span>
                      {cat.highlight && (
                        <span className="px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-[10px] font-bold">
                          PRIORITY INTERCEPT
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2.5 mb-2">
                      <Icon className="w-4 h-4 text-cobalt-600 dark:text-cyan-400" />
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">{cat.name}</h4>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-sans">
                      {cat.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================= ML BENCHMARK TEASER ================= */}
        <section id="ml-benchmark" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-white dark:bg-obsidian-900 border border-slate-200 dark:border-white/10 p-8 sm:p-12 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-white/10">
              <div>
                <span className="text-xs font-mono font-bold uppercase text-cobalt-600 dark:text-cyan-400">
                  EMPIRICAL EVALUATION
                </span>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                  Cross-Model Architecture Matrix
                </h3>
              </div>
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-cobalt-600 dark:text-cyan-400 hover:underline"
              >
                ACCESS ADMIN BENCHMARKS →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono">
              <div className="p-5 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-obsidian-950 space-y-2">
                <span className="text-[11px] text-slate-400 uppercase font-bold">TF-IDF + LinearSVC</span>
                <p className="text-2xl font-black text-slate-900 dark:text-white">100.0% <span className="text-xs text-slate-400 font-normal">Macro-F1</span></p>
                <p className="text-xs text-emerald-600 font-bold">~2.4 ms latency</p>
                <p className="text-[11px] text-slate-500 font-sans">Active production model. Ultra-low footprint.</p>
              </div>

              <div className="p-5 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-obsidian-950 space-y-2">
                <span className="text-[11px] text-slate-400 uppercase font-bold">PyTorch BiLSTM</span>
                <p className="text-2xl font-black text-slate-900 dark:text-white">91.1% <span className="text-xs text-slate-400 font-normal">Macro-F1</span></p>
                <p className="text-xs text-cobalt-500 font-bold">~11.8 ms latency</p>
                <p className="text-[11px] text-slate-500 font-sans">Bidirectional sequential context tracking.</p>
              </div>

              <div className="p-5 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-obsidian-950 space-y-2">
                <span className="text-[11px] text-slate-400 uppercase font-bold">DistilBERT Multi-Head</span>
                <p className="text-2xl font-black text-slate-900 dark:text-white">95.3% <span className="text-xs text-slate-400 font-normal">Macro-F1</span></p>
                <p className="text-xs text-slate-500 font-bold">~36.4 ms latency</p>
                <p className="text-[11px] text-slate-500 font-sans">Contextual transformer representations.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ================= FAQ ACCORDION ================= */}
        <section id="telemetry" className="py-20 border-t border-slate-200 dark:border-white/10 bg-slate-100/60 dark:bg-obsidian-900/50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-12">
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-cobalt-600 dark:text-cyan-400 block mb-1">
                SYSTEM DOCUMENTATION
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                Frequently Answered Inquiries
              </h2>
            </div>

            <div className="space-y-3">
              {faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={idx}
                    className="rounded-xl bg-white dark:bg-obsidian-900 border border-slate-200 dark:border-white/10 overflow-hidden shadow-sm"
                  >
                    <button
                      onClick={() => toggleFaq(idx)}
                      className="w-full px-5 py-4 text-left flex items-center justify-between text-xs sm:text-sm font-bold text-slate-900 dark:text-white focus:outline-none"
                    >
                      <span>{faq.q}</span>
                      {isOpen ? <ChevronUp className="w-4 h-4 text-cobalt-600" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-xs text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-white/5 pt-3 font-sans">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
