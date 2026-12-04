import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Loader2 } from 'lucide-react';

// Eagerly load entry & authentication pages for instant first-paint
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { NotFound } from './pages/NotFound';

// Lazy load heavy role consoles & analytics views
const StudentDashboard = lazy(() => import('./pages/StudentDashboard').then((m) => ({ default: m.StudentDashboard })));
const SubmitComplaint = lazy(() => import('./pages/SubmitComplaint').then((m) => ({ default: m.SubmitComplaint })));
const MyComplaints = lazy(() => import('./pages/MyComplaints').then((m) => ({ default: m.MyComplaints })));
const ComplaintDetail = lazy(() => import('./pages/ComplaintDetail').then((m) => ({ default: m.ComplaintDetail })));
const StaffDashboard = lazy(() => import('./pages/StaffDashboard').then((m) => ({ default: m.StaffDashboard })));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard').then((m) => ({ default: m.AdminDashboard })));
const ManualReview = lazy(() => import('./pages/ManualReview').then((m) => ({ default: m.ManualReview })));
const ModelComparison = lazy(() => import('./pages/ModelComparison').then((m) => ({ default: m.ModelComparison })));
const UserDeptManagement = lazy(() => import('./pages/UserDeptManagement').then((m) => ({ default: m.UserDeptManagement })));

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-obsidian-950">
    <div className="flex flex-col items-center gap-3">
      <Loader2 className="w-8 h-8 animate-spin text-cobalt-600 dark:text-cyan-400" />
      <p className="text-xs font-mono text-slate-500 dark:text-slate-400">Loading workspace...</p>
    </div>
  </div>
);

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public Pages */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Student Portal */}
        <Route
          path="/student"
          element={
            <ProtectedRoute allowedRoles={['student', 'admin']}>
              <StudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/submit"
          element={
            <ProtectedRoute allowedRoles={['student', 'admin']}>
              <SubmitComplaint />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/complaints"
          element={
            <ProtectedRoute allowedRoles={['student', 'admin']}>
              <MyComplaints />
            </ProtectedRoute>
          }
        />

        {/* Complaint Detail (Common to authorized students, staff & admin) */}
        <Route
          path="/complaints/:id"
          element={
            <ProtectedRoute allowedRoles={['student', 'staff', 'admin']}>
              <ComplaintDetail />
            </ProtectedRoute>
          }
        />

        {/* Staff Portal */}
        <Route
          path="/staff"
          element={
            <ProtectedRoute allowedRoles={['staff', 'admin']}>
              <StaffDashboard />
            </ProtectedRoute>
          }
        />

        {/* Admin Portal */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/review-queue"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <ManualReview />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/complaints"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <MyComplaints />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/models"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <ModelComparison />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/management"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <UserDeptManagement />
            </ProtectedRoute>
          }
        />

        {/* 404 Catch-All */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
