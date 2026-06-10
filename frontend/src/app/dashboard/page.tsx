'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { LineChart, BarChart } from '../../components/ChartComponents';
import { Brain, FileText, Bot, Plus, Download, ChevronRight, Activity, Calendar } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const metData = await api.getDashboardMetrics();
        setMetrics(metData);
        
        const histData = await api.getHistory();
        setHistory(histData.slice(0, 5)); // show last 5
      } catch (err) {
        console.error("Failed to load dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };
    if (user) {
      loadData();
    }
  }, [user]);

  const handleExportExcel = async () => {
    try {
      const blob = await api.downloadExcelHistory();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'diagnosphere_history.xlsx';
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      alert("Failed to export Excel report.");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] gap-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-medical-500"></div>
        <p className="text-slate-400 text-sm">Compiling medical statistics...</p>
      </div>
    );
  }

  const latestPred = history[0];
  const chartData = metrics?.history_timeline?.map((h: any) => ({
    date: h.date,
    value: h.risk_score
  })) || [];

  return (
    <div className="p-6 md:p-10 space-y-8 max-w-7xl mx-auto animate-fade-in">
      
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-white border border-stone-200 shadow-sm p-1.5 flex items-center justify-center overflow-hidden shrink-0 animate-float">
            <img src="/ai_dashboard_icon.png" alt="AI Dashboard" className="w-full h-full object-contain" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-stone-900">Hello, {user?.full_name || 'Patient'}</h1>
            <p className="text-sm text-stone-605 mt-1">Here is a summary of your automated medical screening profile.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleExportExcel}
            className="px-4 py-2.5 rounded-lg bg-white border border-stone-250 text-xs font-bold text-stone-700 hover:bg-stone-50 hover:text-stone-900 flex items-center gap-2 transition-all shadow-sm"
          >
            <Download className="h-4 w-4" />
            Export History (Excel)
          </button>
          <Link
            href="/predict"
            className="px-4 py-2.5 rounded-lg bg-medical-600 hover:bg-medical-500 text-xs font-bold text-white flex items-center gap-2 shadow-lg shadow-medical-600/15 transition-all"
          >
            <Plus className="h-4 w-4" />
            New Prediction
          </Link>
        </div>
      </div>

      {/* Grid Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Stat 1: Total Diagnoses */}
        <div className="glass-card rounded-2xl p-6 relative overflow-hidden bg-white border border-stone-200">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-xs font-bold text-stone-500 uppercase tracking-wider">Total Predictions</p>
              <h2 className="text-4xl font-extrabold text-stone-900 mt-1">{metrics?.total_diagnoses || 0}</h2>
            </div>
            <div className="h-10 w-10 rounded-xl bg-medical-50 border border-medical-200 flex items-center justify-center text-medical-600 shadow-sm">
              <Brain className="h-5 w-5" />
            </div>
          </div>
          <p className="text-xs text-stone-500">Across 5 supported chronic diseases</p>
        </div>

        {/* Stat 2: Active Warnings */}
        <div className="glass-card rounded-2xl p-6 bg-white border border-stone-200">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-xs font-bold text-stone-500 uppercase tracking-wider">High / Critical Warnings</p>
              <h2 className="text-4xl font-extrabold text-orange-600 mt-1">
                {((metrics?.risk_distribution?.High || 0) + (metrics?.risk_distribution?.Critical || 0))}
              </h2>
            </div>
            <div className="h-10 w-10 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600 shadow-sm">
              <Activity className="h-5 w-5" />
            </div>
          </div>
          <p className="text-xs text-stone-500">Requires clinical review</p>
        </div>

        {/* Stat 3: Last Prediction */}
        <div className="glass-card rounded-2xl p-6 bg-white border border-stone-200">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-xs font-bold text-stone-500 uppercase tracking-wider">Latest Screening</p>
              <h2 className="text-lg font-extrabold text-stone-900 mt-2 truncate">
                {latestPred ? latestPred.disease_type.toUpperCase().replace("_", " ") : "None Run"}
              </h2>
            </div>
            <div className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shadow-sm">
              <Calendar className="h-5 w-5" />
            </div>
          </div>
          {latestPred ? (
            <p className="text-xs text-stone-600">
              Risk: <span className="font-bold text-emerald-600">{latestPred.severity_level}</span> ({latestPred.risk_score}%)
            </p>
          ) : (
            <p className="text-xs text-stone-500">Run a prediction to get started</p>
          )}
        </div>
      </div>

      {/* Main Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Chart 1: Risk score progress */}
        <div className="glass-card rounded-2xl p-6 border border-stone-200 bg-white">
          <div className="mb-6">
            <h3 className="text-lg font-bold text-stone-900">Historical Diagnostic Trends</h3>
            <p className="text-xs text-stone-500 mt-0.5">Calculated probability progression over time</p>
          </div>
          <div className="h-56">
            <LineChart data={chartData} />
          </div>
        </div>

        {/* Chart 2: Severity distribution */}
        <div className="glass-card rounded-2xl p-6 border border-stone-200 bg-white">
          <div className="mb-6">
            <h3 className="text-lg font-bold text-stone-900">Risk Severity Distribution</h3>
            <p className="text-xs text-stone-500 mt-0.5">Classification count of prediction logs</p>
          </div>
          <div className="h-56">
            <BarChart data={metrics?.risk_distribution || {}} />
          </div>
        </div>
      </div>

      {/* Latest Logs Table */}
      <div className="glass-card rounded-2xl border border-stone-200 bg-white overflow-hidden">
        <div className="p-6 border-b border-stone-200 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-stone-900">Recent Prediction Logs</h3>
            <p className="text-xs text-stone-500 mt-0.5">Your last 5 screening assessments</p>
          </div>
          <Link href="/history" className="text-xs font-bold text-medical-600 hover:text-medical-700 hover:underline flex items-center gap-1">
            View All History
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          {history.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-stone-50 text-xs font-bold text-stone-600 uppercase tracking-wider border-b border-stone-200">
                  <th className="py-3.5 px-6">Date</th>
                  <th className="py-3.5 px-6">Disease Classification</th>
                  <th className="py-3.5 px-6">Score</th>
                  <th className="py-3.5 px-6">Severity</th>
                  <th className="py-3.5 px-6">Confidence</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-sm text-stone-800">
                {history.map((row) => (
                  <tr key={row.id} className="hover:bg-stone-50/40 transition-all">
                    <td className="py-4 px-6 font-medium text-stone-500">
                      {new Date(row.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6 font-bold text-stone-900">
                      {row.disease_type.toUpperCase().replace("_", " ")}
                    </td>
                    <td className="py-4 px-6 font-extrabold text-stone-900">{row.risk_score}%</td>
                    <td className="py-4 px-6">
                      <span className={`px-2.5 py-1 rounded text-xs font-bold ${
                        row.severity_level === 'Low' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                        row.severity_level === 'Moderate' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                        row.severity_level === 'High' ? 'bg-orange-55/60 text-orange-800 border border-orange-200' :
                        'bg-red-50 text-red-700 border border-red-200'
                      }`}>
                        {row.severity_level}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-stone-500">{row.confidence_score}%</td>
                    <td className="py-4 px-6 text-right font-semibold">
                      <Link 
                        href={`/predict?predictionId=${row.id}`}
                        className="text-xs text-medical-600 hover:text-medical-700 hover:underline"
                      >
                        Inspect Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-12">
              <p className="text-stone-500 text-sm">No diagnostic records found on file. Let&apos;s run your first prediction!</p>
              <Link
                href="/predict"
                className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 rounded-lg bg-medical-600 hover:bg-medical-500 text-xs font-bold text-white transition-all shadow-md"
              >
                Perform First Screening
              </Link>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
