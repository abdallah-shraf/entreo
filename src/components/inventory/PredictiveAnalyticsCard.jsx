import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useLanguage } from '../../context/LanguageContext';
import { Brain, TrendingDown, AlertTriangle, Sparkles } from 'lucide-react';

export default function PredictiveAnalyticsCard({ products }) {
  const { t } = useLanguage();

  // Generate 30 days of mock future data for total inventory forecast
  const data = Array.from({ length: 30 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i);
    return {
      name: `${date.getDate()}/${date.getMonth() + 1}`,
      expectedStock: Math.round(Math.max(0, 1500 - (i * 45) + (Math.random() * 100 - 50))),
      criticalThreshold: 300,
    };
  });

  // Calculate items likely to stock out
  const atRiskProducts = products.filter(p => (p.storeStock + p.warehouseStock) < 25).sort((a,b) => (a.storeStock + a.warehouseStock) - (b.storeStock + b.warehouseStock)).slice(0, 3);

  return (
    <div className="bg-gradient-to-br from-card to-secondary/30 border border-border rounded-xl shadow-sm p-6 mb-6 animate-in fade-in duration-500 overflow-hidden relative">
      {/* Decorative gradient blob */}
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="flex flex-col lg:flex-row gap-8 relative z-10">
        
        {/* Left Side: Summary & Warnings */}
        <div className="lg:w-1/3 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3 shadow-[0_0_15px_rgba(var(--color-primary),0.3)] w-max p-2 rounded-xl bg-primary/10 border border-primary/20">
              <Brain className="h-5 w-5 text-primary animate-pulse" />
              <h2 className="text-lg font-bold text-foreground flex items-center gap-1">
                AI Stock Insights
                <Sparkles className="h-3 w-3 text-amber-400" />
              </h2>
            </div>
            <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
              Based on recent sales velocity and seasonal trends, our AI predicts overall inventory will reach <span className="text-red-500 font-semibold">critical threshold</span> in approximately 24 days.
            </p>
          </div>

          <div className="space-y-3 bg-background/50 backdrop-blur-sm p-4 rounded-xl border border-border/50">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-3">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Restock Recommended
            </h3>
            {atRiskProducts.length > 0 ? atRiskProducts.map(p => (
              <div key={p.id} className="flex justify-between items-center bg-card p-2.5 rounded-lg border border-border shadow-sm hover:border-primary/50 transition-colors cursor-default">
                 <div className="flex flex-col">
                   <span className="text-sm font-semibold truncate max-w-[150px]">{p.name}</span>
                   <span className="text-[10px] text-muted-foreground">SKU: {p.sku}</span>
                 </div>
                 <span className="text-xs text-red-500 bg-red-500/10 px-2 py-1 rounded-md flex items-center gap-1 font-bold">
                   <TrendingDown className="h-3 w-3" />
                   {p.storeStock + p.warehouseStock} left
                 </span>
              </div>
            )) : (
              <div className="text-sm text-muted-foreground italic flex items-center justify-center p-4">
                Inventory levels look healthy.
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Chart */}
        <div className="lg:w-2/3 h-[280px] w-full pt-4 lg:pt-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorStock" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorCritical" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#888' }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#888' }} />
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" strokeOpacity={0.1} />
              <Tooltip 
                contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: '#334155', borderRadius: '8px', color: '#fff', backdropFilter: 'blur(4px)' }}
                itemStyle={{ color: '#fff' }}
              />
              <Area type="monotone" dataKey="expectedStock" name="Forecasted Stock" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorStock)" animationDuration={1500} />
              <Area type="step" dataKey="criticalThreshold" name="Safety Minimum" stroke="#ef4444" strokeWidth={1} strokeDasharray="5 5" fillOpacity={1} fill="url(#colorCritical)" animationDuration={1500} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

      </div>
    </div>
  );
}
