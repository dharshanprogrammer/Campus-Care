import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Sidebar } from '../components/Sidebar';
import { StatCard } from '../components/StatCard';
import { ComplaintCard } from '../components/ComplaintCard';
import { EmptyState } from '../components/EmptyState';
import { UrgencyBadge } from '../components/UrgencyBadge';
import { useAuth } from '../hooks/useAuth';
import { api } from '../services/api';
import {
  ShieldAlert,
  Clock,
  AlertTriangle,
  CheckCircle2,
  FolderOpen,
  Loader2,
  Filter,
  Search,
  Building2,
} from 'lucide-react';

export const StaffDashboard = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [kpis, setKpis] = useState({ total: 0, critical: 0, inProgress: 0, resolved: 0 });
  const [loading, setLoading] = useState(true);
  const [urgencyFilter, setUrgencyFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  const fetchStaffQueue = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (urgencyFilter !== 'all') params.append('urgency', urgencyFilter);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (search.trim()) params.append('search', search.trim());

      const res = await api.get(`/staff/complaints?${params.toString()}`);
      if (res.success) {
        setComplaints(res.data || []);
        if (res.kpis) setKpis(res.kpis);
      }
    } catch (err) {
      console.error('Error fetching staff queue:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaffQueue();
  }, [urgencyFilter, statusFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchStaffQueue();
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-slate-100">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          <Sidebar />

          <div className="flex-1 space-y-8">
            {/* Department Greeting Header */}
            <div className="rounded-3xl bg-white dark:bg-navy-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 text-xs font-bold uppercase tracking-wider mb-1">
                    <Building2 className="w-4 h-4" />
                    <span>{user?.department || 'Department Staff Queue'}</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                    Prioritized Dispatch Queue
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Tickets auto-routed to your office, ordered by urgency priority (Critical & High at top).
                  </p>
                </div>

                {kpis.critical > 0 && (
                  <div className="px-4 py-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-900 flex items-center gap-2 text-rose-700 dark:text-rose-300 animate-pulse">
                    <ShieldAlert className="w-5 h-5 shrink-0" />
                    <span className="text-xs font-bold">{kpis.critical} Critical Emergency Alert(s)</span>
                  </div>
                )}
              </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <StatCard
                title="Total Tickets"
                value={kpis.total}
                subtitle="Assigned to department"
                icon={FolderOpen}
                color="indigo"
              />
              <StatCard
                title="Critical Alerts"
                value={kpis.critical}
                subtitle="Requires instant action"
                icon={ShieldAlert}
                color="rose"
              />
              <StatCard
                title="In Progress"
                value={kpis.inProgress}
                subtitle="Active on site"
                icon={AlertTriangle}
                color="amber"
              />
              <StatCard
                title="Resolved"
                value={kpis.resolved}
                subtitle="Successfully closed"
                icon={CheckCircle2}
                color="emerald"
              />
            </div>

            {/* Filter and Search */}
            <div className="p-4 rounded-2xl bg-white dark:bg-navy-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
              <form onSubmit={handleSearch} className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search by ticket ID, location, or issue details..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs bg-slate-50 dark:bg-navy-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700"
                >
                  Search
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-800/80 text-xs">
                <span className="font-semibold text-slate-500 flex items-center gap-1">
                  <Filter className="w-3.5 h-3.5" /> Filters:
                </span>

                <select
                  value={urgencyFilter}
                  onChange={(e) => setUrgencyFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-950 text-slate-700 dark:text-slate-200 font-medium"
                >
                  <option value="all">All Urgencies</option>
                  <option value="Critical">Critical Only (Top Priority)</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-950 text-slate-700 dark:text-slate-200 font-medium"
                >
                  <option value="all">All Statuses</option>
                  <option value="assigned">Assigned / New</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            </div>

            {/* Complaints List */}
            {loading ? (
              <div className="py-16 flex justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
              </div>
            ) : complaints.length === 0 ? (
              <EmptyState
                icon={CheckCircle2}
                title="All caught up!"
                description="There are currently no pending complaints in your department queue."
              />
            ) : (
              <div className="space-y-4">
                {complaints.map((c) => (
                  <ComplaintCard key={c._id || c.ticketId} complaint={c} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};
