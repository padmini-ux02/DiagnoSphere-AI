'use client';

import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Gauge } from '../../components/ChartComponents';
import { Brain, Upload, FileText, Camera, CheckCircle2, ChevronRight, Download, Activity, Heart, Shield, Award, Cpu, AlertTriangle, MessageSquare } from 'lucide-react';
import Link from 'next/link';

interface DiseaseConfig {
  id: string;
  name: string;
  icon: any;
  color: string;
  fields: { key: string; label: string; type: string; min: number; max: number; defaultValue: number; options?: { label: string; value: number }[]; tooltip?: string }[];
}

const DISEASES: DiseaseConfig[] = [
  {
    id: 'diabetes',
    name: 'Diabetes Mellitus',
    icon: Activity,
    color: 'text-fuchsia-950 border-fuchsia-600 bg-fuchsia-50/80 shadow-md shadow-fuchsia-100/40 ring-1 ring-fuchsia-600/30',
    fields: [
      { key: 'Age', label: 'Age', type: 'number', min: 1, max: 120, defaultValue: 45, tooltip: 'Patient age in years' },
      { key: 'GlucoseLevel', label: 'Glucose Level (mg/dL)', type: 'number', min: 40, max: 400, defaultValue: 105, tooltip: 'Fasting blood glucose concentration' },
      { key: 'HbA1c', label: 'HbA1c (%)', type: 'number', min: 3, max: 20, defaultValue: 5.5, tooltip: 'Glycated hemoglobin percentage (3-month average)' },
      { key: 'BloodPressure', label: 'Diastolic BP (mmHg)', type: 'number', min: 40, max: 150, defaultValue: 75, tooltip: 'Diastolic blood pressure reading' },
      { key: 'Cholesterol', label: 'Cholesterol (mg/dL)', type: 'number', min: 100, max: 500, defaultValue: 200, tooltip: 'Total cholesterol concentration' },
      { key: 'BMI', label: 'Body Mass Index (BMI)', type: 'number', min: 10, max: 60, defaultValue: 25.5, tooltip: 'Weight in kg divided by height in meters squared' },
      { key: 'HeartRate', label: 'Heart Rate (bpm)', type: 'number', min: 40, max: 200, defaultValue: 72, tooltip: 'Resting pulse rate' }
    ]
  },
  {
    id: 'heart_disease',
    name: 'Cardiovascular Health',
    icon: Heart,
    color: 'text-rose-955 border-rose-600 bg-rose-50/80 shadow-md shadow-rose-100/40 ring-1 ring-rose-600/30',
    fields: [
      { key: 'Age', label: 'Age', type: 'number', min: 1, max: 120, defaultValue: 50, tooltip: 'Patient age' },
      { key: 'Gender', label: 'Gender', type: 'select', min: 0, max: 1, defaultValue: 1, options: [{ label: 'Female', value: 0 }, { label: 'Male', value: 1 }], tooltip: 'Biological gender' },
      { key: 'BloodPressure', label: 'Systolic BP (mmHg)', type: 'number', min: 80, max: 220, defaultValue: 130, tooltip: 'Systolic blood pressure' },
      { key: 'Cholesterol', label: 'Serum Cholesterol (mg/dL)', type: 'number', min: 100, max: 600, defaultValue: 240, tooltip: 'Serum cholesterol concentration' },
      { key: 'MaxHeartRate', label: 'Max Heart Rate (bpm)', type: 'number', min: 60, max: 220, defaultValue: 150, tooltip: 'Maximum heart rate achieved' },
      {
        key: 'ChestPainType',
        label: 'Chest Pain Type',
        type: 'select',
        min: 0,
        max: 3,
        defaultValue: 0,
        options: [
          { label: 'Asymptomatic', value: 0 },
          { label: 'Typical Angina', value: 1 },
          { label: 'Atypical Angina', value: 2 },
          { label: 'Non-Anginal Pain', value: 3 }
        ],
        tooltip: 'Clinical classification of chest pain severity'
      }
    ]
  },
  {
    id: 'breast_cancer',
    name: 'Breast Tumor Malignancy',
    icon: Award,
    color: 'text-pink-955 border-pink-600 bg-pink-50/80 shadow-md shadow-pink-100/40 ring-1 ring-pink-600/30',
    fields: [
      { key: 'RadiusMean', label: 'Radius Mean (mm)', type: 'number', min: 5, max: 35, defaultValue: 14.1, tooltip: 'Mean distance from center to points on the perimeter' },
      { key: 'TextureMean', label: 'Texture Mean', type: 'number', min: 5, max: 40, defaultValue: 19.3, tooltip: 'Standard deviation of gray-scale values' },
      { key: 'PerimeterMean', label: 'Perimeter Mean (mm)', type: 'number', min: 40, max: 250, defaultValue: 92.0 },
      { key: 'AreaMean', label: 'Area Mean (mm²)', type: 'number', min: 100, max: 2500, defaultValue: 650.0 },
      { key: 'SmoothnessMean', label: 'Smoothness Mean', type: 'number', min: 0.05, max: 0.2, defaultValue: 0.096, tooltip: 'Local variation in radius lengths' },
      { key: 'CompactnessMean', label: 'Compactness Mean', type: 'number', min: 0.01, max: 0.4, defaultValue: 0.104, tooltip: 'Perimeter² / area - 1.0' }
    ]
  },
  {
    id: 'kidney_disease',
    name: 'Chronic Kidney Risk',
    icon: Shield,
    color: 'text-emerald-955 border-emerald-600 bg-emerald-50/80 shadow-md shadow-emerald-100/40 ring-1 ring-emerald-600/30',
    fields: [
      { key: 'Age', label: 'Age', type: 'number', min: 1, max: 120, defaultValue: 45 },
      { key: 'BloodPressure', label: 'Blood Pressure (mmHg)', type: 'number', min: 50, max: 180, defaultValue: 76 },
      {
        key: 'SpecificGravity',
        label: 'Urine Specific Gravity',
        type: 'select',
        min: 1.005,
        max: 1.025,
        defaultValue: 1.020,
        options: [
          { label: '1.005', value: 1.005 },
          { label: '1.010', value: 1.010 },
          { label: '1.015', value: 1.015 },
          { label: '1.020', value: 1.020 },
          { label: '1.025', value: 1.025 }
        ],
        tooltip: 'Measures urine concentration relative to water'
      },
      {
        key: 'Albumin',
        label: 'Urine Albumin (g/dL)',
        type: 'select',
        min: 0,
        max: 5,
        defaultValue: 0,
        options: [
          { label: '0 (Normal)', value: 0 },
          { label: '1 (Trace)', value: 1 },
          { label: '2 (Elevated)', value: 2 },
          { label: '3 (High)', value: 3 },
          { label: '4 (Severe)', value: 4 }
        ],
        tooltip: 'Presence of protein in urine'
      },
      { key: 'BloodUrea', label: 'Blood Urea (mg/dL)', type: 'number', min: 5, max: 300, defaultValue: 30, tooltip: 'Measures urea nitrogen filtration waste' },
      { key: 'SerumCreatinine', label: 'Serum Creatinine (mg/dL)', type: 'number', min: 0.1, max: 15, defaultValue: 1.0, tooltip: 'Standard indicator of glomerular filtration efficiency' }
    ]
  },
  {
    id: 'liver_disease',
    name: 'Hepatic Function',
    icon: Cpu,
    color: 'text-amber-955 border-amber-600 bg-amber-50/80 shadow-md shadow-amber-100/40 ring-1 ring-amber-600/30',
    fields: [
      { key: 'Age', label: 'Age', type: 'number', min: 1, max: 120, defaultValue: 40 },
      { key: 'Gender', label: 'Gender', type: 'select', min: 0, max: 1, defaultValue: 1, options: [{ label: 'Female', value: 0 }, { label: 'Male', value: 1 }] },
      { key: 'TotalBilirubin', label: 'Total Bilirubin (mg/dL)', type: 'number', min: 0.1, max: 20, defaultValue: 1.0, tooltip: 'Yellow compound from normal red blood cell breakdown' },
      { key: 'DirectBilirubin', label: 'Direct Bilirubin (mg/dL)', type: 'number', min: 0.1, max: 10, defaultValue: 0.3 },
      { key: 'AlkalinePhosphotase', label: 'Alkaline Phosphatase (U/L)', type: 'number', min: 50, max: 1500, defaultValue: 200, tooltip: 'Enzyme linked to liver disease/bone disorders' },
      { key: 'SGPT', label: 'SGPT / ALT (U/L)', type: 'number', min: 5, max: 1000, defaultValue: 35, tooltip: 'Alanine Aminotransferase enzyme' },
      { key: 'SGOT', label: 'SGOT / AST (U/L)', type: 'number', min: 5, max: 1000, defaultValue: 40, tooltip: 'Aspartate Aminotransferase enzyme' },
      { key: 'Albumin', label: 'Albumin (g/dL)', type: 'number', min: 1.0, max: 6.0, defaultValue: 3.2 }
    ]
  }
];

