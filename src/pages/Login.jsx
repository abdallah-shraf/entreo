import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { LayoutDashboard, Lock, Mail, Loader2, AlertCircle, ArrowRight } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await login(email, password);
      setTimeout(() => navigate(from, { replace: true }), 300);
    } catch (err) {
      setError(err.message);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex relative overflow-hidden">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-[45%] relative items-center justify-center p-12 overflow-hidden" 
        style={{ background: 'linear-gradient(135deg, #064e3b 0%, #065f46 40%, #047857 100%)' }}
      >
        {/* Decorative blobs */}
        <div className="login-bg-blob" style={{ width: 300, height: 300, top: '-5%', left: '-8%', background: 'rgba(16,185,129,0.15)' }}></div>
        <div className="login-bg-blob" style={{ width: 200, height: 200, bottom: '10%', right: '-5%', background: 'rgba(245,158,11,0.1)', animationDelay: '2s' }}></div>
        <div className="login-bg-blob" style={{ width: 150, height: 150, top: '50%', left: '60%', background: 'rgba(16,185,129,0.1)', animationDelay: '4s' }}></div>

        <div className="relative z-10 text-center max-w-md animate-page">
          <div className="inline-flex p-4 rounded-3xl bg-white/10 backdrop-blur-sm border border-white/10 mb-8 animate-float">
            <LayoutDashboard size={56} className="text-emerald-300" />
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight mb-4">
            ERP <span className="text-emerald-300">System</span>
          </h1>
          <p className="text-emerald-200/80 text-lg leading-relaxed">
            {t('login.systemDesc')}
          </p>
          
          {/* Feature pills */}
          <div className="flex flex-wrap justify-center gap-2 mt-8">
            {[t('login.features.analytics'), t('login.features.rbac'), t('login.features.pos'), t('login.features.audit')].map((f, i) => (
              <span key={f} className="px-3 py-1.5 rounded-full text-xs font-semibold text-emerald-200 border border-emerald-500/30 bg-emerald-500/10 animate-scale" style={{ animationDelay: `${0.3 + i * 0.1}s` }}>
                {f}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex flex-col justify-center px-6 sm:px-12 lg:px-16 bg-background relative">
        {/* Mobile logo */}
        <div className="lg:hidden flex justify-center mb-8">
          <div className="bg-emerald-500 text-white p-3 rounded-2xl shadow-lg shadow-emerald-500/30 animate-float">
            <LayoutDashboard size={36} />
          </div>
        </div>

        <div className="mx-auto w-full max-w-[400px] animate-slide-up">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">{t('login.welcomeBack')}</h2>
          <p className="text-muted-foreground mt-1 text-sm">{t('login.signInToContinue')}</p>

          {/* Demo accounts */}
          <div className="mt-5 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
            <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider mb-2">{t('login.demoAccounts')}</p>
            <div className="space-y-1 text-xs text-emerald-600 dark:text-emerald-300">
              <div className="flex gap-2"><span className="font-mono font-bold">admin@erp.com</span><span className="text-emerald-400">· {t('login.fullAccess')}</span></div>
              <div className="flex gap-2"><span className="font-mono font-bold">sales@erp.com</span><span className="text-emerald-400">· {t('login.salesOnly')}</span></div>
              <div className="flex gap-2"><span className="font-mono font-bold">inventory@erp.com</span><span className="text-emerald-400">· {t('login.inventoryOnly')}</span></div>
            </div>
            <p className="text-[10px] text-emerald-500 mt-2">{t('login.password')}: <span className="font-mono font-bold">password123</span></p>
          </div>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            {error && (
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 animate-scale">
                <AlertCircle className="h-4 w-4 text-red-500 shrink-0" />
                <p className="text-sm text-red-600 dark:text-red-400 font-medium">{error}</p>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5 uppercase tracking-wider">{t('settings.email')}</label>
              <div className="relative group">
                <Mail className="absolute rtl:right-3.5 ltr:left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <input
                  type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                  className="w-full ltr:pl-10 rtl:pr-10 ltr:pr-4 rtl:pl-4 py-2.5 rounded-xl border border-border bg-card text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all outline-none hover:border-primary/40"
                  placeholder="admin@erp.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5 uppercase tracking-wider">{t('login.password')}</label>
              <div className="relative group">
                <Lock className="absolute rtl:right-3.5 ltr:left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <input
                  type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full ltr:pl-10 rtl:pr-10 ltr:pr-4 rtl:pl-4 py-2.5 rounded-xl border border-border bg-card text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all outline-none hover:border-primary/40"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="h-3.5 w-3.5 text-primary rounded border-border focus:ring-primary bg-card" />
                <span className="text-muted-foreground text-xs">{t('login.rememberMe')}</span>
              </label>
              <a href="#" className="text-xs font-medium text-primary hover:underline">{t('login.forgotPassword')}</a>
            </div>

            <button
              type="submit" disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-600/25 hover:shadow-emerald-600/40 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300 press"
            >
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <>{t('login.signIn')} <ArrowRight className="h-4 w-4 rtl:rotate-180" /></>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
