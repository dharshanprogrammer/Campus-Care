import React, { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '../hooks/useAuth';
import { EnterpriseLogo } from '../components/EnterpriseLogo';
import { Eye, EyeOff, Loader2, AlertCircle, ArrowRight } from 'lucide-react';

const registerSchema = z
  .object({
    name: z.string().min(2, 'Full name must be at least 2 characters'),
    rollNumber: z.string().min(3, 'Roll number must be at least 3 characters').toUpperCase(),
    email: z.string().email('Please enter a valid student email'),
    year: z.string().min(2, 'Please specify your department & year'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

export const Register = () => {
  const { user, register: registerUser } = useAuth();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
  });

  const passwordVal = watch('password', '');

  const getPasswordStrength = (pass) => {
    let score = 0;
    if (pass.length >= 6) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    return score;
  };

  const strength = getPasswordStrength(passwordVal);
  const strengthLabels = ['INSUFFICIENT', 'WEAK', 'MODERATE', 'STRONG', 'OPTIMAL'];
  const strengthColors = ['bg-slate-300', 'bg-rose-500', 'bg-amber-500', 'bg-blue-500', 'bg-emerald-500'];

  if (user) {
    const redirectMap = { student: '/student', staff: '/staff', admin: '/admin' };
    return <Navigate to={redirectMap[user.role] || '/'} replace />;
  }

  const onSubmit = async (data) => {
    try {
      setErrorMessage('');
      await registerUser({
        name: data.name,
        rollNumber: data.rollNumber,
        email: data.email,
        year: data.year,
        password: data.password,
      });
      navigate('/student', { replace: true });
    } catch (err) {
      setErrorMessage(err.message || 'Registration rejected. Please verify details.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-obsidian-950 p-6 sm:p-12 text-slate-900 dark:text-slate-100">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center">
          <Link to="/" className="inline-block mb-3">
            <EnterpriseLogo size="md" />
          </Link>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Student Identity Provisioning
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono">
            Register for automated grievance triage and dispatch
          </p>
        </div>

        {errorMessage && (
          <div className="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs flex items-start gap-2 font-mono">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="leading-relaxed">{errorMessage}</div>
          </div>
        )}

        <div className="rounded-xl bg-white dark:bg-obsidian-900 border border-slate-200 dark:border-white/10 p-6 sm:p-8 shadow-sm">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold uppercase text-slate-600 dark:text-slate-400 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  autoComplete="name"
                  placeholder="e.g. Dharshan S"
                  {...register('name')}
                  className={`w-full px-3 py-2 rounded-lg border text-xs sm:text-sm bg-white dark:bg-obsidian-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-cobalt-500 ${
                    errors.name ? 'border-rose-400' : 'border-slate-300 dark:border-white/15'
                  }`}
                />
                {errors.name && <p className="mt-1 text-xs text-rose-500 font-mono">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-mono font-bold uppercase text-slate-600 dark:text-slate-400 mb-1">
                  Roll Identifier
                </label>
                <input
                  type="text"
                  placeholder="e.g. 22CS042"
                  {...register('rollNumber')}
                  className={`w-full px-3 py-2 rounded-lg border text-xs sm:text-sm bg-white dark:bg-obsidian-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-cobalt-500 ${
                    errors.rollNumber ? 'border-rose-400' : 'border-slate-300 dark:border-white/15'
                  }`}
                />
                {errors.rollNumber && <p className="mt-1 text-xs text-rose-500 font-mono">{errors.rollNumber.message}</p>}
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono font-bold uppercase text-slate-600 dark:text-slate-400 mb-1">
                Institutional Email
              </label>
              <input
                type="email"
                autoComplete="email"
                placeholder="e.g. dharshan@student.edu"
                {...register('email')}
                className={`w-full px-3 py-2 rounded-lg border text-xs sm:text-sm bg-white dark:bg-obsidian-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-cobalt-500 ${
                  errors.email ? 'border-rose-400' : 'border-slate-300 dark:border-white/15'
                }`}
              />
              {errors.email && <p className="mt-1 text-xs text-rose-500 font-mono">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-mono font-bold uppercase text-slate-600 dark:text-slate-400 mb-1">
                Department & Academic Year
              </label>
              <input
                type="text"
                placeholder="e.g. 4th Year B.Tech CSE"
                {...register('year')}
                className={`w-full px-3 py-2 rounded-lg border text-xs sm:text-sm bg-white dark:bg-obsidian-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-cobalt-500 ${
                  errors.year ? 'border-rose-400' : 'border-slate-300 dark:border-white/15'
                }`}
              />
              {errors.year && <p className="mt-1 text-xs text-rose-500 font-mono">{errors.year.message}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold uppercase text-slate-600 dark:text-slate-400 mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="••••••••"
                    {...register('password')}
                    className={`w-full px-3 py-2 pr-9 rounded-lg border text-xs sm:text-sm bg-white dark:bg-obsidian-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-cobalt-500 ${
                      errors.password ? 'border-rose-400' : 'border-slate-300 dark:border-white/15'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && <p className="mt-1 text-xs text-rose-500 font-mono">{errors.password.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-mono font-bold uppercase text-slate-600 dark:text-slate-400 mb-1">
                  Confirm Password
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  {...register('confirmPassword')}
                  className={`w-full px-3 py-2 rounded-lg border text-xs sm:text-sm bg-white dark:bg-obsidian-950 dark:text-white focus:outline-none focus:ring-1 focus:ring-cobalt-500 ${
                    errors.confirmPassword ? 'border-rose-400' : 'border-slate-300 dark:border-white/15'
                  }`}
                />
                {errors.confirmPassword && (
                  <p className="mt-1 text-xs text-rose-500 font-mono">{errors.confirmPassword.message}</p>
                )}
              </div>
            </div>

            {/* Password Strength Meter */}
            {passwordVal && (
              <div className="space-y-1 font-mono text-[10px]">
                <div className="flex justify-between text-slate-500">
                  <span>ENTROPY STRENGTH</span>
                  <span className="font-bold">{strengthLabels[strength]}</span>
                </div>
                <div className="grid grid-cols-4 gap-1 h-1">
                  {[1, 2, 3, 4].map((step) => (
                    <div
                      key={step}
                      className={`rounded h-full ${
                        strength >= step ? strengthColors[strength] : 'bg-slate-200 dark:bg-obsidian-800'
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 py-2.5 px-4 rounded-lg font-mono text-xs font-bold uppercase tracking-wider text-white bg-cobalt-600 hover:bg-cobalt-500 disabled:opacity-50 shadow-sm flex items-center justify-center gap-2 transition-all"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>PROVISIONING ACCOUNT...</span>
                </>
              ) : (
                <>
                  <span>COMPLETE ENROLLMENT</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-slate-500 dark:text-slate-400 font-mono">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-cobalt-600 dark:text-cyan-400 hover:underline">
            Sign In here
          </Link>
        </p>
      </div>
    </div>
  );
};
