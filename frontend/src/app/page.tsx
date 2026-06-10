'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Brain, Heart, Activity, Award, Shield, Cpu } from 'lucide-react';

export default function LandingPage() {
  const diseases = [
    { name: 'Diabetes Mellitus', icon: Activity, desc: 'Tracks fasting glucose, age, blood pressure, BMI, and HbA1c to screen insulin sensitivity.' },
    { name: 'Cardiovascular Health', icon: Heart, desc: 'Calculates cardiovascular risks incorporating cholesterol, max heart rate, and chest pains.' },
    { name: 'Breast Tumor Malignancy', icon: Award, desc: 'Examines cell nucleus diameter, perimeter, and area smoothness for tumor classification.' },
    { name: 'Chronic Kidney Risk', icon: Shield, desc: 'Analyzes urine specific gravity, albumin content, and blood chemistry levels.' },
    { name: 'Hepatic Function', icon: Cpu, desc: 'Scans total bilirubin, SGOT, SGPT enzymes, and direct bilirubin ratios.' }
  ];

  return (
    <div className="relative min-h-screen flex flex-col justify-between overflow-hidden">
      {/* Background glow meshes */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-medical-500/5 blur-[120px] pointer-events-none animate-pulse-glow" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-medical-accent/5 blur-[150px] pointer-events-none animate-pulse-glow" />

      {/* Main Landing Area */}
      <div className="container mx-auto px-6 py-12 flex-1 flex flex-col justify-center items-center relative z-10">
        
        {/* Split Hero Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center w-full max-w-6xl mb-20">
          {/* Left Copy Column */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            {/* Banner Pill */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-stone-200 text-xs font-semibold text-stone-700 mb-6 shadow-sm animate-fade-in">
              <Brain className="h-4 w-4 text-medical-accent" />
              <span>AutoML Explainable AI (SHAP & LIME) Healthcare Engine</span>
            </div>

            {/* Heading */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight mb-6 text-stone-900 animate-slide-up">
              Predict Chronic Diseases with <br />
              <span className="bg-gradient-to-r from-medical-600 via-medical-500 to-medical-accent bg-clip-text text-transparent">
                Clinical Machine Learning
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-stone-600 text-base mb-8 leading-relaxed max-w-lg animate-slide-up animate-delay-100">
              DiagnoSphere AI evaluates patient diagnostic records using state-of-the-art predictive ensembles, generating transparent feature importances and doctor-friendly reports.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-4 animate-slide-up animate-delay-200 w-full sm:w-auto">
              <Link
                href="/login"
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-medical-600 hover:bg-medical-500 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-medical-600/25 transition-all duration-300 hover:scale-105"
              >
                Access Patient Portal
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/register"
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-white hover:bg-stone-50 text-stone-850 border border-stone-250 font-semibold flex items-center justify-center transition-all duration-300 hover:shadow-sm"
              >
                Create New Account
              </Link>
            </div>
          </div>

          {/* Right Image Column */}
          <div className="lg:col-span-5 flex justify-center items-center animate-fade-in animate-delay-200">
            <div className="relative p-2.5 bg-white rounded-3xl border border-stone-200 shadow-xl overflow-hidden max-w-sm md:max-w-md animate-float">
              <img 
                src="/medical_hero_illustration.png" 
                alt="Medical Diagnostic Illustration" 
                className="rounded-2xl w-full h-auto object-cover border border-stone-100" 
              />
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 w-full max-w-5xl mb-20 animate-slide-up animate-delay-300">
          {[
            { value: '5', label: 'Chronic Diseases' },
            { value: '6', label: 'ML Classifiers' },
            { value: '98.2%', label: 'Top Model F1-Score' },
            { value: '< 2s', label: 'Instant Diagnosis' },
          ].map((stat, i) => (
            <div key={i} className="glass-panel rounded-2xl p-5 text-center border border-stone-200 shadow-sm">
              <h3 className="text-3xl font-extrabold text-stone-900 mb-1.5">{stat.value}</h3>
              <p className="text-xs text-stone-500 font-medium tracking-wider uppercase">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Supported Diseases */}
        <div className="w-full max-w-6xl animate-slide-up animate-delay-300">
          <h2 className="text-2xl md:text-3xl font-bold text-center text-stone-900 mb-10">Supported Disease Classifiers</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {diseases.map((d, i) => {
              const Icon = d.icon;
              return (
                <div key={i} className="glass-card rounded-2xl p-6 flex flex-col justify-between bg-white border border-stone-200 group">
                  <div>
                    <div className="h-10 w-10 rounded-xl bg-medical-50 border border-medical-200 flex items-center justify-center text-medical-600 mb-4 transition-transform duration-300 group-hover:scale-110">
                      <Icon className={`h-5 w-5 ${d.name === 'Cardiovascular Health' ? 'animate-heartbeat text-rose-650' : ''}`} />
                    </div>
                    <h4 className="text-lg font-bold text-stone-900 mb-2">{d.name}</h4>
                    <p className="text-sm text-stone-600 leading-relaxed mb-4">{d.desc}</p>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-medical-600 font-semibold cursor-pointer group">
                    View clinical inputs
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Footer */}
      <footer className="border-t border-stone-200 bg-stone-50/50 py-8 relative z-10">
        <div className="container mx-auto px-6 flex flex-col md:flex-row items-center justify-between text-stone-550 text-xs">
          <p>© 2026 DiagnoSphere AI Health System. All rights reserved.</p>
          <div className="flex items-center gap-6 mt-4 md:mt-0">
            <span className="hover:text-stone-800 cursor-pointer">HIPAA Compliant</span>
            <span className="hover:text-stone-800 cursor-pointer">Privacy Protocol</span>
            <span className="hover:text-stone-800 cursor-pointer">Doctor Terms</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
