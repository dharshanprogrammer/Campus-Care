import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '../hooks/useAuth';
import { warmGateway } from '../services/api';
import { EnterpriseLogo } from '../components/EnterpriseLogo';
import {
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  Key,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Terminal,
  Zap,
  Info,
} from 'lucide-react';

const loginSchema = z.object({
  identifier: z.string().trim().min(3, 'Please enter an institutional email or roll number'),
  password: z.string().min(1, 'Password field is mandatory'),
  rememberMe: z.boolean().optional(),
});

const ROLE_REDIRECT = {
  student: '/student',
  staff: '/staff',
  admin: '/admin',
};

const DEMO_ACCOUNTS = [
  {
    roleGroup: 'admin',
    role: 'SYSTEM ADMIN',
    email: 'admin@campuscare.edu',
    pass: 'Admin@123',
    desc: 'Central Dispatch Command, Review Queue, ML Telemetry',
  },
  {
    roleGroup: 'staff',
    role: 'WARDEN DESK',
    email: 'warden@campuscare.edu',
    pass: 'Staff@123',
    desc: 'Hostel residences queue & emergency maintenance',
  },
  {
    roleGroup: 'staff',
    role: 'IT SERVICES',
    email: 'itadmin@campuscare.edu',
    pass: 'Staff@123',
    desc: 'WLAN, campus servers & lab workstations',
  },
  {
    roleGroup: 'staff',
    role: 'SAFETY & DISCIPLINE',
    email: 'safety@campuscare.edu',
    pass: 'Staff@123',
    desc: 'Anti-ragging & Critical [L4] priority queue',
  },
  {
    roleGroup: 'student',
    role: 'STUDENT PORTAL',
    email: 'dharshan@student.edu',
    pass: 'Student@123',
    desc: 'Student ticket submission & status tracking',
  },
];

const SHOW_DEMO_CREDENTIALS = import.meta.env.VITE_ENABLE_DEMO_LOGIN !== 'false';

