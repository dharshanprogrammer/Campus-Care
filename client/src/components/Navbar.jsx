import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { warmGateway } from '../services/api';
import { ThemeToggle } from './ThemeToggle';
import { EnterpriseLogo } from './EnterpriseLogo';
import {
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  PlusCircle,
  Activity,
  Terminal,
} from 'lucide-react';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [gatewayStatus, setGatewayStatus] = useState('checking');

  useEffect(() => {
    let active = true;
    warmGateway().then((res) => {
      if (active) {
        setGatewayStatus(res.online ? 'online' : 'offline');
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin';
    if (user.role === 'staff') return '/staff';
    return '/student';
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 dark:bg-obsidian-950/95 backdrop-blur-md border-b border-slate-200 dark:border-white/10 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Enterprise Logo */}
          <Link to="/" className="flex items-center group">
            <EnterpriseLogo size="md" />
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            <a href="/#capabilities" className="hover:text-cobalt-600 dark:hover:text-cyan-400 transition-colors">
              Capabilities
            </a>
            <a href="/#architecture" className="hover:text-cobalt-600 dark:hover:text-cyan-400 transition-colors">
              Architecture
            </a>
            <a href="/#routing-matrix" className="hover:text-cobalt-600 dark:hover:text-cyan-400 transition-colors">
              Routing Matrix
            </a>
            <a href="/#ml-benchmark" className="hover:text-cobalt-600 dark:hover:text-cyan-400 transition-colors">
              Model Benchmark
            </a>
            <a href="/#telemetry" className="hover:text-cobalt-600 dark:hover:text-cyan-400 transition-colors">
              FAQ
            </a>
          </nav>

          {/* Right Action Controls */}
          <div className="hidden md:flex items-center gap-3">
            {/* Live Telemetry Ping */}
            <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded border border-slate-200 dark:border-white/10 bg-slate-100/60 dark:bg-obsidian-900/60 text-[11px] font-mono text-slate-600 dark:text-slate-300">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  gatewayStatus === 'online'
                    ? 'bg-emerald-500 animate-pulse'
                    : gatewayStatus === 'checking'
                    ? 'bg-amber-500 animate-pulse'
                    : 'bg-rose-500'
                }`}
              />
              <span>
                {gatewayStatus === 'online'
                  ? 'GATEWAY ONLINE'
                  : gatewayStatus === 'checking'
                  ? 'WAKING GATEWAY'
                  : 'GATEWAY OFFLINE'}
              </span>
            </div>

            <ThemeToggle />

            {user ? (
              <div className="flex items-center gap-2.5">
                <Link
                  to={getDashboardPath()}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-obsidian-950 dark:hover:bg-slate-200 transition-all border border-transparent shadow-sm"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  Console
                </Link>

                {user.role === 'student' && (
                  <Link
                    to="/student/submit"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-cobalt-600 hover:bg-cobalt-500 text-white shadow-sm transition-all"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    New Ticket
                  </Link>
                )}

                <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-white/10 text-xs">
                  <div className="text-right">
                    <p className="font-bold text-slate-900 dark:text-white leading-tight truncate max-w-[120px]">{user.name}</p>
                    <span className="font-mono text-[10px] text-slate-400 uppercase tracking-wider">{user.role}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    title="Sign Out"
                    className="p-1.5 rounded text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 transition-all"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-white bg-cobalt-600 hover:bg-cobalt-500 shadow-sm transition-all"
                >
                  Student Access
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger toggle */}
          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-obsidian-900 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-white/10 bg-white dark:bg-obsidian-950 px-4 pt-3 pb-6 space-y-3">
          <a
            href="/#capabilities"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200"
          >
            Capabilities
          </a>
          <a
            href="/#architecture"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200"
          >
            Architecture
          </a>
          <a
            href="/#routing-matrix"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200"
          >
            Routing Matrix
          </a>
          <a
            href="/#ml-benchmark"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200"
          >
            Model Benchmark
          </a>

          <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  to={getDashboardPath()}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2 rounded-lg font-bold text-xs bg-slate-900 text-white dark:bg-white dark:text-obsidian-950"
                >
                  Open {user.role.toUpperCase()} Console
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full text-center py-2 rounded-lg font-bold text-xs text-rose-600 bg-rose-50 dark:bg-rose-950/40"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2 rounded-lg font-bold text-xs border border-slate-300 dark:border-white/15 text-slate-800 dark:text-slate-100"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2 rounded-lg font-bold text-xs bg-cobalt-600 text-white"
                >
                  Student Registration
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
