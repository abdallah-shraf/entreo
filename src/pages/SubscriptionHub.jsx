import React, { useState, useMemo } from 'react';
import {
  Package, ShoppingCart, BookOpen, Users, BarChart3, Clock, Brain,
  Check, X, Sparkles, Crown, Zap, ArrowRight, CreditCard, Building2
} from 'lucide-react';
import { useSettings, MODULE_CATALOG, INDUSTRY_PRESETS } from '../context/SettingsContext';
import { useLanguage } from '../context/LanguageContext';
import toast from 'react-hot-toast';
import { GoogleGenerativeAI } from '@google/generative-ai';

const ICON_MAP = { Package, ShoppingCart, BookOpen, Users, BarChart3, Clock, Brain };

export default function SubscriptionHub() {
  const { settings, updateSettings } = useSettings();
  const { t } = useLanguage();
  const [selected, setSelected] = useState(new Set(settings.activeModules || []));
  const [showIndustry, setShowIndustry] = useState(false);
  const [businessDesc, setBusinessDesc] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const price = useMemo(() => {
    return MODULE_CATALOG.filter(m => selected.has(m.id)).reduce((s, m) => s + m.price, 0);
  }, [selected]);

  const toggle = (id) => {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const applyPreset = (preset) => {
    setSelected(new Set(preset.modules));
    setShowIndustry(false);
    toast.success(`${preset.icon} ${t(preset.nameKey) || preset.id} preset applied!`);
  };

  const getAIRecommendation = async () => {
    if (!settings.geminiApiKey) {
      toast.error(t('sub.aiNeedKey') || 'Please add your Gemini API key in Settings.');
      return;
    }
    if (!businessDesc.trim()) return;

    setIsAnalyzing(true);
    try {
      const genAI = new GoogleGenerativeAI(settings.geminiApiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      
      const availableModules = MODULE_CATALOG.map(m => m.id).join(', ');
      const prompt = `You are an ERP system expert. A user has a business described as: "${businessDesc}".
Based on this description, recommend the most suitable modules from the following list: [${availableModules}].
Always include 'inventory' and 'reports' if it's a physical product business.
Return ONLY a valid JSON array of strings containing the exact IDs of the recommended modules, e.g., ["inventory", "sales"]. Do not include any other text or markdown formatting.`;

      const result = await model.generateContent(prompt);
      const responseText = result.response.text();
      const cleaned = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      const recommendedModules = JSON.parse(cleaned);
      
      const validModules = recommendedModules.filter(id => MODULE_CATALOG.some(m => m.id === id));
      
      if (validModules.length > 0) {
        setSelected(new Set(validModules));
        setShowIndustry(false);
        setBusinessDesc('');
        toast.success(t('sub.saved') || 'AI recommendation applied!');
      } else {
        toast.error('Could not determine suitable modules.');
      }
    } catch (error) {
      console.error(error);
      toast.error('AI analysis failed. Check your API key.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const saveChanges = () => {
    updateSettings({ activeModules: [...selected] });
    toast.success(t('sub.saved') || 'Subscription updated successfully!');
  };

  const hasChanges = useMemo(() => {
    const current = new Set(settings.activeModules || []);
    if (current.size !== selected.size) return true;
    for (const id of selected) if (!current.has(id)) return true;
    return false;
  }, [selected, settings.activeModules]);

  return (
    <div className="space-y-6 animate-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Crown className="h-6 w-6 text-amber-500" />
            {t('sub.title') || 'Subscription & Modules'}
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {t('sub.subtitle') || 'Choose the modules your business needs. Pay only for what you use.'}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowIndustry(!showIndustry)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-violet-700 bg-violet-100 hover:bg-violet-200 dark:text-violet-300 dark:bg-violet-500/20 dark:hover:bg-violet-500/30 border border-violet-500/20 transition-colors press"
          >
            <Sparkles className="h-4 w-4" />
            {t('sub.recommend') || 'Help Me Choose'}
          </button>
          {hasChanges && (
            <button
              onClick={saveChanges}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-lg shadow-emerald-600/25 transition-all press animate-scale"
            >
              <Check className="h-4 w-4" />
              {t('sub.save') || 'Save Changes'}
            </button>
          )}
        </div>
      </div>

      {/* Industry Presets Panel */}
      {showIndustry && (
        <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/5 to-indigo-500/5 p-5 animate-slide-up">
          <div className="flex items-center gap-2 mb-4">
            <Building2 className="h-5 w-5 text-violet-500" />
            <h3 className="text-sm font-bold text-foreground">{t('sub.whatBusiness') || 'What type of business do you run?'}</h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            {INDUSTRY_PRESETS.map(preset => (
              <button
                key={preset.id}
                onClick={() => applyPreset(preset)}
                className="group flex flex-col items-center gap-2 p-4 rounded-xl border border-border bg-card hover:border-violet-500/40 hover:bg-violet-500/5 hover:shadow-lg hover:shadow-violet-500/10 transition-all press"
              >
                <span className="text-3xl group-hover:scale-110 transition-transform">{preset.icon}</span>
                <span className="text-xs font-semibold text-foreground">{t(preset.nameKey) || preset.id}</span>
                <span className="text-[10px] text-muted-foreground">{preset.modules.length} modules</span>
              </button>
            ))}
          </div>

          <div className="border-t border-border pt-4">
            <div className="flex items-center gap-2 mb-3">
              <Brain className="h-5 w-5 text-indigo-500" />
              <h3 className="text-sm font-bold text-foreground">
                {t('sub.aiRecommendBtn') || 'AI Recommendation'}
              </h3>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                placeholder={t('sub.describeBusiness') || 'Describe your business in a few words...'}
                value={businessDesc}
                onChange={(e) => setBusinessDesc(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                onKeyDown={(e) => e.key === 'Enter' && getAIRecommendation()}
              />
              <button
                onClick={getAIRecommendation}
                disabled={isAnalyzing || !businessDesc.trim()}
                className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {isAnalyzing ? (
                  <span className="animate-pulse">{t('sub.aiAnalyzing') || 'Analyzing...'}</span>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    {t('sub.aiRecommendBtn') || 'AI Recommendation'}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pricing Summary Bar */}
      <div className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 dark:from-slate-800 dark:to-slate-700 text-white border border-white/10 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-white/10 backdrop-blur-sm">
            <CreditCard className="h-5 w-5 text-emerald-400" />
          </div>
          <div>
            <p className="text-xs text-white/60 font-medium">{t('sub.monthlyTotal') || 'Monthly Total'}</p>
            <p className="text-2xl font-black tracking-tight">
              ${price}<span className="text-sm font-medium text-white/50">/mo</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div className="text-right hidden sm:block">
            <p className="text-white/50">{t('sub.activeModules') || 'Active Modules'}</p>
            <p className="text-lg font-bold text-emerald-400">{selected.size} / {MODULE_CATALOG.length}</p>
          </div>
          {selected.size === MODULE_CATALOG.length && (
            <span className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-500/20 text-amber-300 text-[11px] font-bold border border-amber-500/30">
              <Crown className="w-3 h-3" /> Enterprise
            </span>
          )}
        </div>
      </div>

      {/* Module Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {MODULE_CATALOG.map(mod => {
          const isActive = selected.has(mod.id);
          const Icon = ICON_MAP[mod.icon] || Package;
          return (
            <div
              key={mod.id}
              onClick={() => toggle(mod.id)}
              className={`group relative cursor-pointer rounded-2xl border-2 p-5 transition-all duration-300 press ${
                isActive
                  ? 'border-emerald-500/50 bg-emerald-500/5 shadow-lg shadow-emerald-500/10'
                  : 'border-border bg-card hover:border-muted-foreground/30 hover:shadow-md'
              }`}
            >
              {/* Active Badge */}
              <div className={`absolute top-3 right-3 w-6 h-6 rounded-lg flex items-center justify-center transition-all ${
                isActive ? 'bg-emerald-500 shadow-sm shadow-emerald-500/30' : 'bg-muted border border-border'
              }`}>
                {isActive ? <Check className="w-3.5 h-3.5 text-white" /> : null}
              </div>

              {/* Icon */}
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
                style={{ backgroundColor: `${mod.color}15`, color: mod.color }}
              >
                <Icon className="w-6 h-6" />
              </div>

              {/* Info */}
              <h3 className="text-sm font-bold text-foreground mb-1">{t(mod.nameKey) || mod.id}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed mb-4">{t(mod.descKey) || `Manage your ${mod.id} operations.`}</p>

              {/* Price */}
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-black text-foreground">${mod.price}</span>
                <span className="text-xs text-muted-foreground">/mo</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3 pt-2">
        <button
          onClick={() => setSelected(new Set(MODULE_CATALOG.map(m => m.id)))}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-amber-700 bg-amber-100 hover:bg-amber-200 dark:text-amber-300 dark:bg-amber-500/20 dark:hover:bg-amber-500/30 border border-amber-500/20 transition-colors press"
        >
          <Crown className="w-3.5 h-3.5" />
          {t('sub.selectAll') || 'Select All (Enterprise)'}
        </button>
        <button
          onClick={() => setSelected(new Set())}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-red-700 bg-red-100 hover:bg-red-200 dark:text-red-300 dark:bg-red-500/20 dark:hover:bg-red-500/30 border border-red-500/20 transition-colors press"
        >
          <X className="w-3.5 h-3.5" />
          {t('sub.clearAll') || 'Clear All'}
        </button>
      </div>
    </div>
  );
}