export const Login = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [showPassword, setShowPassword] = useState(false);
  const [selectedRoleHint, setSelectedRoleHint] = useState('student');
  const [errorMessage, setErrorMessage] = useState('');
  const [showResetInfo, setShowResetInfo] = useState(false);
  const [isDemoOpen, setIsDemoOpen] = useState(SHOW_DEMO_CREDENTIALS);
  const [quickLoadingEmail, setQuickLoadingEmail] = useState(null);
  const [gatewayState, setGatewayState] = useState('checking'); // checking | online | offline

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      identifier: '',
      password: '',
      rememberMe: true,
    },
  });

  // Pre-warm sleeping cloud backend immediately when user opens Login page
  useEffect(() => {
    let mounted = true;
    warmGateway().then((res) => {
      if (mounted) {
        setGatewayState(res.online ? 'online' : 'offline');
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const filteredDemoAccounts = useMemo(() => {
    const matching = DEMO_ACCOUNTS.filter((acc) => acc.roleGroup === selectedRoleHint);
    const others = DEMO_ACCOUNTS.filter((acc) => acc.roleGroup !== selectedRoleHint);
    return [...matching, ...others];
  }, [selectedRoleHint]);

  // Redirect already authenticated users immediately
  if (user) {
    const targetPath = location.state?.from?.pathname || ROLE_REDIRECT[user.role] || '/';
    return <Navigate to={targetPath} replace />;
  }

  const completeLoginNavigation = (loggedInUser) => {
    const targetPath = location.state?.from?.pathname || ROLE_REDIRECT[loggedInUser.role] || '/';
    navigate(targetPath, { replace: true });
  };

  const handleFillDemo = (acc) => {
    setValue('identifier', acc.email, { shouldValidate: true });
    setValue('password', acc.pass, { shouldValidate: true });
    setSelectedRoleHint(acc.roleGroup);
    setErrorMessage('');
  };

  const handleQuickDemoLogin = async (acc) => {
    try {
      setErrorMessage('');
      setQuickLoadingEmail(acc.email);
      setValue('identifier', acc.email);
      setValue('password', acc.pass);
      setSelectedRoleHint(acc.roleGroup);
      const rememberMe = Boolean(getValues('rememberMe'));
      const loggedInUser = await login(acc.email, acc.pass, rememberMe);
      completeLoginNavigation(loggedInUser);
    } catch (err) {
      setErrorMessage(err.message || 'Authentication rejected. Verify credentials.');
    } finally {
      setQuickLoadingEmail(null);
    }
  };

  const onSubmit = async (data) => {
    try {
      setErrorMessage('');
      const loggedInUser = await login(data.identifier, data.password, Boolean(data.rememberMe));
      completeLoginNavigation(loggedInUser);
    } catch (err) {
      setErrorMessage(err.message || 'Authentication rejected. Verify credentials.');
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-obsidian-950 text-slate-900 dark:text-slate-100">
      {/* Left Panel: Architectural Console Identity */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-white dark:bg-obsidian-900 border-r border-slate-200 dark:border-white/10 p-12 flex-col justify-between">
        <div className="relative z-10">
          <Link to="/" className="inline-block">
            <EnterpriseLogo size="lg" />
          </Link>
        </div>

        <div className="relative z-10 space-y-4 my-auto max-w-lg">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-obsidian-950 text-xs font-mono text-slate-600 dark:text-slate-400">
            <Terminal className="w-3.5 h-3.5 text-cobalt-600 dark:text-cyan-400" />
            <span>ROLE-BASED ACCESS CONTROL // SECURE SESSION</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight font-sans">
            Institutional Grievance Ingestion & Routing Console
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-sans">
            Authenticate using your institutional credentials. The gateway automatically verifies cryptographic access tokens and dispatches your session to your assigned operational perimeter.
          </p>
        </div>

        <div className="relative z-10 text-[11px] font-mono text-slate-400 flex items-center justify-between border-t border-slate-200 dark:border-white/10 pt-6">
          <span>ML LABORATORY CAPSTONE // 2026</span>
          <span>DHARSHAN S</span>
        </div>
      </div>

      {/* Right Panel: Authentication Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 overflow-y-auto">
        <div className="w-full max-w-md space-y-6">
          {/* Header + Live Gateway Warm-Up Telemetry */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <Link to="/" className="lg:hidden inline-block mb-6">
                <EnterpriseLogo size="md" />
              </Link>
              <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Console Sign In
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono">
                Provide registered email or institutional roll identifier
              </p>
            </div>

            <div
              className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-[10px] font-mono font-bold uppercase ${
                gatewayState === 'online'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : gatewayState === 'checking'
                  ? 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400'
                  : 'border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400'
              }`}
              title="Backend API readiness"
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  gatewayState === 'online'
                    ? 'bg-emerald-500'
                    : gatewayState === 'checking'
                    ? 'bg-amber-500 animate-pulse'
                    : 'bg-rose-500'
                }`}
              />
              <span>
                {gatewayState === 'online'
                  ? 'READY'
                  : gatewayState === 'checking'
                  ? 'WAKING...'
                  : 'OFFLINE'}
              </span>
            </div>
          </div>

          {/* Role Filter Tabs */}
          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-200/80 dark:bg-obsidian-900 border border-slate-300 dark:border-white/10 text-xs font-mono font-bold text-slate-600 dark:text-slate-400">
            {['student', 'staff', 'admin'].map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setSelectedRoleHint(role)}
                className={`py-1.5 rounded uppercase tracking-wider transition-all ${
                  selectedRoleHint === role
                    ? 'bg-white dark:bg-obsidian-800 text-cobalt-600 dark:text-cyan-400 shadow-sm border border-slate-200 dark:border-white/10'
                    : 'hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {role}
              </button>
            ))}
          </div>

          {/* Error Message Toast */}
          {errorMessage && (
            <div className="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs flex items-start gap-2 font-mono">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="leading-relaxed">{errorMessage}</div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                Institutional Identifier
              </label>
              <input
                type="text"
                autoComplete="username"
                placeholder={
                  selectedRoleHint === 'student'
                    ? 'e.g. 22CS042 or dharshan@student.edu'
                    : selectedRoleHint === 'admin'
                    ? 'e.g. admin@campuscare.edu'
                    : 'e.g. warden@campuscare.edu'
                }
                {...register('identifier')}
                className={`w-full px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm bg-white dark:bg-obsidian-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-cobalt-500 transition-all font-sans ${
                  errors.identifier
                    ? 'border-rose-400 focus:ring-rose-400'
                    : 'border-slate-300 dark:border-white/15'
                }`}
              />
              {errors.identifier && (
                <p className="mt-1 text-xs text-rose-500 font-mono">{errors.identifier.message}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowResetInfo((prev) => !prev)}
                  className="text-[11px] font-mono font-semibold text-cobalt-600 dark:text-cyan-400 hover:underline"
                >
                  Forgot?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  {...register('password')}
                  className={`w-full px-3.5 py-2.5 pr-10 rounded-lg border text-xs sm:text-sm bg-white dark:bg-obsidian-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-cobalt-500 transition-all ${
                    errors.password
                      ? 'border-rose-400 focus:ring-rose-400'
                      : 'border-slate-300 dark:border-white/15'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-rose-500 font-mono">{errors.password.message}</p>
              )}

              {showResetInfo && (
                <div className="mt-2 p-2.5 rounded-lg bg-cobalt-500/10 border border-cobalt-500/20 text-[11px] text-slate-600 dark:text-slate-300 flex items-start gap-2 font-sans">
                  <Info className="w-4 h-4 text-cobalt-600 dark:text-cyan-400 shrink-0 mt-0.5" />
                  <span>
                    Institutional accounts are managed by Campus IT & Administration. Contact{' '}
                    <span className="font-mono font-bold">admin@campuscare.edu</span> for password resets or account unlocks.
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center text-xs">
              <input
                id="rememberMe"
                type="checkbox"
                {...register('rememberMe')}
                className="w-3.5 h-3.5 text-cobalt-600 rounded border-slate-300"
              />
              <label htmlFor="rememberMe" className="ml-2 text-slate-600 dark:text-slate-400 font-mono text-[11px]">
                Maintain persistent session (30 days)
              </label>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || Boolean(quickLoadingEmail)}
              className="w-full py-2.5 px-4 rounded-lg font-mono text-xs font-bold uppercase tracking-wider text-white bg-cobalt-600 hover:bg-cobalt-500 disabled:opacity-50 shadow-sm flex items-center justify-center gap-2 transition-all"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>AUTHENTICATING...</span>
                </>
              ) : (
                <>
                  <span>AUTHENTICATE SESSION</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Pre-seeded Demo Credentials Box */}
          {SHOW_DEMO_CREDENTIALS && (
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-obsidian-900 overflow-hidden text-xs">
              <button
                type="button"
                onClick={() => setIsDemoOpen(!isDemoOpen)}
                className="w-full p-3 flex items-center justify-between font-mono font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-obsidian-800 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Key className="w-4 h-4 text-cobalt-600 dark:text-cyan-400" />
                  <span>DEMO ACCESS ({selectedRoleHint.toUpperCase()} FIRST)</span>
                </div>
                {isDemoOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {isDemoOpen && (
                <div className="p-3 pt-1 space-y-1.5 border-t border-slate-200 dark:border-white/5 font-mono">
                  {filteredDemoAccounts.map((acc) => {
                    const isHighlighted = acc.roleGroup === selectedRoleHint;
                    const isRowLoading = quickLoadingEmail === acc.email;
                    return (
                      <div
                        key={acc.email}
                        className={`p-2 rounded bg-slate-50 dark:bg-obsidian-950 border transition-all flex items-center justify-between gap-2 ${
                          isHighlighted
                            ? 'border-cobalt-500/40 dark:border-cyan-500/30'
                            : 'border-slate-200 dark:border-white/5 opacity-85 hover:opacity-100'
                        }`}
                      >
                        <div
                          onClick={() => handleFillDemo(acc)}
                          className="min-w-0 flex-1 cursor-pointer"
                          title="Click to auto-fill credentials"
                        >
                          <div className="flex items-center gap-1.5 text-[11px] truncate">
                            <span className="font-bold text-slate-900 dark:text-white">{acc.role}:</span>
                            <span className="text-cobalt-600 dark:text-cyan-400 truncate">{acc.email}</span>
                          </div>
                          <p className="text-[10px] text-slate-500 font-sans mt-0.5 truncate">{acc.desc}</p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleFillDemo(acc)}
                            className="text-[10px] font-bold text-slate-600 dark:text-slate-300 px-2 py-1 rounded bg-slate-200/70 dark:bg-obsidian-800 hover:bg-slate-300/80 dark:hover:bg-obsidian-700 transition-colors"
                          >
                            FILL
                          </button>
                          <button
                            type="button"
                            disabled={isSubmitting || Boolean(quickLoadingEmail)}
                            onClick={() => handleQuickDemoLogin(acc)}
                            className="inline-flex items-center gap-1 text-[10px] font-bold text-white px-2 py-1 rounded bg-cobalt-600 hover:bg-cobalt-500 disabled:opacity-50 transition-colors"
                          >
                            {isRowLoading ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <Zap className="w-3 h-3" />
                            )}
                            <span>SIGN IN</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Registration link */}
          <p className="text-center text-xs text-slate-500 dark:text-slate-400 font-mono">
            Unregistered student?{' '}
            <Link to="/register" className="font-bold text-cobalt-600 dark:text-cyan-400 hover:underline">
              Initialize registration
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
