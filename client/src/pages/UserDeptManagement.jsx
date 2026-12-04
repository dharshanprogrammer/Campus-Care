import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Sidebar } from '../components/Sidebar';
import { api } from '../services/api';
import { Users, Building2, Plus, Loader2, CheckCircle2, Shield, Mail, Phone } from 'lucide-react';

export const UserDeptManagement = () => {
  const [tab, setTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Department Modal / Form
  const [deptName, setDeptName] = useState('');
  const [deptCode, setDeptCode] = useState('');
  const [deptEmail, setDeptEmail] = useState('');
  const [isAddingDept, setIsAddingDept] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [uRes, dRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/departments'),
      ]);
      if (uRes.success) setUsers(uRes.data || []);
      if (dRes.success) setDepartments(dRes.data || []);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleToggleUserStatus = async (user) => {
    try {
      const res = await api.patch(`/admin/users/${user._id}`, {
        isActive: !user.isActive,
      });
      if (res.success) {
        setUsers(users.map((u) => (u._id === user._id ? { ...u, isActive: !u.isActive } : u)));
      }
    } catch (err) {
      alert(err.message || 'Failed to update user status');
    }
  };

  const handleAddDept = async (e) => {
    e.preventDefault();
    if (!deptName || !deptCode) return;
    try {
      const res = await api.post('/admin/departments', {
        name: deptName,
        code: deptCode,
        headEmail: deptEmail,
      });
      if (res.success) {
        setDeptName('');
        setDeptCode('');
        setDeptEmail('');
        setIsAddingDept(false);
        fetchData();
      }
    } catch (err) {
      alert(err.message || 'Failed to add department');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-slate-100">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          <Sidebar />

          <div className="flex-1 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  Campus Organization Management
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Configure department routing endpoints, staff assignments, and user privileges
                </p>
              </div>

              {/* Segmented Tabs */}
              <div className="flex p-1 rounded-xl bg-slate-200/80 dark:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300">
                <button
                  onClick={() => setTab('users')}
                  className={`px-4 py-2 rounded-lg transition-all ${
                    tab === 'users'
                      ? 'bg-white dark:bg-navy-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                      : 'hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Users ({users.length})
                </button>
                <button
                  onClick={() => setTab('departments')}
                  className={`px-4 py-2 rounded-lg transition-all ${
                    tab === 'departments'
                      ? 'bg-white dark:bg-navy-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                      : 'hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Departments ({departments.length})
                </button>
              </div>
            </div>

            {loading ? (
              <div className="py-20 flex justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
              </div>
            ) : tab === 'users' ? (
              /* Users Table */
              <div className="rounded-3xl bg-white dark:bg-navy-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                      <th className="pb-3">Name</th>
                      <th className="pb-3">Email</th>
                      <th className="pb-3">Role</th>
                      <th className="pb-3">Department / Roll</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                    {users.map((u) => (
                      <tr key={u._id}>
                        <td className="py-3.5 font-bold text-slate-900 dark:text-white">{u.name}</td>
                        <td className="py-3.5 font-mono text-slate-500">{u.email}</td>
                        <td className="py-3.5">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              u.role === 'admin'
                                ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                                : u.role === 'staff'
                                ? 'bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300'
                                : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3.5 text-slate-600 dark:text-slate-400">
                          {u.department || u.rollNumber || '—'}
                        </td>
                        <td className="py-3.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              u.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                            }`}
                          >
                            {u.isActive ? 'Active' : 'Locked / Inactive'}
                          </span>
                        </td>
                        <td className="py-3.5 text-right">
                          <button
                            onClick={() => handleToggleUserStatus(u)}
                            className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                          >
                            {u.isActive ? 'Deactivate' : 'Reactivate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              /* Departments List */
              <div className="space-y-4">
                <div className="flex justify-end">
                  <button
                    onClick={() => setIsAddingDept(!isAddingDept)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Department</span>
                  </button>
                </div>

                {isAddingDept && (
                  <form
                    onSubmit={handleAddDept}
                    className="p-5 rounded-2xl bg-white dark:bg-navy-900 border border-indigo-200 dark:border-indigo-800 shadow-sm grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
                  >
                    <div>
                      <label className="block text-xs font-bold mb-1">Department Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Sports & Fitness Cell"
                        value={deptName}
                        onChange={(e) => setDeptName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">Code</label>
                      <input
                        type="text"
                        placeholder="e.g. SPORTS"
                        value={deptCode}
                        onChange={(e) => setDeptCode(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">Head Email</label>
                      <input
                        type="email"
                        placeholder="e.g. sportshead@campuscare.edu"
                        value={deptEmail}
                        onChange={(e) => setDeptEmail(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950"
                      />
                    </div>
                    <button
                      type="submit"
                      className="py-2 px-4 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700"
                    >
                      Save Department
                    </button>
                  </form>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {departments.map((dept) => (
                    <div
                      key={dept._id}
                      className="p-5 rounded-2xl bg-white dark:bg-navy-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-slate-900 dark:text-white">{dept.name}</span>
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-600">
                          {dept.code}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">{dept.description || 'Campus administrative division.'}</p>
                      {dept.headEmail && (
                        <div className="pt-2 text-xs text-slate-400 flex items-center gap-1.5 font-mono">
                          <Mail className="w-3.5 h-3.5 text-slate-400" />
                          <span>{dept.headEmail}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};
