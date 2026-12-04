import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Sidebar } from '../components/Sidebar';
import { UrgencyBadge } from '../components/UrgencyBadge';
import { api } from '../services/api';
import {
  ShieldCheck,
  MapPin,
  FileText,
  AlertCircle,
  Loader2,
  ArrowRight,
  Terminal,
  Cpu,
  Building2,
  CheckCircle2,
} from 'lucide-react';

const CATEGORIES = [
  'Hostel',
  'Academic',
  'Infrastructure',
  'Mess/Canteen',
  'Transport',
  'IT/Network',
  'Administration',
  'Safety/Harassment',
];

export const SubmitComplaint = () => {
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [attachmentUrl, setAttachmentUrl] = useState('');

  // AI Analysis state
  const [analyzing, setAnalyzing] = useState(false);
  const [aiPrediction, setAiPrediction] = useState(null);
  const [correctedCategory, setCorrectedCategory] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Trigger AI Analysis
  const handleAnalyzeAI = async () => {
    if (description.trim().length < 20) {
      setErrorMessage('Minimum 20 characters required in incident narrative before executing AI pre-triage.');
      return;
    }
    try {
      setErrorMessage('');
      setAnalyzing(true);
      const res = await api.post('/complaints/analyze', { text: description });
      if (res.success && res.data) {
        setAiPrediction(res.data);
        setCorrectedCategory(res.data.category);
      }
    } catch (err) {
      setErrorMessage(err.message || 'NLP inference gateway temporarily unreachable.');
    } finally {
      setAnalyzing(false);
    }
  };

  // Final Submit
  const handleFinalSubmit = async (e) => {
    e.preventDefault();
    if (description.trim().length < 20) {
      setErrorMessage('Description must be at least 20 characters long.');
      return;
    }

    try {
      setErrorMessage('');
      setSubmitting(true);

      const payload = {
        title: title || description.slice(0, 45) + '...',
        description,
        location,
        isAnonymous,
        attachmentUrl,
        userCorrectedCategory: correctedCategory !== aiPrediction?.category ? correctedCategory : undefined,
      };

      const res = await api.post('/complaints', payload);
      if (res.success && res.data) {
        navigate(`/complaints/${res.data._id}`);
      }
    } catch (err) {
      setErrorMessage(err.message || 'Ticket dispatch failed. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-obsidian-950 text-slate-900 dark:text-slate-100">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          <Sidebar />

          <div className="flex-1 max-w-3xl space-y-6">
            {/* Header */}
            <div>
              <div className="flex items-center gap-2 text-cobalt-600 dark:text-cyan-400 text-xs font-mono font-bold uppercase tracking-wider mb-1">
                <Terminal className="w-3.5 h-3.5" />
                <span>INCIDENT INGESTION GATEWAY</span>
              </div>
              <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Dispatch New Grievance
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono">
                Payload is analyzed in real-time for multi-class sector categorization and deterministic safety triage
              </p>
            </div>

            {errorMessage && (
              <div className="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs flex items-start gap-2 font-mono">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="leading-relaxed">{errorMessage}</div>
              </div>
            )}

            <form onSubmit={handleFinalSubmit} className="space-y-6">
              <div className="rounded-xl bg-white dark:bg-obsidian-900 border border-slate-200 dark:border-white/10 p-6 space-y-5 shadow-sm">
                {/* Title */}
                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Grievance Subject / Header
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Brief summary (e.g. Kaveri Hostel Block C 3rd floor water shortage)"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-white/15 text-xs sm:text-sm bg-white dark:bg-obsidian-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-cobalt-500"
                  />
                </div>

                {/* Description Narrative */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                      Incident Narrative <span className="text-rose-500">*</span>
                    </label>
                    <span
                      className={`text-xs font-mono font-semibold ${
                        description.length < 20 ? 'text-amber-500' : 'text-emerald-500'
                      }`}
                    >
                      [{description.length} / 20 MIN CHARS]
                    </span>
                  </div>
                  <textarea
                    rows={4}
                    required
                    placeholder="Describe the problem, duration, affected campus area, and operational impact..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 text-xs sm:text-sm bg-white dark:bg-obsidian-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-cobalt-500 font-sans"
                  />
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] text-slate-400 font-mono">
                      // Include exact room or laboratory tags for direct technician dispatch.
                    </p>
                    <button
                      type="button"
                      disabled={description.length < 20 || analyzing}
                      onClick={handleAnalyzeAI}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono font-bold uppercase tracking-wider text-cobalt-600 dark:text-cyan-400 bg-cobalt-500/10 hover:bg-cobalt-500/20 border border-cobalt-500/25 disabled:opacity-40 transition-colors"
                    >
                      {analyzing ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>ANALYZING INFERENCE...</span>
                        </>
                      ) : (
                        <>
                          <Cpu className="w-3.5 h-3.5" />
                          <span>PRE-TRIAGE WITH NLP</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Location & Image Attachment */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                      Campus Coordinates / Location
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="e.g. Kaveri Hostel Block C, Room 312"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="w-full pl-9 pr-3.5 py-2 rounded-lg border border-slate-300 dark:border-white/15 text-xs sm:text-sm bg-white dark:bg-obsidian-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-cobalt-500"
                      />
                      <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                      Attachment Telemetry URL
                    </label>
                    <div className="relative">
                      <input
                        type="url"
                        placeholder="https://imgur.com/... photo attachment"
                        value={attachmentUrl}
                        onChange={(e) => setAttachmentUrl(e.target.value)}
                        className="w-full pl-9 pr-3.5 py-2 rounded-lg border border-slate-300 dark:border-white/15 text-xs sm:text-sm bg-white dark:bg-obsidian-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-cobalt-500"
                      />
                      <FileText className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>
                </div>

                {/* Cryptographic Anonymity Toggle */}
                <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-obsidian-950 border border-slate-200 dark:border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-purple-500" />
                    <div>
                      <p className="text-xs font-mono font-bold text-slate-900 dark:text-white">CRYPTOGRAPHIC ANONYMOUS REPORTING</p>
                      <p className="text-[11px] text-slate-500 font-sans">
                        Zeroes out student name and roll number before operator desk view.
                      </p>
                    </div>
                  </div>

                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cobalt-600"></div>
                  </label>
                </div>
              </div>

              {/* AI Prediction Diagnostic Output */}
              {aiPrediction && (
                <div className="rounded-xl border border-cobalt-500/30 dark:border-cyan-500/30 bg-white dark:bg-obsidian-900 p-5 space-y-4 shadow-sm font-mono text-xs">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
                    <div className="flex items-center gap-2">
                      <Cpu className="w-4 h-4 text-cobalt-600 dark:text-cyan-400" />
                      <span className="font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                        NLP INGESTION TELEMETRY
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400">
                      MODEL: {aiPrediction.model} // LATENCY: {aiPrediction.latency_ms}ms
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3 rounded bg-slate-50 dark:bg-obsidian-950 border border-slate-200 dark:border-white/5">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold block mb-0.5">TARGET_SECTOR</span>
                      <span className="text-xs font-bold text-cobalt-600 dark:text-cyan-400 font-sans">
                        {aiPrediction.category}
                      </span>
                    </div>

                    <div className="p-3 rounded bg-slate-50 dark:bg-obsidian-950 border border-slate-200 dark:border-white/5">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold block mb-1">URGENCY_SEVERITY</span>
                      <div>
                        <UrgencyBadge urgency={aiPrediction.urgency} size="sm" />
                      </div>
                    </div>

                    <div className="p-3 rounded bg-slate-50 dark:bg-obsidian-950 border border-slate-200 dark:border-white/5">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold block mb-0.5">DISPATCH_DESK</span>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate block font-sans">
                        {aiPrediction.suggestedDepartment || aiPrediction.department}
                      </span>
                    </div>
                  </div>

                  {/* Confidence Gauge */}
                  <div>
                    <div className="flex justify-between text-[11px] font-bold mb-1">
                      <span className="text-slate-400">CALIBRATED_CONFIDENCE</span>
                      <span className="text-cobalt-600 dark:text-cyan-400">
                        {(aiPrediction.confidence * 100).toFixed(1)}% [VALIDATED]
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-obsidian-950 overflow-hidden">
                      <div
                        className="h-full bg-cobalt-600 dark:bg-cyan-400 rounded-full"
                        style={{ width: `${Math.min(100, aiPrediction.confidence * 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* Student Category Confirmation / Correction */}
                  <div className="pt-2 border-t border-slate-200 dark:border-white/10 font-sans">
                    <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                      Confirm or Adjust Target Category:
                    </label>
                    <select
                      value={correctedCategory}
                      onChange={(e) => setCorrectedCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-xs font-mono font-bold border border-slate-300 dark:border-white/15 bg-white dark:bg-obsidian-950 text-slate-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-cobalt-500"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c} {c === aiPrediction.category ? '[AI PREDICTED]' : ''}
                        </option>
                      ))}
                    </select>
                    {correctedCategory !== aiPrediction.category && (
                      <p className="text-[11px] font-mono text-cobalt-600 dark:text-cyan-400 mt-1">
                        ✓ Operator adjustment flagged for Active Learning Retraining Registry.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Final Submit Action */}
              <button
                type="submit"
                disabled={submitting || description.trim().length < 20}
                className="w-full py-3 px-6 rounded-lg font-mono text-xs font-bold uppercase tracking-wider text-white bg-cobalt-600 hover:bg-cobalt-500 disabled:opacity-50 shadow-sm flex items-center justify-center gap-2 transition-all"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>DISPATCHING INCIDENT TO PERIMETER...</span>
                  </>
                ) : (
                  <>
                    <span>CONFIRM & EXECUTE DISPATCH</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};
