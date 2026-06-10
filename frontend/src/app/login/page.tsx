'use client';

import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Link from 'next/link';
import { Activity, ShieldAlert, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const { login, error, clearError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      // Error is stored in AuthContext
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative px-6 bg-[#fdfbf7] overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-[30%] left-[30%] w-[50%] h-[50%] rounded-full bg-medical-500/5 blur-[100px] pointer-events-none" />
      
      <div className="w-full max-w-md relative z-10">
        
        {/* Title */}
        <div className="flex flex-col items-center mb-8">
          <div className="h-12 w-12 rounded-2xl bg-medical-50 border border-medical-200 flex items-center justify-center mb-4 shadow-sm">
            <Activity className="h-6 w-6 text-medical-600 animate-pulse-subtle" />
          </div>
          <h2 className="text-2xl font-bold text-stone-900">Access Patient Portal</h2>
          <p className="text-sm text-stone-600 mt-1">Enter your credentials to manage predictions</p>
        </div>

        {/* Card */}
        <div className="glass-card rounded-2xl p-8 border border-stone-200 bg-white">
          
          {/* Error Banner */}
          {error && (
            <div className="flex items-center gap-3 p-3 mb-6 bg-red-50 border border-red-200 text-red-750 rounded-lg text-sm">
              <ShieldAlert className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) clearError();
                }}
                placeholder="name@hospital.com"
                className="w-full px-4 py-3 rounded-lg bg-stone-50 border border-stone-200 text-sm text-stone-900 placeholder-stone-400 focus:bg-white focus:outline-none focus:border-medical-500 focus:ring-1 focus:ring-medical-500/30 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) clearError();
                }}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-lg bg-stone-50 border border-stone-200 text-sm text-stone-900 placeholder-stone-400 focus:bg-white focus:outline-none focus:border-medical-500 focus:ring-1 focus:ring-medical-500/30 transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-lg bg-medical-600 hover:bg-medical-500 disabled:bg-medical-600/40 text-white font-bold text-sm transition-all duration-200 flex items-center justify-center gap-2 mt-4 shadow-md shadow-medical-600/10"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Authenticating Session...
                </>
              ) : (
                'Sign In to Dashboard'
              )}
            </button>
          </form>
        </div>

        {/* Footer Link */}
        <p className="text-center text-sm text-stone-600 mt-6">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="text-medical-600 hover:text-medical-700 hover:underline font-bold">
            Create Account
          </Link>
        </p>

      </div>
    </div>
  );
}
