import React from 'react';

export default function EmptyState({ icon: Icon, title, description, actionLabel, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center glass rounded-3xl border border-dashed border-primary/30 bg-primary/5 m-2 md:m-4 animate-scale-in">
      <div className="relative mb-6 group">
        <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping opacity-50 duration-1000"></div>
        <div className="relative bg-card border border-primary/20 w-20 h-20 rounded-full flex items-center justify-center shadow-glow transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6">
          <Icon className="w-10 h-10 text-primary" strokeWidth={1.5} />
        </div>
      </div>
      <h3 className="text-xl font-bold text-foreground mb-2 tracking-tight">{title}</h3>
      <p className="text-sm text-muted-foreground max-w-md mb-8 leading-relaxed opacity-80">{description}</p>
      
      {actionLabel && onAction && (
        <button 
          onClick={onAction}
          className="bg-primary text-primary-foreground hover:bg-primary/90 px-6 py-2.5 rounded-xl font-semibold shadow-glow hover:-translate-y-1 transition-all duration-300 hover:shadow-primary/40 active:scale-95 flex items-center gap-2"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