export default function PredictPage() {
  const { user } = useAuth();
  const [selectedDisease, setSelectedDisease] = useState<DiseaseConfig>(DISEASES[0]);
  const [formInputs, setFormInputs] = useState<Record<string, number>>({});
  const [modelPerf, setModelPerf] = useState<any>(null);
  
  // States for scanning
  const [scanFile, setScanFile] = useState<File | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanSuccess, setScanSuccess] = useState<string | null>(null);

  // States for diagnostic prediction result
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    // Initialize default values when disease selection changes
    const defaults: Record<string, number> = {};
    selectedDisease.fields.forEach((field) => {
      defaults[field.key] = field.defaultValue;
    });
    setFormInputs(defaults);
    setResult(null);
    setScanSuccess(null);
    setScanFile(null);
    
    // Fetch AutoML metrics for selected disease
    const loadModelStats = async () => {
      try {
        const stats = await api.getModelPerformance(selectedDisease.id);
        setModelPerf(stats);
      } catch (err) {
        console.error(err);
      }
    };
    loadModelStats();
  }, [selectedDisease]);

  // Handle direct navigation inspect (URL query param support)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const predictionId = params.get('predictionId');
    if (predictionId) {
      const loadHistoryRecord = async () => {
        try {
          setLoading(true);
          const detail = await api.getPredictionDetail(Number(predictionId));
          const matchingDisease = DISEASES.find(d => d.id === detail.disease_type) || DISEASES[0];
          setSelectedDisease(matchingDisease);
          setFormInputs(detail.inputs);
          setResult(detail);
        } catch (err) {
          console.error("Failed to load historical record details", err);
        } finally {
          setLoading(false);
        }
      };
      loadHistoryRecord();
    }
  }, []);

  const handleInputChange = (key: string, value: string) => {
    setFormInputs({
      ...formInputs,
      [key]: Number(value)
    });
  };

  const handleScanUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    const file = files[0];
    setScanFile(file);
    setScanning(true);
    setLoading(true);
    setScanSuccess(null);
    setResult(null);
    
    try {
      let uploadFile: File = file;
      if (file.type.startsWith('image/')) {
        const Tesseract = (await import('tesseract.js')).default;
        const { data: { text } } = await Tesseract.recognize(file, 'eng');
        uploadFile = new File([text || file.name], `${file.name}.txt`, { type: 'text/plain' });
      }
      const formData = new FormData();
      formData.append('file', uploadFile);
      const res = await api.scanMedicalReport(formData);
      
      const newVals = { ...formInputs };
      Object.keys(res.extracted_values).forEach((k) => {
        if (k in newVals) {
          newVals[k] = res.extracted_values[k];
        }
      });
      if (selectedDisease.id === 'heart' && 'SystolicBP' in res.extracted_values && 'BloodPressure' in newVals) {
        newVals['BloodPressure'] = res.extracted_values['SystolicBP'];
      }
      if ('HeartRate' in res.extracted_values && 'MaxHR' in newVals) {
        newVals['MaxHR'] = res.extracted_values['HeartRate'];
      }
      setFormInputs(newVals);
      setScanSuccess(`OCR complete. Extracted: ${Object.keys(res.extracted_values).join(', ') || 'default clinical baseline'}`);
      
      // Automatically run diagnostic analysis & recommendations after OCR
      const predRes = await api.predict(selectedDisease.id, newVals);
      setResult(predRes);
    } catch (err) {
      alert("Failed to parse document text. Please ensure it is a clean text report.");
    } finally {
      setScanning(false);
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const res = await api.predict(selectedDisease.id, formInputs);
      setResult(res);
    } catch (err: any) {
      alert(err.message || "Prediction execution failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!result) return;
    try {
      const blob = await api.downloadPdfReport(result.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `diagnosphere_report_${result.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      alert("PDF generation failed.");
    }
  };

  const shapKeys = result?.shap_values ? Object.keys(result.shap_values) : [];
  const maxShap = result?.shap_values 
    ? Math.max(...(Object.values(result.shap_values) as number[]).map(Math.abs), 0.01)
    : 1.0;

  return (
    <div className="p-6 md:p-10 space-y-8 max-w-7xl mx-auto">
      
      {/* Title */}
      <div className="flex items-center gap-4">
        <div className="h-14 w-14 rounded-2xl bg-white border border-stone-200 shadow-sm p-1.5 flex items-center justify-center overflow-hidden shrink-0 animate-float">
          <img src="/ai_predict_icon.png" alt="AI Predict Risk" className="w-full h-full object-contain" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-stone-900">Diagnostic Risk Screener</h1>
          <p className="text-sm text-stone-600 mt-1">Select a chronic pathology, feed bio-parameters, and execute AutoML classification.</p>
        </div>
      </div>

      {/* Disease Picker Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {DISEASES.map((dis) => {
          const Icon = dis.icon;
          const active = selectedDisease.id === dis.id;
          return (
            <button
              key={dis.id}
              onClick={() => setSelectedDisease(dis)}
              className={`p-5 rounded-2xl flex flex-col items-center text-center gap-3 transition-all duration-300 ${
                active 
                  ? `${dis.color} border-2 font-extrabold scale-[1.04] ring-2 ring-offset-2 ring-offset-[#fdfbf7]`
                  : 'bg-white border border-stone-200 text-stone-600 hover:text-stone-900 hover:bg-stone-50/50 hover:border-stone-300 shadow-sm'
              }`}
            >
              <div className={`p-3 rounded-xl transition-all duration-300 ${active ? 'bg-white/80 shadow-sm' : 'bg-stone-50 text-stone-500'}`}>
                <Icon className={`h-6 w-6 transition-transform duration-300 ${active ? 'scale-110' : ''}`} />
              </div>
              <span className="text-xs tracking-wide font-bold">{dis.name}</span>
            </button>
          );
        })}
      </div>

      {/* Main Panel grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Form entry (Col 7) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Scan Panel */}
          <div className="glass-card rounded-2xl p-5 border border-stone-200 relative overflow-hidden">
            {scanning && <div className="animate-scan-line" />}
            <h3 className="text-sm font-bold text-stone-900 mb-3 flex items-center gap-2">
              <Upload className="h-4 w-4 text-medical-600" />
              Camera-Based Medical Report Scanner (OCR)
            </h3>
            <div className="flex flex-col sm:flex-row items-center gap-4 flex-wrap">
              <label className="w-full sm:w-auto px-5 py-3 rounded-lg bg-stone-50 border border-stone-200 hover:bg-stone-100 text-xs text-center font-bold text-stone-700 cursor-pointer flex items-center justify-center gap-2 transition-all shadow-sm">
                <FileText className="h-4 w-4 text-stone-550" />
                Upload PDF/Text Report
                <input 
                  type="file" 
                  accept=".txt,.pdf" 
                  className="hidden" 
                  onChange={handleScanUpload} 
                />
              </label>
              <label className="w-full sm:w-auto px-5 py-3 rounded-lg bg-stone-50 border border-stone-200 hover:bg-stone-100 text-xs text-center font-bold text-stone-700 cursor-pointer flex items-center justify-center gap-2 transition-all shadow-sm">
                <Camera className="h-4 w-4 text-stone-550" />
                Upload Image / Scan Report
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={handleScanUpload} 
                />
              </label>
              {scanning && <span className="text-xs text-medical-600 animate-pulse">Running OCR layout parsing...</span>}
              {scanSuccess && <span className="text-xs text-emerald-600 flex items-center gap-1"><CheckCircle2 className="h-4 w-4" /> {scanSuccess}</span>}
              {!scanning && !scanSuccess && <span className="text-xs text-stone-500">Supports clinical lab reports & scan images</span>}
            </div>
          </div>

          {/* Form */}
          <div className="glass-card rounded-2xl p-6 border border-stone-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                <Brain className="h-5 w-5 text-medical-600" />
                Diagnostic Parameters
              </h3>
              {modelPerf && (
                <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded bg-teal-50 border border-teal-200 text-teal-700">
                  Best model: {modelPerf.best_model_name}
                </span>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {selectedDisease.fields.map((field) => (
                  <div key={field.key} className="space-y-1.5">
                    <label className="text-xs font-semibold text-stone-650 flex items-center justify-between">
                      {field.label}
                      {field.tooltip && (
                        <span className="text-[9px] lowercase text-stone-500 hover:text-stone-700 cursor-help" title={field.tooltip}>
                          (explain)
                        </span>
                      )}
                    </label>
                    {field.type === 'select' ? (
                      <select
                        value={formInputs[field.key] ?? field.defaultValue}
                        onChange={(e) => handleInputChange(field.key, e.target.value)}
                        className="w-full px-4 py-2.5 rounded-lg bg-stone-50 border border-stone-200 text-sm text-stone-900 focus:outline-none focus:border-medical-500"
                      >
                        {field.options?.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="number"
                        step="any"
                        min={field.min}
                        max={field.max}
                        value={formInputs[field.key] ?? ''}
                        onChange={(e) => handleInputChange(field.key, e.target.value)}
                        className="w-full px-4 py-2.5 rounded-lg bg-stone-50 border border-stone-200 text-sm text-stone-900 focus:outline-none focus:border-medical-500"
                      />
                    )}
                  </div>
                ))}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-xl bg-medical-600 hover:bg-medical-500 disabled:bg-medical-600/40 text-white font-extrabold text-sm transition-all shadow-lg shadow-medical-600/15"
              >
                {loading ? 'Executing AutoML Classifier...' : 'Run Diagnostic Prediction'}
              </button>
            </form>
          </div>

        </div>

        {/* Right Side: Prediction results & XAI (Col 5) */}
        <div className="lg:col-span-5 space-y-6">
          
          {result ? (
            <div className="space-y-6 animate-fade-in">
              
              {/* Dashboard score Gauge Card */}
              <div className="glass-card rounded-2xl p-6 border border-stone-200 text-center flex flex-col items-center">
                <div className="flex justify-between items-center w-full mb-6">
                  <h3 className="text-sm font-bold text-stone-900">Diagnostic Summary</h3>
                  <button 
                    onClick={handleDownloadPDF}
                    className="p-2 bg-stone-50 border border-stone-200 rounded-lg hover:bg-stone-100 text-stone-600 shadow-sm"
                    title="Download Medical PDF Report"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                </div>
                
                <Gauge score={result.risk_score} severity={result.severity_level} />
                
                <div className="w-full mt-6 grid grid-cols-2 gap-4 border-t border-stone-200 pt-4 text-left">
                  <div>
                    <span className="text-[10px] font-semibold text-stone-550 uppercase tracking-wider">Confidence</span>
                    <p className="text-sm font-bold text-stone-900">{result.confidence_score}%</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold text-stone-550 uppercase tracking-wider">Severity Level</span>
                    <p className="text-sm font-bold text-stone-900">{result.severity_level}</p>
                  </div>
                </div>
              </div>

              {/* Explainable AI Dashboard (SHAP weights) */}
              <div className="glass-card rounded-2xl p-6 border border-stone-200">
                <h3 className="text-sm font-bold text-stone-900 mb-4 flex items-center gap-2">
                  <Brain className="h-4 w-4 text-medical-600" />
                  Explainable AI (XAI) SHAP Weights
                </h3>
                <p className="text-xs text-stone-500 mb-6">
                  Visualizes which biomarkers pushed the predicted probability up (Red) or down (Green).
                </p>

                <div className="space-y-4">
                  {shapKeys.map((key) => {
                    const val = result.shap_values[key];
                    const normWidth = (Math.abs(val) / maxShap) * 100;
                    const isPositive = val >= 0;
                    
                    return (
                      <div key={key} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-stone-700">{key}</span>
                          <span className={isPositive ? 'text-red-650 font-bold' : 'text-emerald-700 font-bold'}>
                            {isPositive ? '+' : ''}{val.toFixed(3)}
                          </span>
                        </div>
                        {/* Custom Bar track */}
                        <div className="h-3 w-full bg-stone-100 rounded-full overflow-hidden relative border border-stone-200">
                          {/* Centered zero marker */}
                          <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-stone-300 z-10" />
                          <div 
                            style={{ 
                              width: `${normWidth / 2}%`, 
                              left: isPositive ? '50%' : `calc(50% - ${normWidth / 2}%)` 
                            }}
                            className={`h-full absolute rounded-full ${
                              isPositive ? 'bg-red-500' : 'bg-emerald-500'
                            }`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recommendations Card */}
              <div className="glass-card rounded-2xl p-6 border border-stone-200">
                <h3 className="text-sm font-bold text-stone-900 mb-4 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-medical-accent" />
                  Clinical Guidance & Recs
                </h3>
                <ul className="space-y-3 text-xs text-stone-600">
                  {result.recommendations?.map((rec: string, i: number) => (
                    <li key={i} className="flex gap-2.5 items-start">
                      <span className="h-1.5 w-1.5 rounded-full bg-medical-500 shrink-0 mt-1.5" />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 pt-4 border-t border-stone-200 flex justify-between items-center">
                  <span className="text-[10px] text-stone-500">Need specific clarifications?</span>
                  <Link 
                    href={`/chatbot?predictionId=${result.id}`}
                    className="px-3 py-1.5 rounded bg-medical-50 border border-medical-200 text-xs font-semibold text-medical-600 hover:text-medical-700 hover:bg-medical-100/30 flex items-center gap-1.5 transition-all shadow-sm"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    Consult AI advisor
                  </Link>
                </div>
              </div>

            </div>
          ) : (
            <div className="glass-card rounded-2xl border border-stone-200 p-8 text-center flex flex-col items-center justify-center min-h-[350px]">
              <div className="h-14 w-14 rounded-full bg-stone-50 border border-stone-200 flex items-center justify-center text-stone-400 mb-4 shadow-sm">
                <Brain className="h-7 w-7" />
              </div>
              <h4 className="text-stone-900 font-bold text-base">Prediction Pending</h4>
              <p className="text-stone-500 text-xs max-w-xs mt-1 leading-relaxed">
                Feed clinical values on the left pane and trigger the evaluation pipeline to inspect risk severity and SHAP maps.
              </p>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
