import React from 'react';
import { 
  X, Activity, Award, Calendar, Mail, Phone, MapPin, 
  ShoppingBag, DollarSign, TrendingUp, AlertTriangle 
} from 'lucide-react';
import { cn } from '../Sidebar';

export default function CustomerProfileModal({ customer, onClose }) {
  if (!customer) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
        
        {/* Header Banner */}
        <div className="relative bg-gradient-to-r from-primary/80 to-primary h-24 shrink-0">
          <button 
            onClick={onClose} 
            className="absolute top-4 right-4 rtl:auto rtl:left-4 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-black/20 text-white hover:bg-black/40 transition-colors backdrop-blur-sm"
          >
            <X size={18} />
          </button>
        </div>
        
        <div className="px-6 pb-6 pt-0 relative flex-1 overflow-y-auto">
          {/* Profile Avatar & Basic Info */}
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-end -mt-12 mb-6">
            <div className="w-24 h-24 rounded-2xl bg-card border-4 border-card flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/10 text-primary font-bold text-4xl shadow-md shrink-0">
              {customer.name.charAt(0)}
            </div>
            <div className="flex-1 pb-1">
              <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                {customer.name}
                {customer.totalSpent > 1000 && <span className="bg-amber-100 text-amber-700 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider border border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800">VIP</span>}
              </h2>
              <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-muted-foreground font-medium">
                <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {customer.email || 'N/A'}</span>
                <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {customer.phone || 'N/A'}</span>
              </div>
            </div>
          </div>

          {/* CRM Key Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            <div className="bg-secondary/50 p-3 rounded-xl border border-border">
              <p className="text-xs text-muted-foreground font-semibold mb-1 flex items-center gap-1.5"><DollarSign className="w-3.5 h-3.5 text-green-500" /> Lifetime Value</p>
              <p className="text-xl font-bold text-foreground">${customer.totalSpent?.toLocaleString() || 0}</p>
            </div>
            <div className="bg-secondary/50 p-3 rounded-xl border border-border">
              <p className="text-xs text-muted-foreground font-semibold mb-1 flex items-center gap-1.5"><ShoppingBag className="w-3.5 h-3.5 text-blue-500" /> Total Orders</p>
              <p className="text-xl font-bold text-foreground">{customer.totalPurchases || 0}</p>
            </div>
            <div className="bg-secondary/50 p-3 rounded-xl border border-border">
              <p className="text-xs text-muted-foreground font-semibold mb-1 flex items-center gap-1.5"><Award className="w-3.5 h-3.5 text-amber-500" /> Loyalty Pts</p>
              <p className="text-xl font-bold text-foreground">{Math.floor((customer.totalSpent || 0) / 10)}</p>
            </div>
            <div className="bg-secondary/50 p-3 rounded-xl border border-border">
              <p className="text-xs text-muted-foreground font-semibold mb-1 flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-purple-500" /> Joined</p>
              <p className="text-sm font-bold text-foreground mt-1.5">{customer.joinDate || '2026-01-01'}</p>
            </div>
          </div>

          {/* Behavior Analysis */}
          <div className="space-y-4">
            <h3 className="font-bold text-foreground flex items-center gap-2 border-b border-border pb-2">
              <Activity className="w-4 h-4 text-primary" /> Purchase Analytics
            </h3>
            
            <div className="grid sm:grid-cols-2 gap-4">
              {/* Top Categories */}
              <div className="p-4 rounded-xl border border-border bg-card shadow-sm">
                <p className="text-sm font-bold text-foreground mb-3 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-muted-foreground" /> Favorite Categories</p>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs mb-1"><span className="font-medium">Electronics</span><span className="text-muted-foreground">65%</span></div>
                    <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden"><div className="h-full bg-primary rounded-full" style={{ width: '65%' }}></div></div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1"><span className="font-medium">Accessories</span><span className="text-muted-foreground">25%</span></div>
                    <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden"><div className="h-full bg-blue-500 rounded-full" style={{ width: '25%' }}></div></div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1"><span className="font-medium">Software</span><span className="text-muted-foreground">10%</span></div>
                    <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden"><div className="h-full bg-amber-500 rounded-full" style={{ width: '10%' }}></div></div>
                  </div>
                </div>
              </div>

              {/* Address & Status Info */}
              <div className="p-4 rounded-xl border border-border bg-card shadow-sm flex flex-col justify-between space-y-4">
                <div>
                  <p className="text-xs uppercase tracking-wider font-bold text-muted-foreground mb-1">Shipping Address</p>
                  <p className="text-sm text-foreground flex items-start gap-2 font-medium">
                    <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    {customer.address || 'No address provided'}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider font-bold text-muted-foreground mb-1">Account Status</p>
                  <p className="text-sm">
                    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold border", customer.status === 'Active' ? "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:border-green-800 dark:text-green-400" : "bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300")}>
                      {customer.status === 'Active' ? '🟢 Active & Eligible' : '⚫ Inactive'}
                    </span>
                  </p>
                  {customer.totalPurchases === 0 && (
                      <div className="mt-3 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                        <p className="text-xs text-red-600 dark:text-red-400 font-bold flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" /> High Churn Risk Detected
                        </p>
                        <p className="text-[10px] text-red-500/80 mt-1 leading-tight">This customer has not made any purchases yet. Consider sending a welcome discount via WhatsApp.</p>
                      </div>
                  )}
                  {customer.totalSpent > 1000 && (
                      <div className="mt-3 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                        <p className="text-xs text-amber-600 dark:text-amber-400 font-bold flex items-center gap-1">
                          <Award className="w-3.5 h-3.5" /> VIP Status Recognized
                        </p>
                        <p className="text-[10px] text-amber-500/80 mt-1 leading-tight">Customer belongs to the top percentile of spenders. Retain strictly.</p>
                      </div>
                  )}
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
