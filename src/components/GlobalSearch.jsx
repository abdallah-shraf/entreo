import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Package, UserCheck, Truck, FileText, ArrowRight, Command, BarChart3 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const { t } = useLanguage();

  const searchData = [
    { type: t('search.types.product'), name: 'Wireless Headphones', detail: 'SKU: AUDIO-001 · $99.99', href: '/inventory', icon: Package },
    { type: t('search.types.product'), name: 'Mechanical Keyboard', detail: 'SKU: COMP-042 · $129.50', href: '/inventory', icon: Package },
    { type: t('search.types.product'), name: 'Coffee Beans (1kg)', detail: 'SKU: FOOD-088 · $24.99', href: '/inventory', icon: Package },
    { type: t('search.types.product'), name: 'HD Monitor 27"', detail: 'SKU: COMP-055 · $199.99', href: '/inventory', icon: Package },
    { type: t('search.types.product'), name: 'Ergonomic Chair', detail: 'SKU: FURN-109 · $249.00', href: '/inventory', icon: Package },
    { type: t('search.types.product'), name: 'Gaming Mouse', detail: 'SKU: COMP-067 · $59.99', href: '/inventory', icon: Package },
    { type: t('search.types.product'), name: 'Running Shoes', detail: 'SKU: SPRT-033 · $89.99', href: '/inventory', icon: Package },
    { type: t('search.types.product'), name: 'Cotton T-Shirt', detail: 'SKU: CLTH-015 · $19.99', href: '/inventory', icon: Package },
  
    { type: t('search.types.customer'), name: 'Cairo Tech Hub', detail: 'info@cairotechhub.com · 15 orders', href: '/customers', icon: UserCheck },
    { type: t('search.types.customer'), name: 'Al-Nour Market', detail: 'procurement@alnour.com · 42 orders', href: '/customers', icon: UserCheck },
    { type: t('search.types.customer'), name: 'Smart Home Egypt', detail: 'buy@smarthome.eg · 23 orders', href: '/customers', icon: UserCheck },
    { type: t('search.types.customer'), name: 'Delta Office Solutions', detail: 'orders@deltaoffice.eg · 8 orders', href: '/customers', icon: UserCheck },
    { type: t('search.types.customer'), name: 'Express Logistics', detail: 'ops@expresslog.eg · 31 orders', href: '/customers', icon: UserCheck },
  
    { type: t('search.types.supplier'), name: 'TechParts Global', detail: 'techparts.global · Components', href: '/suppliers', icon: Truck },
    { type: t('search.types.supplier'), name: 'FurniCraft Co.', detail: 'furnicraft.com · Furniture', href: '/suppliers', icon: Truck },
    { type: t('search.types.supplier'), name: 'FreshGoods Import', detail: 'freshgoods.eg · Food & Beverage', href: '/suppliers', icon: Truck },
    { type: t('search.types.supplier'), name: 'SportGear Ltd.', detail: 'sportgear.com · Sports', href: '/suppliers', icon: Truck },
  
    { type: t('search.types.invoice'), name: 'INV-2026-001', detail: 'Cairo Tech Hub · $1,647.40 · Paid', href: '/invoices', icon: FileText },
    { type: t('search.types.invoice'), name: 'INV-2026-002', detail: 'Al-Nour Market · $499.80 · Pending', href: '/invoices', icon: FileText },
    { type: t('search.types.invoice'), name: 'INV-2026-003', detail: 'Smart Home Egypt · $809.91 · Paid', href: '/invoices', icon: FileText },
    { type: t('search.types.invoice'), name: 'INV-2026-004', detail: 'Delta Office Solutions · $996.00 · Overdue', href: '/invoices', icon: FileText },
  
    { type: t('search.types.report'), name: 'Revenue & Profit Report', detail: 'Monthly performance · Revenue trends', href: '/reports', icon: BarChart3 },
    { type: t('search.types.report'), name: 'Sales Analytics', detail: 'Daily orders · Top selling products', href: '/reports', icon: BarChart3 },
    { type: t('search.types.report'), name: 'Sales by Channel', detail: 'In-Store · Online · Wholesale · Phone', href: '/reports', icon: BarChart3 },
  ];

  const typeColor = {
    [t('search.types.product')]: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    [t('search.types.customer')]: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
    [t('search.types.supplier')]: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    [t('search.types.invoice')]: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    [t('search.types.report')]: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  };

  const results = query.length >= 1
    ? searchData.filter(item =>
        item.name.toLowerCase().includes(query.toLowerCase()) ||
        item.detail.toLowerCase().includes(query.toLowerCase()) ||
        item.type?.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 8)
    : [];

  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setOpen(prev => !prev);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setQuery('');
      setSelectedIdx(0);
    }
  }, [open]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx(prev => Math.min(prev + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx(prev => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter' && results[selectedIdx]) {
      navigate(results[selectedIdx].href);
      setOpen(false);
    }
  }, [results, selectedIdx, navigate]);

  useEffect(() => setSelectedIdx(0), [query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] animate-fade">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setOpen(false)} />

      {/* Palette */}
      <div className="relative w-full max-w-lg mx-4 bg-card border border-border rounded-2xl shadow-2xl shadow-black/20 overflow-hidden animate-scale" style={{ transformOrigin: 'top center' }}>
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
          <Search className="h-5 w-5 text-muted-foreground shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t('search.placeholder')}
            className="flex-1 bg-transparent text-foreground placeholder-muted-foreground text-sm outline-none"
          />
          <kbd className="hidden sm:inline-flex items-center gap-1 text-[10px] font-mono text-muted-foreground bg-secondary border border-border rounded px-1.5 py-0.5">
            ESC
          </kbd>
        </div>

        {/* Results */}
        {query.length >= 1 && (
          <div className="max-h-80 overflow-y-auto p-2">
            {results.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
                <Search className="h-8 w-8 mb-2 opacity-30" />
                <p className="text-sm">{t('search.noResults')} "{query}"</p>
              </div>
            ) : (
              results.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <button
                    key={`${item.type}-${item.name}`}
                    onClick={() => { navigate(item.href); setOpen(false); }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${
                      idx === selectedIdx ? 'bg-primary/10 border border-primary/20' : 'hover:bg-secondary border border-transparent'
                    }`}
                  >
                    <div className={`p-2 rounded-lg shrink-0 flex items-center justify-center ${typeColor[item.type] || 'bg-gray-100 dark:bg-gray-800'}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{item.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{item.detail}</p>
                    </div>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${typeColor[item.type] || 'bg-gray-100 text-gray-500'}`}>
                      {item.type}
                    </span>
                    {idx === selectedIdx && <ArrowRight className="h-3.5 w-3.5 text-primary shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        )}

        {/* Hints */}
        {query.length === 0 && (
          <div className="p-4 space-y-3">
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{t('search.trySearching')}</p>
            <div className="flex flex-wrap gap-2">
              {['Headphones', 'Cairo Tech', 'INV-2026', 'TechParts', 'Monitor'].map(hint => (
                <button key={hint} onClick={() => setQuery(hint)}
                  className="text-xs bg-secondary text-muted-foreground px-3 py-1.5 rounded-full hover:bg-primary/10 hover:text-primary transition-colors border border-border"
                >
                  {hint}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between px-4 py-2 border-t border-border bg-secondary/30 text-[10px] text-muted-foreground">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1"><kbd className="bg-secondary border border-border rounded px-1 py-0.5 font-mono">↑↓</kbd> {t('search.navigate')}</span>
            <span className="flex items-center gap-1"><kbd className="bg-secondary border border-border rounded px-1 py-0.5 font-mono">↵</kbd> {t('search.open')}</span>
          </div>
          <span className="flex items-center gap-1"><kbd className="bg-secondary border border-border rounded px-1 py-0.5 font-mono">ESC</kbd> {t('search.close')}</span>
        </div>
      </div>
    </div>
  );
}
