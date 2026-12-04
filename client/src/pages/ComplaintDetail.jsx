import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { UrgencyBadge } from '../components/UrgencyBadge';
import { StatusTimeline } from '../components/StatusTimeline';
import { useAuth } from '../hooks/useAuth';
import { api } from '../services/api';
import {
  ArrowLeft,
  Building2,
  Calendar,
  MapPin,
  ShieldCheck,
  MessageSquare,
  Send,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Cpu,
  User,
  Terminal,
} from 'lucide-react';

export const ComplaintDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [remarkText, setRemarkText] = useState('');
  const [submittingRemark, setSubmittingRemark] = useState(false);
  const [statusUpdate, setStatusUpdate] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [actionSuccess, setActionSuccess] = useState('');

  const fetchComplaint = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/complaints/${id}`);
      if (res.success && res.data) {
        setComplaint(res.data);
        setStatusUpdate(res.data.status);
      }
    } catch (err) {
      console.error('Error fetching complaint details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  // Submit Remark
  const handlePostRemark = async (e) => {
    e.preventDefault();
    if (!remarkText.trim()) return;

    try {
      setSubmittingRemark(true);
      const res = await api.post(`/complaints/${id}/remarks`, { text: remarkText });
      if (res.success) {
        setRemarkText('');
        fetchComplaint();
      }
    } catch (err) {
      alert(err.message || 'Failed to post remark');
    } finally {
      setSubmittingRemark(false);
    }
  };

  // Update Status (Staff & Admin)
  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    try {
      setUpdatingStatus(true);
      setActionSuccess('');
      const res = await api.patch(`/complaints/${id}/status`, {
        status: statusUpdate,
        note: statusNote || `Status updated to ${statusUpdate}`,
      });
      if (res.success) {
        setActionSuccess(`Status milestone updated to ${statusUpdate.toUpperCase()}`);
        setStatusNote('');
        fetchComplaint();
      }
    } catch (err) {
      alert(err.message || 'Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-obsidian-950">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-cobalt-600" />
        </div>
        <Footer />
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-obsidian-950">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center font-mono">
          <AlertCircle className="w-10 h-10 text-rose-500 mb-3" />
          <h2 className="text-lg font-bold">GRIEVANCE RECORD NOT FOUND</h2>
          <Link to="/" className="mt-4 text-xs font-bold text-cobalt-600 hover:underline">
            RETURN TO GATEWAY
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const isStaffOrAdmin = user?.role === 'staff' || user?.role === 'admin';
  const isCritical = complaint.final?.urgency === 'Critical';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-obsidian-950 text-slate-900 dark:text-slate-100">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-slate-500 hover:text-cobalt-600 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>RETURN TO REGISTRY</span>
          </button>

          <span className="font-mono text-xs font-bold text-cobalt-600 dark:text-cyan-400 bg-slate-100 dark:bg-obsidian-900 border border-slate-200 dark:border-white/10 px-2.5 py-1 rounded">
            RECORD_ID: {complaint.ticketId}
          </span>
        </div>

        {/* Action success alert */}
        {actionSuccess && (
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-mono flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {/* Main Ticket Record Card */}
        <div
          className={`rounded-xl bg-white dark:bg-obsidian-900 border p-6 sm:p-8 space-y-6 shadow-sm ${
            isCritical
              ? 'border-rose-500/50 dark:border-rose-600/50'
              : 'border-slate-200 dark:border-white/10'
          }`}
        >
          {/* Header Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-obsidian-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/5">
                {complaint.final?.category}
              </span>
              <UrgencyBadge urgency={complaint.final?.urgency} size="md" />
              {complaint.isAnonymous && (
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> ANONYMOUS REPORT
                </span>
              )}
            </div>

            <span className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              FILED: {new Date(complaint.createdAt).toLocaleString()}
            </span>
          </div>

          {/* Title & Description */}
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-2">
              {complaint.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line font-sans">
              {complaint.description}
            </p>
          </div>

          {/* Context Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100 dark:border-white/5 text-xs font-mono">
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <Building2 className="w-4 h-4 text-cobalt-500 shrink-0" />
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">DISPATCH DESK</span>
                <span className="font-bold">{complaint.final?.department}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <MapPin className="w-4 h-4 text-cobalt-500 shrink-0" />
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">CAMPUS SECTOR</span>
                <span className="font-bold">{complaint.location || 'CAMPUS WIDE'}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <User className="w-4 h-4 text-cobalt-500 shrink-0" />
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">ORIGIN OPERATOR</span>
                <span className="font-bold">
                  {complaint.student?.name || 'ANONYMOUS STUDENT'}
                  {complaint.student?.rollNumber && ` (${complaint.student.rollNumber})`}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Milestone Resolution Pipeline */}
        <div className="rounded-xl bg-white dark:bg-obsidian-900 border border-slate-200 dark:border-white/10 p-6 shadow-sm">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
            RESOLUTION PIPELINE PROGRESS
          </h3>
          <StatusTimeline currentStatus={complaint.status} statusHistory={complaint.statusHistory} />
        </div>

        {/* NLP Diagnostics Audit Block */}
        <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-obsidian-900 p-5 space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-white/5">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-cobalt-600 dark:text-cyan-400" />
              <h3 className="font-bold uppercase tracking-wider text-slate-900 dark:text-white text-[11px]">
                NLP INFERENCE AUDIT RECORD
              </h3>
            </div>
            <span className="text-[10px] text-slate-400">
              ENGINE: {complaint.prediction?.modelUsed || 'svm'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-2.5 rounded bg-slate-50 dark:bg-obsidian-950 border border-slate-200 dark:border-white/5">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">RAW CATEGORY</span>
              <span className="font-bold text-cobalt-600 dark:text-cyan-400">{complaint.prediction?.category}</span>
            </div>
            <div className="p-2.5 rounded bg-slate-50 dark:bg-obsidian-950 border border-slate-200 dark:border-white/5">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">RAW URGENCY</span>
              <span className="font-bold text-amber-600 dark:text-amber-400">{complaint.prediction?.urgency}</span>
            </div>
            <div className="p-2.5 rounded bg-slate-50 dark:bg-obsidian-950 border border-slate-200 dark:border-white/5">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">CONFIDENCE</span>
              <span className="font-bold text-emerald-600">
                {complaint.prediction?.confidence
                  ? `${(complaint.prediction.confidence * 100).toFixed(1)}%`
                  : 'N/A'}
              </span>
            </div>
            <div className="p-2.5 rounded bg-slate-50 dark:bg-obsidian-950 border border-slate-200 dark:border-white/5">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">SAFETY INTERCEPT</span>
              <span className="font-bold text-rose-600">
                {complaint.prediction?.safetyEscalation ? 'ACTIVE [OVERRIDDEN]' : 'NORMAL'}
              </span>
            </div>
          </div>
        </div>

        {/* Staff & Admin Action Controls */}
        {isStaffOrAdmin && (
          <div className="rounded-xl bg-white dark:bg-obsidian-900 border border-slate-200 dark:border-white/10 p-6 space-y-4 shadow-sm font-mono text-xs">
            <h3 className="font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              DESK DISPATCH CONTROLS
            </h3>

            <form onSubmit={handleUpdateStatus} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block uppercase text-slate-400 mb-1 font-bold">Transition State</label>
                <select
                  value={statusUpdate}
                  onChange={(e) => setStatusUpdate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-obsidian-950 dark:text-white font-bold"
                >
                  <option value="submitted">SUBMITTED</option>
                  <option value="assigned">ASSIGNED</option>
                  <option value="in_progress">IN PROGRESS</option>
                  <option value="resolved">RESOLVED</option>
                  <option value="closed">CLOSED</option>
                  <option value="needs_review">NEEDS REVIEW</option>
                </select>
              </div>

              <div>
                <label className="block uppercase text-slate-400 mb-1 font-bold">Action Log Note</label>
                <input
                  type="text"
                  placeholder="e.g. Electrician dispatched to site"
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-obsidian-950 dark:text-white"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={updatingStatus}
                  className="w-full py-2 px-4 rounded-lg font-bold uppercase text-white bg-cobalt-600 hover:bg-cobalt-500 disabled:opacity-50 transition-colors shadow-sm"
                >
                  {updatingStatus ? 'COMMITTING...' : 'COMMIT STATE CHANGE'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Operational Remarks Audit Log */}
        <div className="rounded-xl bg-white dark:bg-obsidian-900 border border-slate-200 dark:border-white/10 p-6 space-y-5 shadow-sm">
          <div className="flex items-center gap-2 font-mono">
            <MessageSquare className="w-4 h-4 text-cobalt-600 dark:text-cyan-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              DISPATCH AUDIT LOG & REMARKS ({complaint.remarks?.length || 0})
            </h3>
          </div>

          {complaint.remarks?.length === 0 ? (
            <p className="text-xs text-slate-400 italic font-mono">No remarks posted to this incident record.</p>
          ) : (
            <div className="space-y-2.5">
              {complaint.remarks.map((r, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-lg bg-slate-50 dark:bg-obsidian-950 border border-slate-200 dark:border-white/5 space-y-1"
                >
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white">{r.by?.name || 'Operator'}</span>
                      <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 rounded bg-slate-200 dark:bg-obsidian-800 text-slate-700 dark:text-slate-300">
                        {r.role}
                      </span>
                    </div>
                    <span className="text-slate-400">{new Date(r.at).toLocaleString()}</span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans">{r.text}</p>
                </div>
              ))}
            </div>
          )}

          {/* Post New Remark */}
          <form onSubmit={handlePostRemark} className="pt-3 border-t border-slate-100 dark:border-white/5 flex gap-2">
            <input
              type="text"
              placeholder="Append timestamped remark to incident record..."
              value={remarkText}
              onChange={(e) => setRemarkText(e.target.value)}
              className="flex-1 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-white/15 text-xs bg-white dark:bg-obsidian-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-cobalt-500 font-sans"
            />
            <button
              type="submit"
              disabled={submittingRemark || !remarkText.trim()}
              className="px-4 py-2 rounded-lg text-xs font-mono font-bold uppercase text-white bg-cobalt-600 hover:bg-cobalt-500 disabled:opacity-50 flex items-center gap-1.5 shrink-0"
            >
              {submittingRemark ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              <span>POST</span>
            </button>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
};
