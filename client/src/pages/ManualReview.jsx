import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Sidebar } from '../components/Sidebar';
import { UrgencyBadge } from '../components/UrgencyBadge';
import { EmptyState } from '../components/EmptyState';
import { api } from '../services/api';
import {
  ClipboardCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  Building2,
  MapPin,
  Calendar,
  Save,
  ArrowRight,
  ExternalLink,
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

const DEPARTMENTS = [
  'Hostel Administration (Warden Office)',
  'Academic Section & Examination Cell',
  'Estate & Campus Maintenance',
  'Mess & Food Quality Committee',
  'Transport Department',
  'IT Services & Network Support',
  'General Administration Office',
  'Internal Complaints Committee (Safety & Discipline)',
];

export const ManualReview = () => {
  const [reviewItems, setReviewItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);

  // Form override state
  const [overrideCat, setOverrideCat] = useState('');
  const [overrideUrg, setOverrideUrg] = useState('Medium');
  const [overrideDept, setOverrideDept] = useState('');
  const [overrideNote, setOverrideNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchReviewQueue = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/review-queue');
      if (res.success) {
        setReviewItems(res.data || []);
        if (res.data?.length > 0 && !selectedTicket) {
          selectTicket(res.data[0]);
        }
      }
    } catch (err) {
      console.error('Error fetching review queue:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviewQueue();
  }, []);

  const selectTicket = (ticket) => {
    setSelectedTicket(ticket);
    setOverrideCat(ticket.final?.category || ticket.prediction?.category || 'Hostel');
    setOverrideUrg(ticket.final?.urgency || ticket.prediction?.urgency || 'Medium');
    setOverrideDept(ticket.final?.department || ticket.prediction?.department || DEPARTMENTS[0]);
    setOverrideNote('');
    setSuccessMsg('');
  };

  const handleSaveOverride = async (e) => {
    e.preventDefault();
    if (!selectedTicket) return;

    try {
      setSubmitting(true);
      setSuccessMsg('');

      const res = await api.patch(`/admin/complaints/${selectedTicket._id}/labels`, {
        category: overrideCat,
        urgency: overrideUrg,
        department: overrideDept,
        note: overrideNote,
      });

      if (res.success) {
        setSuccessMsg(`Ticket ${selectedTicket.ticketId} successfully triaged and dispatched.`);
        // Refresh queue
        const updated = reviewItems.filter((item) => item._id !== selectedTicket._id);
        setReviewItems(updated);
        setSelectedTicket(updated[0] || null);
      }
    } catch (err) {
      alert(err.message || 'Failed to update labels');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-slate-100">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          <Sidebar />

          <div className="flex-1 space-y-6">
            <div>
              <div className="flex items-center gap-2 text-amber-600 text-xs font-bold uppercase tracking-wider mb-1">
                <ClipboardCheck className="w-4 h-4" />
                <span>Human-In-The-Loop Triage</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Manual Review Queue
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                Complaints with confidence score &lt; 60% or unclassified text. Corrections are saved to the Feedback collection for model retraining.
              </p>
            </div>

            {successMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {loading ? (
              <div className="py-20 flex justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
              </div>
            ) : reviewItems.length === 0 ? (
              <EmptyState
                icon={CheckCircle2}
                title="Review Queue is Empty"
                description="All submitted complaints have met confidence thresholds and were automatically dispatched."
              />
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left List of Pending Review Tickets */}
                <div className="lg:col-span-5 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Pending Verification ({reviewItems.length})
                  </h3>

                  {reviewItems.map((ticket) => {
                    const isSelected = selectedTicket?._id === ticket._id;
                    const conf = ticket.prediction?.confidence ? (ticket.prediction.confidence * 100).toFixed(0) : 50;

                    return (
                      <div
                        key={ticket._id}
                        onClick={() => selectTicket(ticket)}
                        className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-400 dark:border-indigo-600 shadow-sm'
                            : 'bg-white dark:bg-navy-900 border-slate-200/80 dark:border-slate-800 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                            {ticket.ticketId}
                          </span>
                          <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/80 px-2 py-0.5 rounded">
                            {conf}% Conf
                          </span>
                        </div>

                        <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1 mb-1">
                          {ticket.title}
                        </h4>

                        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                          {ticket.description}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Right Panel: Active Review & Override Form */}
                {selectedTicket && (
                  <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-6 shadow-sm">
                    <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                      <div>
                        <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950 px-2.5 py-1 rounded">
                          {selectedTicket.ticketId}
                        </span>
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-2">
                          {selectedTicket.title}
                        </h2>
                      </div>
                      <Link
                        to={`/complaints/${selectedTicket._id}`}
                        target="_blank"
                        className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1"
                      >
                        Open Ticket <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>

                    {/* Complaint Text */}
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-navy-950/80 border border-slate-200/60 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {selectedTicket.description}
                    </div>

                    {/* Original Prediction Diagnostic Box */}
                    <div className="p-4 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 text-xs space-y-2">
                      <div className="flex items-center gap-1.5 font-bold text-amber-800 dark:text-amber-200">
                        <Sparkles className="w-4 h-4 text-amber-600" />
                        <span>Original Model Guess</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <span className="text-[10px] text-slate-500 block">Category</span>
                          <span className="font-bold">{selectedTicket.prediction?.category}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block">Urgency</span>
                          <span className="font-bold">{selectedTicket.prediction?.urgency}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block">Confidence</span>
                          <span className="font-bold text-rose-600">
                            {selectedTicket.prediction?.confidence
                              ? `${(selectedTicket.prediction.confidence * 100).toFixed(1)}%`
                              : 'Low'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Admin Override Inputs */}
                    <form onSubmit={handleSaveOverride} className="space-y-4 pt-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                        Admin Label Correction (Feeds Active Learning Loop)
                      </h3>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                            Verified Category
                          </label>
                          <select
                            value={overrideCat}
                            onChange={(e) => setOverrideCat(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-950 dark:text-white"
                          >
                            {CATEGORIES.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                            Urgency Escalation
                          </label>
                          <select
                            value={overrideUrg}
                            onChange={(e) => setOverrideUrg(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-950 dark:text-white"
                          >
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                            <option value="Critical">Critical (Emergency Priority)</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                          Assigned Department Desk
                        </label>
                        <select
                          value={overrideDept}
                          onChange={(e) => setOverrideDept(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-950 dark:text-white"
                        >
                          {DEPARTMENTS.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                          Reviewer Annotation Note
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Corrected to Estate Maintenance due to pipe issue phrasing"
                          value={overrideNote}
                          onChange={(e) => setOverrideNote(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-950 dark:text-white"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full py-3 px-4 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Updating Labels & Dispatching...</span>
                          </>
                        ) : (
                          <>
                            <Save className="w-4 h-4" />
                            <span>Confirm Labels & Dispatch to Department</span>
                          </>
                        )}
                      </button>
                    </form>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};
