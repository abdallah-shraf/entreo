import React from 'react';
import { useSettings } from '../context/SettingsContext';

export default function PageLoader() {
  const { settings } = useSettings();

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)] w-full animate-fade-in relative overflow-hidden bg-background">
      <div className="absolute inset-0 bg-grid-slate-900/[0.04] dark:bg-grid-slate-400/[0.05] bg-[bottom_1px_center] z-0"></div>
      
      <div className="relative z-10 flex flex-col items-center">
        {/* Pulsing Logo Sphere */}
        <div className="relative w-24 h-24 mb-8 flex items-center justify-center">
          <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping opacity-75"></div>
          <div className="absolute inset-2 bg-primary/40 rounded-full animate-pulse opacity-50 blur-md"></div>
          <div className="relative z-10 w-16 h-16 bg-card rounded-2xl shadow-glow flex items-center justify-center border border-primary/20 overflow-hidden glass p-3 transform transition-transform animate-float">
            {settings?.logoUrl ? (
               <img src={settings.logoUrl} className="w-full h-full object-contain" alt="Loading" />
            ) : (
               <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
            )}
          </div>
        </div>
        
        {/* Progress Track */}
        <div className="h-1.5 w-48 bg-secondary rounded-full overflow-hidden shadow-inner">
          <div className="h-full bg-primary rounded-full animate-progress-bar origin-left"></div>
        </div>
        <p className="mt-4 text-xs font-semibold text-muted-foreground tracking-widest uppercase opacity-70 animate-pulse">
           Loading Module...
        </p>
      </div>
    </div>
  );
}
