import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Sparkles, ArrowRight, Crown } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function UpgradePlan() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <div className="flex items-center justify-center min-h-[70vh] animate-page">
      <div className="text-center max-w-lg mx-auto p-8">
        {/* Glowing Lock Icon */}
        <div className="relative mx-auto w-24 h-24 mb-8">
          <div className="absolute inset-0 bg-gradient-to-br from-violet-500/30 to-indigo-500/30 rounded-3xl blur-xl animate-pulse"></div>
          <div className="relative w-24 h-24 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-violet-500/30">
            <Lock className="w-10 h-10 text-white" />
          </div>
          <div className="absolute -top-2 -right-2 w-8 h-8 bg-amber-400 rounded-xl flex items-center justify-center shadow-lg shadow-amber-400/30 animate-bounce">
            <Crown className="w-4 h-4 text-amber-900" />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-3xl font-black tracking-tight text-foreground mb-3">
          {t('upgrade.title') || 'Upgrade Your Plan'}
        </h1>
        <p className="text-muted-foreground text-sm leading-relaxed max-w-sm mx-auto mb-8">
          {t('upgrade.description') || 'This module is not included in your current subscription. Upgrade your plan to unlock powerful features and grow your business.'}
        </p>

        {/* Feature Pills */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {['AI Powered', 'Real-time Analytics', 'Enterprise Grade'].map(feature => (
            <span key={feature} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-semibold border border-violet-500/20">
              <Sparkles className="w-3 h-3" />
              {feature}
            </span>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => navigate('/settings')}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-xl shadow-violet-600/25 transition-all press group"
          >
            {t('upgrade.managePlan') || 'Manage Subscription'}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 rounded-2xl text-sm font-medium text-foreground border border-border hover:bg-muted transition-colors"
          >
            {t('upgrade.goBack') || 'Back to Dashboard'}
          </button>
        </div>
      </div>
    </div>
  );
}
