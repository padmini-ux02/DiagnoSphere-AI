'use client';

import React, { useState, useEffect, useRef } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Bot, Send, User, Brain, AlertTriangle, ArrowRight, Loader2 } from 'lucide-react';

interface Message {
  sender: 'user' | 'assistant';
  text: string;
}

export default function ChatbotPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([
    'I have high thirst and fatigue',
    'I feel tightness in my chest',
    'My ankles are swelling',
    'Explain HbA1c levels'
  ]);
  const [predictionId, setPredictionId] = useState<number | undefined>(undefined);
  const [predictionContext, setPredictionContext] = useState<any>(null);
  
  const bottomRef = useRef<HTMLDivElement>(null);

  // Load URL context
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const predId = params.get('predictionId');
    if (predId) {
      setPredictionId(Number(predId));
      const loadContext = async () => {
        try {
          const detail = await api.getPredictionDetail(Number(predId));
          setPredictionContext(detail);
          
          // Add system opening greeting with context
          setMessages([
            {
              sender: 'assistant',
              text: `Hello ${user?.full_name || 'Patient'}. I've loaded your diagnostic context for **${detail.disease_type.toUpperCase().replace("_", " ")}** (Risk: ${detail.risk_score}% - ${detail.severity_level}). You can ask me to explain these results, discuss the biomarkers, or ask for prevention tips!`
            }
          ]);
          setSuggestions([
            'Explain my risk score',
            'What should I eat?',
            'Explain my SHAP contributions',
            'When should I see a doctor?'
          ]);
        } catch (err) {
          console.error(err);
        }
      };
      loadContext();
    } else {
      setMessages([
        {
          sender: 'assistant',
          text: `Hello ${user?.full_name || 'Patient'}! I am your AI Medical Assistant. You can describe any symptoms you are experiencing (e.g. 'thirst and urination', 'chest pain') or ask general health questions. (Disclaimer: I am an AI, not a doctor. In case of emergency, seek professional care).`
        }
      ]);
    }
  }, [user]);

  // Scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;
    
    // Add user message
    setMessages((prev) => [...prev, { sender: 'user', text: textToSend }]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.chat(textToSend, predictionId);
      setMessages((prev) => [...prev, { sender: 'assistant', text: res.response }]);
      setSuggestions(res.suggestions || []);
    } catch (err) {
      setMessages((prev) => [...prev, { sender: 'assistant', text: 'Sorry, I encountered an error processing that query. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-10 space-y-6 max-w-5xl mx-auto flex flex-col h-[85vh] animate-fade-in">
      
      {/* Header */}
      <div className="shrink-0 flex items-center justify-between border-b border-stone-200 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900 flex items-center gap-2">
            <Bot className="h-6 w-6 text-medical-600 animate-pulse-subtle" />
            AI Symptom & Health Advisor
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Describe symptoms or inquire about healthy habits.
          </p>
        </div>
        
        {predictionContext && (
          <div className="px-3 py-1.5 rounded-lg bg-orange-55 border border-orange-200 flex items-center gap-2 text-[10px] text-orange-700 font-bold shadow-sm">
            <AlertTriangle className="h-4 w-4 text-orange-600" />
            Active Context: {predictionContext.disease_type.toUpperCase().replace("_", " ")}
          </div>
        )}
      </div>

      {/* Chat Messages area */}
      <div className="flex-1 bg-stone-50 border border-stone-200 rounded-2xl p-6 overflow-y-auto space-y-4">
        {messages.map((msg, idx) => {
          const isUser = msg.sender === 'user';
          return (
            <div 
              key={idx} 
              className={`flex items-start gap-3 max-w-[80%] ${
                isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'
              }`}
            >
              <div className={`h-8 w-8 rounded-lg shrink-0 flex items-center justify-center border ${
                isUser 
                  ? 'bg-medical-50 border-medical-200 text-medical-600' 
                  : 'bg-white border-stone-200 text-stone-500 shadow-sm'
              }`}>
                {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>
              <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                isUser 
                  ? 'bg-medical-600 text-white rounded-tr-none shadow-sm font-medium' 
                  : 'bg-white border border-stone-200 text-stone-850 rounded-tl-none shadow-sm'
              }`}>
                {msg.text.split('\n').map((para, i) => (
                  <p key={i} className={i > 0 ? 'mt-2' : ''}>{para}</p>
                ))}
              </div>
            </div>
          );
        })}
        {loading && (
          <div className="flex items-center gap-2.5 text-xs text-stone-500">
            <Loader2 className="h-4 w-4 animate-spin text-medical-650" />
            Analyzing symptoms against diagnostic heuristics...
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestion pills */}
      <div className="shrink-0 space-y-2.5">
        <span className="text-[10px] uppercase font-bold text-stone-500 tracking-wider">Suggested Queries</span>
        <div className="flex flex-wrap gap-2">
          {suggestions.map((sug, i) => (
            <button
              key={i}
              onClick={() => handleSendMessage(sug)}
              className="px-3.5 py-1.5 rounded-full bg-white hover:bg-stone-50 border border-stone-250 text-xs text-stone-700 hover:text-stone-900 transition-all flex items-center gap-1 group shadow-sm font-semibold"
            >
              {sug}
              <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          ))}
        </div>
      </div>

      {/* Input container */}
      <div className="shrink-0">
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(input);
          }}
          className="relative flex items-center"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe your symptoms (e.g., 'i feel fatigue and have high sugar levels')"
            className="w-full px-5 py-4 rounded-xl bg-white border border-stone-250 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-medical-500 focus:ring-1 focus:ring-medical-500/25 transition-all pr-14 shadow-sm"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="absolute right-3.5 p-2 rounded-lg bg-medical-600 hover:bg-medical-500 disabled:bg-medical-600/40 text-white transition-all shadow-sm"
          >
            <Send className="h-4.5 w-4.5" />
          </button>
        </form>
      </div>

    </div>
  );
}
