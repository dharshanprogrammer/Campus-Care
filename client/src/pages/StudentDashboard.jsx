import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Sidebar } from '../components/Sidebar';
import { StatCard } from '../components/StatCard';
import { ComplaintCard } from '../components/ComplaintCard';
import { EmptyState } from '../components/EmptyState';
import { useAuth } from '../hooks/useAuth';
import { api } from '../services/api';
import {
  PlusCircle,
  Clock,
  CheckCircle2,
  AlertTriangle,
  FolderOpen,
  Loader2,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

export const StudentDashboard = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyComplaints = async () => {
      try {
        const res = await api.get('/complaints/mine?limit=5');
        if (res.success) {
          setComplaints(res.data);
        }
      } catch (err) {
        console.error('Error fetching student complaints:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMyComplaints();
  }, []);

  const openCount = complaints.filter((c) => ['submitted', 'assigned', 'needs_review'].includes(c.status)).length;
  const inProgressCount = complaints.filter((c) => c.status === 'in_progress').length;
  const resolvedCount = complaints.filter((c) => ['resolved', 'closed'].includes(c.status)).length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-slate-100">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          <Sidebar />

          <div className="flex-1 space-y-8">
            {/* Greeting & Quick Action Banner */}
            <div className="rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 text-white p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 border border-indigo-700/40">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
                  Student Grievance Portal
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
                  Welcome back, {user?.name?.split(' ')[0]}!
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 max-w-xl mt-1 leading-relaxed">
                  Experiencing an issue with hostels, exams, mess food, campus Wi-Fi, or safety? Submit a complaint and let our AI dispatch it instantly.
                </p>
              </div>

              <Link
                to="/student/submit"
                className="shrink-0 inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm bg-teal-500 hover:bg-teal-400 text-slate-950 shadow-lg shadow-teal-500/20 transition-all hover:scale-105"
              >
                <PlusCircle className="w-4 h-4" />
                <span>New Complaint</span>
              </Link>
            </div>

            {/* KPI Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <StatCard
                title="Active / Open"
                value={openCount}
                subtitle="Awaiting staff action"
                icon={Clock}
                color="indigo"
              />
              <StatCard
                title="In Progress"
                value={inProgressCount}
                subtitle="Department working on site"
                icon={AlertTriangle}
                color="amber"
              />
              <StatCard
                title="Resolved"
                value={resolvedCount}
                subtitle="Completed grievances"
                icon={CheckCircle2}
                color="emerald"
              />
            </div>

            {/* Recent Complaints Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">Recent Complaints</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Your latest submissions and real-time statuses
                  </p>
                </div>
                <Link
                  to="/student/complaints"
                  className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                >
                  View All Complaints
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {loading ? (
                <div className="py-12 flex justify-center">
                  <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
                </div>
              ) : complaints.length === 0 ? (
                <EmptyState
                  icon={FolderOpen}
                  title="No complaints filed yet"
                  description="When you encounter an issue on campus, click below to submit your first grievance."
                  action={
                    <Link
                      to="/student/submit"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      File a Complaint
                    </Link>
                  }
                />
              ) : (
                <div className="space-y-4">
                  {complaints.map((c) => (
                    <ComplaintCard key={c._id} complaint={c} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};
