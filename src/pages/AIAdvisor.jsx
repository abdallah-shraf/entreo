import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';
import { useInventory } from '../context/InventoryContext';
import { useInvoices } from '../context/InvoicesContext';
import { useCustomers } from '../context/CustomersContext';
import { 
  Brain, TrendingUp, AlertTriangle, Lightbulb, 
  Activity, CheckCircle, RefreshCw, BarChart, Settings
} from 'lucide-react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

export default function AIAdvisor() {
  const { t } = useLanguage();
  const { settings } = useSettings();
  const { products } = useInventory();
  const { invoices } = useInvoices();
  const { customers } = useCustomers();

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);

  const performAnalysis = async () => {
    if (!settings.geminiApiKey) {
      toast.error(t('ai.noApiKey') || 'API Key missing. Please add in Settings.');
      return;
    }
    
    setIsAnalyzing(true);
    setAnalysis(null);
    try {
      const totalInventoryVal = products.reduce((sum, p) => sum + (p.price * p.totalStock), 0);
      const lowStockItems = products.filter(p => p.totalStock <= 15).length;
      
      const paidInvs = invoices.filter(i => i.status === 'Paid');
      const totalRev = paidInvs.reduce((sum, i) => sum + i.total, 0);
      
      const overdueInvs = invoices.filter(i => i.status === 'Overdue');
      const overdueAmount = overdueInvs.reduce((sum, i) => sum + i.total, 0);

      const businessContext = `
      [Business Data Context]
      Total Inventory Value: $${totalInventoryVal.toFixed(2)}
      Low Stock Items: ${lowStockItems} out of ${products.length} products
      Total Revenue Collected: $${totalRev.toFixed(2)}
      Overdue Invoices Value: $${overdueAmount.toFixed(2)} (${overdueInvs.length} invoices)
      Total Customers: ${customers.length}
      `;

      const genAI = new GoogleGenerativeAI(settings.geminiApiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      
      const prompt = `You are an elite, highly intelligent Financial Advisor for a growing business. 
      Analyze the following live ERP metrics and provide a structured, actionable evaluation.
      ${businessContext}
      
      Requirements:
      1. Be direct, professional, and slightly encouraging.
      2. Notice relationships (e.g. high overdue amount means low cash flow).
      3. Return ONLY a pure JSON object. No markdown wrappers (\`\`\`json), no introductory text.
      
      Required JSON structure:
      {
        "healthScore": <Number from 0 to 100>,
        "summary": "<Short 1-2 sentence executive verdict>",
        "warnings": ["<Critical warning 1>", "<Warning 2>"],
        "advice": ["<Actionable growth tip 1>", "<Actionable optimization tip 2>"],
        "praise": ["<What the business is doing exceptionally well>"]
      }`;

      const result = await model.generateContent(prompt);
      const responseText = result.response.text();
      const cleanedText = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();
      
      const data = JSON.parse(cleanedText);
      setAnalysis(data);
      toast.success(t('common.saved') || 'Analysis complete!', { icon: '🤖' });
    } catch (e) {
      console.error(e);
      toast.error(t('common.error') || 'Failed to analyze data. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const hasKey = !!settings.geminiApiKey;

  return (
    <div className="space-y-8 animate-page max-w-5xl mx-auto pb-10">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-card border border-border p-6 rounded-2xl shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center border border-indigo-500/20">
            <Brain className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground tracking-tight">{t('ai.title') || 'AI Financial Advisor'}</h1>
            <p className="text-muted-foreground text-sm mt-1">{t('ai.subtitle') || 'Your intelligent assistant for financial and operational insights.'}</p>
          </div>
        </div>
        
        <button 
          onClick={performAnalysis} 
          disabled={!hasKey || isAnalyzing}
          className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-violet-600 text-white px-6 py-3 rounded-xl font-bold shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:pointer-events-none"
        >
          {isAnalyzing ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Activity className="w-5 h-5" />}
          {isAnalyzing ? (t('ai.analyzing') || 'Analyzing...') : (t('ai.analyzeBtn') || 'Analyze Business')}
        </button>
      </div>

      {!hasKey && (
        <div className="bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 p-6 rounded-2xl flex flex-col items-center justify-center text-center gap-3">
          <AlertTriangle className="w-10 h-10" />
          <h3 className="text-lg font-bold">API Key Missing</h3>
          <p className="text-sm max-w-md">To unlock the AI Advisor, you need to configure your Google Gemini API Key in the system settings.</p>
          <Link to="/settings" className="mt-2 flex items-center gap-2 bg-amber-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-amber-600 transition-colors">
            <Settings className="w-4 h-4" /> Go to Settings
          </Link>
        </div>
      )}

      {/* Analysis Results */}
      {analysis && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-6 duration-500">
          
          {/* Executive Summary & Score */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 bg-gradient-to-br from-card to-secondary/30 border border-border p-6 rounded-2xl shadow-sm flex flex-col justify-center">
              <div className="flex items-center gap-2 text-primary text-sm font-bold uppercase tracking-wider mb-2">
                <BarChart className="w-4 h-4" /> Executive Summary
              </div>
              <p className="text-lg text-foreground leading-relaxed font-medium">"{analysis.summary}"</p>
            </div>
            
            <div className="bg-card border border-border p-6 rounded-2xl shadow-sm flex flex-col items-center justify-center text-center">
              <div className="text-sm text-muted-foreground font-semibold mb-3">{t('ai.healthScore') || 'Health Score'}</div>
              <div className="relative flex items-center justify-center w-32 h-32">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" fill="none" className="stroke-secondary" strokeWidth="8" />
                  <circle cx="50" cy="50" r="40" fill="none" 
                    className="stroke-indigo-500 transition-all duration-1000 ease-out" 
                    strokeWidth="8" strokeDasharray="251" strokeDashoffset={251 - (251 * analysis.healthScore) / 100} strokeLinecap="round" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-black text-foreground">{analysis.healthScore}</span>
                  <span className="text-[10px] text-muted-foreground">/ 100</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Warnings */}
            {analysis.warnings?.length > 0 && (
              <div className="bg-red-500/5 border border-red-200 dark:border-red-500/20 rounded-2xl p-6">
                <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-bold mb-4">
                  <AlertTriangle className="w-5 h-5" /> {t('ai.warnings') || 'Critical Alerts'}
                </div>
                <ul className="space-y-3">
                  {analysis.warnings.map((w, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-red-900/80 dark:text-red-200/80">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" />
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Praise */}
            {analysis.praise?.length > 0 && (
              <div className="bg-emerald-500/5 border border-emerald-200 dark:border-emerald-500/20 rounded-2xl p-6">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold mb-4">
                  <CheckCircle className="w-5 h-5" /> {t('ai.praise') || 'Positive Highlights'}
                </div>
                <ul className="space-y-3">
                  {analysis.praise.map((p, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-emerald-900/80 dark:text-emerald-200/80">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Advice */}
            {analysis.advice?.length > 0 && (
              <div className="bg-amber-500/5 border border-amber-200 dark:border-amber-500/20 rounded-2xl p-6 md:col-span-1">
                <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold mb-4">
                  <Lightbulb className="w-5 h-5" /> {t('ai.advice') || 'Actionable Advice'}
                </div>
                <ul className="space-y-3">
                  {analysis.advice.map((a, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-amber-900/80 dark:text-amber-200/80">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          
        </div>
      )}
    </div>
  );
}
