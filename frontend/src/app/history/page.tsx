'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { FileText, Download, Filter, Brain, Calendar, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

export default function HistoryPage() {
  const { user } = useAuth();
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [diseaseFilter, setDiseaseFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const data = await api.getHistory();
        setHistory(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (user) {
      loadHistory();
    }
  }, [user]);

  const handleDownloadPDF = async (id: number) => {
    try {
      const blob = await api.downloadPdfReport(id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `diagnosphere_report_${id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      alert("Failed to compile PDF report.");
    }
  };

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
      alert("Excel export failed.");
    }
  };

  const filteredHistory = history.filter((item) => {
    const matchDisease = diseaseFilter === 'all' || item.disease_type === diseaseFilter;
    const matchSeverity = severityFilter === 'all' || item.severity_level === severityFilter;
    return matchDisease && matchSeverity;
  });

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] gap-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-medical-500"></div>
        <p className="text-slate-400 text-sm">Loading diagnostic records history...</p>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 space-y-8 max-w-7xl mx-auto">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-white border border-stone-200 shadow-sm p-1.5 flex items-center justify-center overflow-hidden shrink-0 animate-float">
            <img src="/ai_history_icon.png" alt="AI History" className="w-full h-full object-contain" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-stone-900">Medical Screening History</h1>
            <p className="text-sm text-stone-605 mt-1">Review all your previous diagnoses, AutoML metrics, and SHAP explanations.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExportExcel}
            className="px-4 py-2.5 rounded-lg bg-white border border-stone-250 text-xs font-bold text-stone-700 hover:bg-stone-50 hover:text-stone-900 flex items-center gap-2 transition-all shadow-sm"
          >
            <Download className="h-4 w-4" />
            Export Complete History (Excel)
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="glass-card rounded-xl p-5 border border-stone-200 bg-white flex flex-col sm:flex-row items-center gap-4 justify-between">
        <div className="flex items-center gap-2 text-xs font-bold text-stone-500">
          <Filter className="h-4 w-4" />
          Filter Parameters
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          {/* Disease select */}
          <select
            value={diseaseFilter}
            onChange={(e) => setDiseaseFilter(e.target.value)}
            className="w-full sm:w-48 px-3 py-2.5 rounded bg-stone-50 border border-stone-200 text-xs text-stone-800 focus:bg-white focus:outline-none focus:border-medical-500"
          >
            <option value="all">All Diseases</option>
            <option value="diabetes">Diabetes Mellitus</option>
            <option value="heart_disease">Cardiovascular Health</option>
            <option value="breast_cancer">Breast Tumor Malignancy</option>
            <option value="kidney_disease">Chronic Kidney Risk</option>
            <option value="liver_disease">Hepatic Function</option>
          </select>

          {/* Severity select */}
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="w-full sm:w-40 px-3 py-2.5 rounded bg-stone-50 border border-stone-200 text-xs text-stone-800 focus:bg-white focus:outline-none focus:border-medical-500"
          >
            <option value="all">All Severities</option>
            <option value="Low">Low Risk</option>
            <option value="Moderate">Moderate Risk</option>
            <option value="High">High Risk</option>
            <option value="Critical">Critical Risk</option>
          </select>
        </div>
      </div>

      {/* Results grid */}
      <div className="glass-card rounded-2xl border border-stone-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          {filteredHistory.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-stone-50 text-xs font-bold text-stone-600 uppercase tracking-wider border-b border-stone-200">
                  <th className="py-4 px-6">Record ID</th>
                  <th className="py-4 px-6">Date Run</th>
                  <th className="py-4 px-6">Condition</th>
                  <th className="py-4 px-6">Risk Score</th>
                  <th className="py-4 px-6">Classification</th>
                  <th className="py-4 px-6">Confidence</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-sm text-stone-800">
                {filteredHistory.map((row) => (
                  <tr key={row.id} className="hover:bg-stone-50/40 transition-all">
                    <td className="py-4 px-6 font-mono text-xs text-stone-500">
                      MP-{String(row.id).padStart(6, '0')}
                    </td>
                    <td className="py-4 px-6 text-stone-600">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-stone-405" />
                        {new Date(row.created_at).toLocaleString()}
                      </div>
                    </td>
                    <td className="py-4 px-6 font-bold text-stone-900">
                      {row.disease_type.toUpperCase().replace("_", " ")}
                    </td>
                    <td className="py-4 px-6 font-extrabold text-stone-900">{row.risk_score}%</td>
                    <td className="py-4 px-6">
                      <span className={`px-2.5 py-1 rounded text-xs font-bold ${
                        row.severity_level === 'Low' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                        row.severity_level === 'Moderate' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                        row.severity_level === 'High' ? 'bg-orange-55/60 text-orange-850 border border-orange-200' :
                        'bg-red-50 text-red-700 border border-red-200'
                      }`}>
                        {row.severity_level}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-stone-500">{row.confidence_score}%</td>
                    <td className="py-4 px-6 text-right space-x-3 font-semibold">
                      <button
                        onClick={() => handleDownloadPDF(row.id)}
                        className="text-xs text-stone-500 hover:text-stone-900 inline-flex items-center gap-1 transition-colors"
                        title="Download medical summary PDF"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        PDF
                      </button>
                      <Link
                        href={`/predict?predictionId=${row.id}`}
                        className="text-xs text-medical-600 hover:text-medical-700 inline-flex items-center gap-0.5"
                      >
                        Inspect
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-16">
              <p className="text-stone-550 text-sm">No medical records match the filtered parameters.</p>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
