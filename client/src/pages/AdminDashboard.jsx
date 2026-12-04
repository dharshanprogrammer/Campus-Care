import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Sidebar } from '../components/Sidebar';
import { StatCard } from '../components/StatCard';
import { api } from '../services/api';
import {
  FolderOpen,
  ClipboardCheck,
  Clock,
  CheckCircle2,
  ShieldAlert,
  Loader2,
  TrendingUp,
  Cpu,
  BarChart3,
  PieChart as PieIcon,
  Building2,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts';

const URGENCY_COLORS = {
  Critical: '#e11d48',
  High: '#f59e0b',
  Medium: '#3b82f6',
  Low: '#10b981',
};

export const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const res = await api.get('/admin/analytics');
        if (res.success && res.data) {
          setAnalytics(res.data);
        }
      } catch (err) {
        console.error('Error fetching admin analytics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-navy-950">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        </div>
        <Footer />
      </div>
    );
  }

  const kpis = analytics?.kpis || {};
  const urgencyData = analytics?.urgencyDistribution || [];
  const categoryData = analytics?.categoryDistribution || [];
  const departmentData = analytics?.departmentLoad || [];
  const timelineData = analytics?.timeline || [];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-slate-100">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          <Sidebar />

          <div className="flex-1 space-y-8">
            {/* Admin Header */}
            <div className="rounded-3xl bg-white dark:bg-navy-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Campus Administration Command Console
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
                  System Analytics & Dispatch Insights
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Monitoring complaint volumes, departmental resolution speeds, and ML confidence levels.
                </p>
              </div>

              {kpis.needsReview > 0 && (
                <Link
                  to="/admin/review-queue"
                  className="px-4 py-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-xs font-bold flex items-center gap-2 hover:bg-amber-100 transition-colors animate-pulse"
                >
                  <ClipboardCheck className="w-4 h-4 text-amber-600" />
                  <span>{kpis.needsReview} Manual Review(s) Pending</span>
                </Link>
              )}
            </div>

            {/* KPI Cards Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Total Tickets"
                value={kpis.total || 0}
                subtitle="All campus categories"
                icon={FolderOpen}
                color="indigo"
              />
              <StatCard
                title="Manual Review Queue"
                value={kpis.needsReview || 0}
                subtitle="Low confidence triage"
                icon={ClipboardCheck}
                color="amber"
                badge={kpis.needsReview > 0 ? 'Action Needed' : undefined}
              />
              <StatCard
                title="Critical Incidents"
                value={kpis.critical || 0}
                subtitle="Priority safety alerts"
                icon={ShieldAlert}
                color="rose"
              />
              <StatCard
                title="Avg Resolution Time"
                value={`${kpis.avgResolutionHours || 4.8} hrs`}
                subtitle={`Resolution rate: ${kpis.resolutionRate || 0}%`}
                icon={Clock}
                color="emerald"
              />
            </div>

            {/* Visual Charts: Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Category Breakdown Bar Chart */}
              <div className="lg:col-span-8 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Complaints by Campus Category
                    </h3>
                    <p className="text-xs text-slate-500">Distribution across 8 operational sectors</p>
                  </div>
                  <BarChart3 className="w-4 h-4 text-indigo-500" />
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                      <XAxis
                        dataKey="name"
                        angle={-25}
                        textAnchor="end"
                        tick={{ fontSize: 10, fill: '#64748b' }}
                      />
                      <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          border: 'none',
                          borderRadius: '8px',
                          color: '#fff',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Urgency Distribution Donut Chart */}
              <div className="lg:col-span-4 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">Urgency Breakdown</h3>
                    <p className="text-xs text-slate-500">Severity tier mix</p>
                  </div>
                  <PieIcon className="w-4 h-4 text-rose-500" />
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={urgencyData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={75}
                        paddingAngle={4}
                      >
                        {urgencyData.map((entry, idx) => (
                          <Cell key={idx} fill={URGENCY_COLORS[entry.name] || '#6366f1'} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          border: 'none',
                          borderRadius: '8px',
                          color: '#fff',
                          fontSize: '12px',
                        }}
                      />
                      <Legend
                        verticalAlign="bottom"
                        wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Visual Charts: Row 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Complaints Timeline Line Chart */}
              <div className="lg:col-span-6 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">Submissions Over Time</h3>
                    <p className="text-xs text-slate-500">Daily intake trend</p>
                  </div>
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                      <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} />
                      <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          border: 'none',
                          borderRadius: '8px',
                          color: '#fff',
                          fontSize: '12px',
                        }}
                      />
                      <Line type="monotone" dataKey="complaints" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Department Load Distribution */}
              <div className="lg:col-span-6 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">Department Workload</h3>
                    <p className="text-xs text-slate-500">Active tickets assigned per department</p>
                  </div>
                  <Building2 className="w-4 h-4 text-teal-500" />
                </div>
                <div className="space-y-3 pt-2 overflow-y-auto max-h-60 pr-2">
                  {departmentData.map((dept, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-800 dark:text-slate-200 truncate max-w-[240px]">{dept.name}</span>
                        <span className="text-indigo-600 dark:text-indigo-400 font-bold">{dept.count} tickets</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-teal-500 rounded-full"
                          style={{
                            width: `${Math.min(100, (dept.count / Math.max(1, kpis.total)) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Admin Action Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <Link
                to="/admin/review-queue"
                className="p-5 rounded-2xl bg-white dark:bg-navy-900 border border-slate-200/80 dark:border-slate-800 hover:border-amber-400 transition-all flex items-center justify-between group shadow-sm"
              >
                <div>
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400 block mb-0.5">
                    Manual Review Queue
                  </span>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Resolve low confidence classifications</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                to="/admin/models"
                className="p-5 rounded-2xl bg-white dark:bg-navy-900 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-400 transition-all flex items-center justify-between group shadow-sm"
              >
                <div>
                  <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 block mb-0.5">
                    Model Benchmark
                  </span>
                  <p className="text-xs text-slate-500 dark:text-slate-400">SVM vs BiLSTM vs DistilBERT stats</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                to="/admin/management"
                className="p-5 rounded-2xl bg-white dark:bg-navy-900 border border-slate-200/80 dark:border-slate-800 hover:border-teal-400 transition-all flex items-center justify-between group shadow-sm"
              >
                <div>
                  <span className="text-xs font-bold text-teal-600 dark:text-teal-400 block mb-0.5">
                    Users & Departments
                  </span>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Configure roles and contacts</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};
