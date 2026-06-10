'use client';

import React, { useState } from 'react';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { Activity, Brain, FileText, History, User, LogOut, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import './globals.css';

function Header() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return null;

  const links = [
    { name: 'Dashboard', path: '/dashboard', icon: Activity },
    { name: 'Predict Risk', path: '/predict', icon: Brain },
    { name: 'Medical History', path: '/history', icon: History },
    { name: 'My Profile', path: '/profile', icon: User },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-stone-200/80 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <Activity className="h-6 w-6 text-medical-500 animate-pulse-subtle" />
          <span className="font-extrabold text-lg text-stone-900 tracking-wider">
            DiagnoSphere AI
          </span>
        </Link>

        {/* Center Desktop Links */}
        <nav className="hidden md:flex items-center gap-2">
          {links.map((link) => {
            const active = pathname === link.path;
            return (
              <Link
                key={link.path}
                href={link.path}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                  active
                    ? 'bg-medical-500 text-white shadow-md shadow-teal-700/10 border border-medical-600'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* Right Section Profile / Logout */}
        <div className="hidden md:flex items-center gap-4">
          <div className="flex items-center gap-2.5 pr-2 border-r border-stone-200">
            <div className="h-8 w-8 rounded-full bg-medical-accent flex items-center justify-center text-white font-bold text-xs uppercase shadow-md">
              {user.full_name?.substring(0, 2) || user.email.substring(0, 2)}
            </div>
            <span className="font-semibold text-xs text-stone-700 truncate max-w-[120px]">
              {user.full_name || 'Patient'}
            </span>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-stone-550 hover:text-red-650 hover:bg-red-50 transition-all"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>

        {/* Mobile Hamburger toggle */}
        <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden text-stone-600 hover:text-stone-900">
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Links overlay */}
      {mobileOpen && (
        <div className="md:hidden border-t border-stone-200 bg-white px-6 py-4 space-y-2">
          <nav className="flex flex-col gap-1">
            {links.map((link) => {
              const active = pathname === link.path;
              return (
                <Link
                  key={link.path}
                  href={link.path}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold ${
                    active ? 'bg-medical-500 text-white' : 'text-stone-600'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>
          <div className="border-t border-stone-200 pt-4 mt-2 flex items-center justify-between">
            <span className="text-xs text-stone-500 truncate max-w-[180px]">{user.email}</span>
            <button
              onClick={() => {
                setMobileOpen(false);
                logout();
              }}
              className="text-xs font-semibold text-red-650 hover:underline"
            >
              Sign out
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

function MainLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className={`flex-1 w-full max-w-7xl mx-auto px-6 py-8 ${user ? '' : 'flex items-center justify-center'}`}>
        {children}
      </main>
    </div>
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <title>DiagnoSphere AI — Intelligent Disease Prediction & Medical Analytics Platform</title>
        <meta name="description" content="AI platform that predicts multiple diseases using ML, AutoML, and explainable AI" />
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body>
        <AuthProvider>
          <MainLayout>{children}</MainLayout>
        </AuthProvider>
      </body>
    </html>
  );
}
