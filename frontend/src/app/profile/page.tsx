'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { User, Shield, Terminal, Clock, CheckCircle } from 'lucide-react';

export default function ProfilePage() {
  const { user } = useAuth();
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadLogs = async () => {
      try {
        const auditData = await api.getAuditLogs();
        setLogs(auditData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (user) {
      loadLogs();
    }
  }, [user]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] gap-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-medical-500"></div>
        <p className="text-slate-400 text-sm">Fetching audit logs...</p>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 space-y-8 max-w-5xl mx-auto animate-fade-in">
      
      {/* Title */}
      <div className="flex items-center gap-4">
        <div className="h-14 w-14 rounded-2xl bg-white border border-stone-200 shadow-sm p-1.5 flex items-center justify-center overflow-hidden shrink-0 animate-float">
          <img src="/ai_profile_icon.png" alt="AI Profile" className="w-full h-full object-contain" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-stone-900">Patient Profile & Security</h1>
          <p className="text-sm text-stone-605 mt-1">Manage personal parameters and track security compliance audit logs.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* User Card */}
        <div className="md:col-span-1 space-y-6">
          <div className="glass-card rounded-2xl p-6 border border-stone-200 bg-white text-center flex flex-col items-center shadow-sm">
            <div className="h-20 w-20 rounded-full bg-medical-50 border border-medical-200 flex items-center justify-center text-medical-600 font-bold text-2xl mb-4 uppercase shadow-inner">
              {user?.full_name?.substring(0, 2) || user?.email.substring(0, 2)}
            </div>
            <h3 className="text-lg font-bold text-stone-900">{user?.full_name || 'Patient'}</h3>
            <p className="text-xs text-stone-500 mt-0.5">{user?.email}</p>
            
            <div className="w-full border-t border-stone-200 mt-6 pt-4 text-left space-y-3">
              <div>
                <span className="text-[10px] text-stone-500 font-bold uppercase tracking-wider">Status</span>
                <div className="flex items-center gap-1.5 mt-0.5 text-xs text-emerald-700 font-bold">
                  <CheckCircle className="h-4 w-4" />
                  Active Portal
                </div>
              </div>
              <div>
                <span className="text-[10px] text-stone-500 font-bold uppercase tracking-wider">Joined System</span>
                <p className="text-xs text-stone-700 mt-0.5">{new Date(user?.created_at).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5 border border-stone-200 bg-white text-stone-600 text-xs leading-relaxed space-y-2 shadow-sm">
            <h4 className="font-bold text-stone-900 flex items-center gap-1.5">
              <Shield className="h-4 w-4 text-medical-600" />
              HIPAA Privacy compliance
            </h4>
            <p>
              All patient record evaluations and clinical details are encrypted at rest and in transit. Session tokens expire automatically.
            </p>
          </div>
        </div>

        {/* Audit Logs */}
        <div className="md:col-span-2 space-y-4">
          <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
            <Terminal className="h-5 w-5 text-medical-600" />
            Portal Access Audit Logs
          </h3>
          <p className="text-xs text-stone-500">
            For compliance, every login and prediction event is logged with timestamps.
          </p>

          <div className="space-y-3">
            {logs.length > 0 ? (
              logs.map((log) => (
                <div key={log.id} className="glass-panel rounded-xl p-4 border border-stone-200 bg-white flex items-start justify-between gap-4 shadow-sm">
                  <div className="space-y-1.5">
                    <span className={`px-2.5 py-0.5 rounded text-[9px] font-bold border tracking-wider ${
                      log.action === 'LOGIN' ? 'bg-medical-50 text-medical-700 border-medical-200' :
                      log.action === 'PREDICT' ? 'bg-orange-50 text-orange-700 border-orange-200' :
                      log.action === 'SCAN' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                      'bg-stone-50 text-stone-600 border-stone-200'
                    }`}>
                      {log.action}
                    </span>
                    <p className="text-xs text-stone-800 font-semibold leading-relaxed">{log.details}</p>
                  </div>
                  <div className="text-[10px] text-stone-550 flex items-center gap-1 shrink-0">
                    <Clock className="h-3.5 w-3.5 text-stone-400" />
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-stone-500 text-sm">
                No logs recorded yet.
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
