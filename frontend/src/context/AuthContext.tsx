'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { api } from '../services/api';

interface AuthContextType {
  user: any | null;
  loading: boolean;
  error: string | null;
  login: (email: string, pass: string) => Promise<void>;
  register: (email: string, pass: string, fullName: string) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    async function loadUser() {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const userData = await api.getMe();
          setUser(userData);
        } catch (err) {
          console.error("Token invalid or expired. Logging out.");
          localStorage.removeItem('token');
          setUser(null);
        }
      }
      setLoading(false);
    }
    loadUser();
  }, []);

  // Handle route protection
  useEffect(() => {
    if (!loading) {
      const publicPaths = ['/', '/login', '/register'];
      const isPublicPath = publicPaths.includes(pathname || '');
      
      if (!user && !isPublicPath) {
        router.push('/login');
      } else if (user && (pathname === '/login' || pathname === '/register')) {
        router.push('/dashboard');
      }
    }
  }, [user, loading, pathname, router]);

  const login = async (email: string, pass: string) => {
    setError(null);
    try {
      const params = new URLSearchParams();
      params.append('username', email);
      params.append('password', pass);
      
      const res = await api.login(params);
      localStorage.setItem('token', res.access_token);
      
      const userData = await api.getMe();
      setUser(userData);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Incorrect email or password.');
      throw err;
    }
  };

  const register = async (email: string, pass: string, fullName: string) => {
    setError(null);
    try {
      await api.register({ email, password: pass, full_name: fullName });
      // Log in immediately after registration
      await login(email, pass);
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    router.push('/');
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider value={{ user, loading, error, login, register, logout, clearError }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
