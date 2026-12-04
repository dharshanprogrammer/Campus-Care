import React from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Sparkles, ArrowLeft } from 'lucide-react';

export const NotFound = () => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-slate-100">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-6 text-center">
        <div className="max-w-md space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-8 h-8" />
          </div>
          <h1 className="text-6xl font-black text-indigo-600 dark:text-indigo-400">404</h1>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Page Not Found</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            The page you're looking for doesn't exist or has been moved to another campus dispatch desk.
          </p>
          <div className="pt-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm text-white bg-indigo-600 hover:bg-indigo-700 shadow-md transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to CampusCare AI</span>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};
