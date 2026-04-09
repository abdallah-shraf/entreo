import React from 'react';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function Unauthorized() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="bg-card w-full max-w-md p-8 rounded-2xl border border-border shadow-lg text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10 mb-6 text-destructive">
          <ShieldAlert className="h-10 w-10" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground mb-3">{t('unauthorized.title')}</h1>
        <p className="text-muted-foreground mb-8">
          {t('unauthorized.message')}
        </p>
        <Link 
          to="/"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-hover transition-colors w-full"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          {t('unauthorized.backToDashboard')}
        </Link>
      </div>
    </div>
  );
}
