import React, { useState, useMemo } from 'react';
import {
  BookOpen, Scale, FileSpreadsheet, PieChart, Plus, X, Search,
  ArrowUpRight, ArrowDownRight, ChevronDown, CheckCircle2, AlertTriangle,
  TrendingUp, TrendingDown, Download, Building2, Landmark, Wallet,
  DollarSign, Receipt, Filter, Eye, BarChart3, Brain, Zap, Activity
} from 'lucide-react';
import { useAccounting } from '../context/AccountingContext';
import { useLanguage } from '../context/LanguageContext';
import toast from 'react-hot-toast';

const TABS = [
  { id: 'ledger',   icon: BookOpen,       labelKey: 'accounting.generalLedger' },
  { id: 'accounts', icon: Landmark,       labelKey: 'accounting.chartOfAccounts' },
  { id: 'journal',  icon: FileSpreadsheet, labelKey: 'accounting.journalEntries' },
  { id: 'trial',    icon: Scale,          labelKey: 'accounting.trialBalance' },
  { id: 'balance',  icon: PieChart,       labelKey: 'accounting.balanceSheet' },
  { id: 'income',   icon: BarChart3,      labelKey: 'accounting.incomeStatement' },
  { id: 'ai',       icon: Brain,          labelKey: 'accounting.aiInsights' },
];

const ACCOUNT_TYPES = ['Asset', 'Liability', 'Equity', 'Revenue', 'Expense'];
const TYPE_COLORS = {
  Asset:     { bg: 'bg-blue-500/10',   text: 'text-blue-600   dark:text-blue-400',   ring: 'ring-blue-500/20' },
  Liability: { bg: 'bg-amber-500/10',  text: 'text-amber-600  dark:text-amber-400',  ring: 'ring-amber-500/20' },
  Equity:    { bg: 'bg-violet-500/10', text: 'text-violet-600 dark:text-violet-400', ring: 'ring-violet-500/20' },
  Revenue:   { bg: 'bg-emerald-500/10', text: 'text-emerald-600 dark:text-emerald-400', ring: 'ring-emerald-500/20' },
  Expense:   { bg: 'bg-red-500/10',    text: 'text-red-600    dark:text-red-400',    ring: 'ring-red-500/20' },
};

const fmt = (n) => {
  if (n === 0) return '—';
  return `$${Math.abs(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export default function Accounting() {
  const {
    accounts, addAccount,
    journalEntries, addJournalEntry,
    generalLedger, trialBalance, balanceSheet, incomeStatement,
    aiInsights,
  } = useAccounting();
  const { t, isRTL } = useLanguage();

  const [activeTab, setActiveTab] = useState('ledger');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [showNewAccountModal, setShowNewAccountModal] = useState(false);
  const [showNewJournalModal, setShowNewJournalModal] = useState(false);
  const [expandedAccount, setExpandedAccount] = useState(null);

  // ── New Account Form ──
  const [newAccount, setNewAccount] = useState({ code: '', name: '', nameAr: '', type: 'Asset', normalBalance: 'debit' });

  // ── New Journal Entry Form ──
  const [newJE, setNewJE] = useState({
    date: new Date().toISOString().split('T')[0],
    description: '',
    descriptionAr: '',
    lines: [
      { accountCode: '', type: 'debit', amount: '' },
      { accountCode: '', type: 'credit', amount: '' },
    ],
  });

  // ── Statistics ──
  const stats = useMemo(() => {
    const totalAssets = balanceSheet.totalAssets;
    const totalLiabilities = balanceSheet.totalLiabilities;
    const netIncome = incomeStatement.netIncome;
    const entryCount = journalEntries.length;
    return [
      { label: t('accounting.totalAssets'),      value: fmt(totalAssets),      icon: Building2,   color: '#3b82f6', change: `${accounts.filter(a => a.type === 'Asset').length} ${t('accounting.accountsCount')}` },
      { label: t('accounting.totalLiabilities'), value: fmt(totalLiabilities), icon: Wallet,      color: '#f59e0b', change: `${accounts.filter(a => a.type === 'Liability').length} ${t('accounting.accountsCount')}` },
      { label: t('accounting.netIncome'),        value: fmt(netIncome),        icon: netIncome >= 0 ? TrendingUp : TrendingDown, color: netIncome >= 0 ? '#10b981' : '#ef4444', change: netIncome >= 0 ? t('accounting.profit') : t('accounting.loss') },
      { label: t('accounting.entries'),          value: entryCount,            icon: Receipt,     color: '#8b5cf6', change: t('accounting.totalRecorded') },
    ];
  }, [balanceSheet, incomeStatement, journalEntries, accounts, t]);

  // ── Handlers ──
  const handleAddAccount = (e) => {
    e.preventDefault();
    if (accounts.find(a => a.code === newAccount.code)) {
      toast.error(t('accounting.duplicateCode'));
      return;
    }
    addAccount({ ...newAccount, parent: null });
    setShowNewAccountModal(false);
    setNewAccount({ code: '', name: '', nameAr: '', type: 'Asset', normalBalance: 'debit' });
    toast.success(t('accounting.accountAdded'));
  };

  const handleAddJE = (e) => {
    e.preventDefault();
    const parsedLines = newJE.lines
      .filter(l => l.accountCode && l.amount)
      .map(l => ({ ...l, amount: Number(l.amount) }));

    if (parsedLines.length < 2) {
      toast.error(t('accounting.minTwoLines'));
      return;
    }

    const success = addJournalEntry({
      date: newJE.date,
      description: newJE.description,
      descriptionAr: newJE.descriptionAr,
      source: 'manual',
      lines: parsedLines,
    });

    if (success) {
      toast.success(t('accounting.entryAdded'));
      setShowNewJournalModal(false);
      setNewJE({
        date: new Date().toISOString().split('T')[0],
        description: '',
        descriptionAr: '',
        lines: [
          { accountCode: '', type: 'debit', amount: '' },
          { accountCode: '', type: 'credit', amount: '' },
        ],
      });
    } else {
      toast.error(t('accounting.notBalanced'));
    }
  };

  const addJELine = () => {
    setNewJE(prev => ({
      ...prev,
      lines: [...prev.lines, { accountCode: '', type: 'debit', amount: '' }],
    }));
  };

  const updateJELine = (idx, field, value) => {
    setNewJE(prev => ({
      ...prev,
      lines: prev.lines.map((l, i) => i === idx ? { ...l, [field]: value } : l),
    }));
  };

  const removeJELine = (idx) => {
    setNewJE(prev => ({
      ...prev,
      lines: prev.lines.filter((_, i) => i !== idx),
    }));
  };

  // Computed totals for journal form
  const jeDebits  = newJE.lines.filter(l => l.type === 'debit' && l.amount).reduce((s, l) => s + Number(l.amount), 0);
  const jeCredits = newJE.lines.filter(l => l.type === 'credit' && l.amount).reduce((s, l) => s + Number(l.amount), 0);
  const jeBalanced = Math.abs(jeDebits - jeCredits) < 0.01 && jeDebits > 0;

  // ── Filtered Accounts ──
  const filteredAccounts = accounts.filter(acc => {
    const matchSearch = acc.name.toLowerCase().includes(search.toLowerCase()) ||
                        acc.nameAr.includes(search) ||
                        acc.code.includes(search);
    const matchType = typeFilter === 'All' || acc.type === typeFilter;
    return matchSearch && matchType;
  });

  // ── Filtered Journal Entries ──
  const filteredJournals = journalEntries
    .filter(je => je.description.toLowerCase().includes(search.toLowerCase()) || je.id.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date));

  // ── Export CSV ──
  const exportTrialBalance = () => {
    const headers = 'Account Code,Account Name,Debit,Credit\n';
    const rows = trialBalance.rows.map(r => `${r.account.code},"${r.account.name}",${r.debit || ''},${r.credit || ''}`).join('\n');
    const totals = `\nTotal,,${trialBalance.totalDebits},${trialBalance.totalCredits}`;
    const blob = new Blob([headers + rows + totals], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'trial_balance.csv';
    a.click();
    toast.success(t('accounting.exported'));
  };

  return (
    <div className="space-y-6 animate-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{t('accounting.title')}</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{t('accounting.subtitle')}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={exportTrialBalance} className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium border border-border text-foreground hover:bg-muted transition-colors press">
            <Download className="h-4 w-4" />
            {t('common.export')}
          </button>
          <button onClick={() => setShowNewJournalModal(true)} className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium border border-border text-foreground hover:bg-muted transition-colors press">
            <FileSpreadsheet className="h-4 w-4" />
            {t('accounting.newEntry')}
          </button>
          <button onClick={() => setShowNewAccountModal(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-600/25 transition-all press">
            <Plus className="h-4 w-4" />
            {t('accounting.newAccount')}
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 stagger">
        {stats.map(s => (
          <div key={s.label} className="p-4 rounded-2xl bg-card border border-border lift relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[3px] rounded-t-2xl opacity-60" style={{ background: s.color }}></div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">{s.label}</span>
              <div className="p-1.5 rounded-lg" style={{ backgroundColor: `${s.color}15`, color: s.color }}>
                <s.icon className="h-3.5 w-3.5" />
              </div>
            </div>
            <span className="text-2xl font-bold tracking-tight text-foreground mt-2 block">{s.value}</span>
            <span className="text-[11px] font-semibold mt-1 block" style={{ color: s.color }}>{s.change}</span>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-muted/50 rounded-2xl border border-border overflow-x-auto no-scrollbar">
        {TABS.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                isActive
                  ? 'bg-card text-foreground shadow-sm border border-border'
                  : 'text-muted-foreground hover:text-foreground hover:bg-card/50'
              }`}
            >
              <Icon className={`h-4 w-4 ${isActive ? 'text-indigo-500' : ''}`} />
              {t(tab.labelKey)}
            </button>
          );
        })}
      </div>

      {/* Search & Filter Bar (for accounts/journal tabs) */}
      {(activeTab === 'accounts' || activeTab === 'journal' || activeTab === 'ledger') && (
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <div className="relative flex-1 max-w-md group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-border bg-card text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all outline-none"
              placeholder={t('accounting.searchPlaceholder')}
            />
          </div>
          {activeTab === 'accounts' && (
            <div className="relative">
              <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
                className="appearance-none pl-3 pr-8 py-2 rounded-xl border border-border bg-card text-sm font-medium text-foreground cursor-pointer focus:ring-2 focus:ring-primary/30 outline-none">
                <option value="All">{t('common.all')}</option>
                {ACCOUNT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════ TAB: General Ledger ═══════════════════ */}
      {activeTab === 'ledger' && (
        <div className="space-y-3 auto-slide-up">
          {accounts.filter(acc => {
            const le = generalLedger[acc.code];
            if (!le || le.entries.length === 0) return false;
            const matchSearch = acc.name.toLowerCase().includes(search.toLowerCase()) ||
                                acc.nameAr.includes(search) || acc.code.includes(search);
            return matchSearch;
          }).map(acc => {
            const le = generalLedger[acc.code];
            const isExpanded = expandedAccount === acc.code;
            const tc = TYPE_COLORS[acc.type];
            return (
              <div key={acc.code} className="rounded-2xl border border-border bg-card overflow-hidden lift">
                <button
                  onClick={() => setExpandedAccount(isExpanded ? null : acc.code)}
                  className="w-full flex items-center justify-between p-4 hover:bg-muted/30 transition-colors text-left rtl:text-right"
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${tc.bg} ${tc.text}`}>
                      <BookOpen className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-muted-foreground">{acc.code}</span>
                        <span className="font-semibold text-foreground text-sm">{isRTL ? acc.nameAr : acc.name}</span>
                      </div>
                      <span className={`text-[11px] font-medium ${tc.text}`}>{acc.type}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right rtl:text-left">
                      <span className={`text-lg font-bold ${le.balance >= 0 ? 'text-foreground' : 'text-red-500'}`}>
                        {fmt(le.balance)}
                      </span>
                      <span className="block text-[10px] text-muted-foreground">{le.entries.length} {t('accounting.transactions')}</span>
                    </div>
                    <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-border bg-muted/10 animate-slide-up">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-muted/30 border-b border-border">
                          <th className="text-left rtl:text-right px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('invoices.date')}</th>
                          <th className="text-left rtl:text-right px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('finance.description')}</th>
                          <th className="text-right rtl:text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('accounting.debit')}</th>
                          <th className="text-right rtl:text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('accounting.credit')}</th>
                          <th className="text-right rtl:text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('accounting.balance')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {le.entries.map((entry, i) => (
                          <tr key={i} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                            <td className="px-4 py-2.5 text-muted-foreground whitespace-nowrap">{entry.date}</td>
                            <td className="px-4 py-2.5 text-foreground font-medium">{isRTL ? (entry.descriptionAr || entry.description) : entry.description}</td>
                            <td className="px-4 py-2.5 text-right rtl:text-left font-medium text-blue-600 dark:text-blue-400">
                              {entry.type === 'debit' ? fmt(entry.amount) : ''}
                            </td>
                            <td className="px-4 py-2.5 text-right rtl:text-left font-medium text-rose-600 dark:text-rose-400">
                              {entry.type === 'credit' ? fmt(entry.amount) : ''}
                            </td>
                            <td className="px-4 py-2.5 text-right rtl:text-left font-bold text-foreground">{fmt(entry.runningBalance)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ═══════════════════ TAB: Chart of Accounts ═══════════════════ */}
      {activeTab === 'accounts' && (
        <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm auto-slide-up">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/50 border-b border-border">
                  <th className="text-left rtl:text-right px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">{t('accounting.code')}</th>
                  <th className="text-left rtl:text-right px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">{t('accounting.accountName')}</th>
                  <th className="text-left rtl:text-right px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider hidden md:table-cell">{t('accounting.type')}</th>
                  <th className="text-left rtl:text-right px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider hidden lg:table-cell">{t('accounting.normalBal')}</th>
                  <th className="text-right rtl:text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">{t('accounting.currentBalance')}</th>
                </tr>
              </thead>
              <tbody>
                {filteredAccounts.map(acc => {
                  const tc = TYPE_COLORS[acc.type];
                  const bal = generalLedger[acc.code]?.balance || 0;
                  return (
                    <tr key={acc.code} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3">
                        <span className="font-mono text-sm font-semibold text-indigo-600 dark:text-indigo-400">{acc.code}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div>
                          <span className="font-medium text-foreground">{isRTL ? acc.nameAr : acc.name}</span>
                          {isRTL && <span className="block text-xs text-muted-foreground">{acc.name}</span>}
                          {!isRTL && acc.nameAr && <span className="block text-xs text-muted-foreground">{acc.nameAr}</span>}
                        </div>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wide ${tc.bg} ${tc.text} ring-1 ${tc.ring}`}>
                          {acc.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell">
                        <span className="text-muted-foreground text-xs font-medium capitalize">{acc.normalBalance}</span>
                      </td>
                      <td className={`px-4 py-3 text-right rtl:text-left font-bold ${bal > 0 ? 'text-foreground' : bal < 0 ? 'text-red-500' : 'text-muted-foreground'}`}>
                        {fmt(bal)}
                      </td>
                    </tr>
                  );
                })}
                {filteredAccounts.length === 0 && (
                  <tr><td colSpan={5} className="text-center py-12 text-muted-foreground">{t('common.noResults')}</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-border bg-muted/30 text-xs text-muted-foreground">
            {t('common.showing')} {filteredAccounts.length} {t('common.of')} {accounts.length} {t('accounting.accountsCount')}
          </div>
        </div>
      )}

      {/* ═══════════════════ TAB: Journal Entries ═══════════════════ */}
      {activeTab === 'journal' && (
        <div className="space-y-3 auto-slide-up">
          {filteredJournals.map(je => {
            const totalDebit = je.lines.filter(l => l.type === 'debit').reduce((s, l) => s + l.amount, 0);
            return (
              <div key={je.id} className="rounded-2xl border border-border bg-card overflow-hidden lift">
                <div className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${je.source === 'manual' ? 'bg-indigo-500/10 text-indigo-600' : 'bg-emerald-500/10 text-emerald-600'}`}>
                      <FileSpreadsheet className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-muted-foreground">{je.id}</span>
                        <span className="text-xs text-muted-foreground">•</span>
                        <span className="text-xs text-muted-foreground">{je.date}</span>
                      </div>
                      <p className="font-medium text-foreground text-sm mt-0.5">{isRTL ? (je.descriptionAr || je.description) : je.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wide ${
                      je.source === 'manual' 
                        ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 ring-1 ring-indigo-500/20' 
                        : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-1 ring-emerald-500/20'
                    }`}>
                      {je.source === 'manual' ? t('accounting.manual') : t('accounting.auto')}
                    </span>
                    <span className="font-bold text-foreground">{fmt(totalDebit)}</span>
                  </div>
                </div>
                <div className="border-t border-border">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-muted/30">
                        <th className="text-left rtl:text-right px-4 py-2 text-xs font-semibold text-muted-foreground uppercase">{t('accounting.account')}</th>
                        <th className="text-right rtl:text-left px-4 py-2 text-xs font-semibold text-muted-foreground uppercase">{t('accounting.debit')}</th>
                        <th className="text-right rtl:text-left px-4 py-2 text-xs font-semibold text-muted-foreground uppercase">{t('accounting.credit')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {je.lines.map((line, i) => {
                        const acc = accounts.find(a => a.code === line.accountCode);
                        return (
                          <tr key={i} className="border-t border-border/30">
                            <td className="px-4 py-2">
                              <span className="font-mono text-xs text-muted-foreground mr-2 rtl:ml-2 rtl:mr-0">{line.accountCode}</span>
                              <span className={`text-foreground font-medium ${line.type === 'credit' ? 'pl-6 rtl:pr-6 rtl:pl-0' : ''}`}>
                                {acc ? (isRTL ? acc.nameAr : acc.name) : line.accountCode}
                              </span>
                            </td>
                            <td className="px-4 py-2 text-right rtl:text-left font-medium text-blue-600 dark:text-blue-400">
                              {line.type === 'debit' ? fmt(line.amount) : ''}
                            </td>
                            <td className="px-4 py-2 text-right rtl:text-left font-medium text-rose-600 dark:text-rose-400">
                              {line.type === 'credit' ? fmt(line.amount) : ''}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
          {filteredJournals.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">{t('accounting.noEntries')}</div>
          )}
        </div>
      )}

      {/* ═══════════════════ TAB: Trial Balance ═══════════════════ */}
      {activeTab === 'trial' && (
        <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm auto-slide-up">
          {/* Balance indicator */}
          <div className={`px-4 py-3 flex items-center gap-2 border-b border-border ${trialBalance.isBalanced ? 'bg-emerald-500/5' : 'bg-red-500/5'}`}>
            {trialBalance.isBalanced ? (
              <><CheckCircle2 className="h-4 w-4 text-emerald-600" /> <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">{t('accounting.balanced')}</span></>
            ) : (
              <><AlertTriangle className="h-4 w-4 text-red-600" /> <span className="text-sm font-semibold text-red-700 dark:text-red-400">{t('accounting.unbalanced')}</span></>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/50 border-b border-border">
                  <th className="text-left rtl:text-right px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">{t('accounting.code')}</th>
                  <th className="text-left rtl:text-right px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">{t('accounting.accountName')}</th>
                  <th className="text-right rtl:text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">{t('accounting.debit')}</th>
                  <th className="text-right rtl:text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">{t('accounting.credit')}</th>
                </tr>
              </thead>
              <tbody>
                {trialBalance.rows.map(row => (
                  <tr key={row.account.code} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-mono text-sm text-indigo-600 dark:text-indigo-400 font-semibold">{row.account.code}</td>
                    <td className="px-4 py-3 font-medium text-foreground">{isRTL ? row.account.nameAr : row.account.name}</td>
                    <td className="px-4 py-3 text-right rtl:text-left font-medium text-blue-600 dark:text-blue-400">{row.debit > 0 ? fmt(row.debit) : ''}</td>
                    <td className="px-4 py-3 text-right rtl:text-left font-medium text-rose-600 dark:text-rose-400">{row.credit > 0 ? fmt(row.credit) : ''}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-muted/50 border-t-2 border-border font-bold">
                  <td colSpan={2} className="px-4 py-3 text-foreground">{t('accounting.total')}</td>
                  <td className="px-4 py-3 text-right rtl:text-left text-blue-600 dark:text-blue-400">{fmt(trialBalance.totalDebits)}</td>
                  <td className="px-4 py-3 text-right rtl:text-left text-rose-600 dark:text-rose-400">{fmt(trialBalance.totalCredits)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* ═══════════════════ TAB: Balance Sheet ═══════════════════ */}
      {activeTab === 'balance' && (
        <div className="auto-slide-up">
          {/* Balance indicator */}
          <div className={`px-4 py-3 mb-4 flex items-center gap-2 rounded-xl border ${balanceSheet.isBalanced ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-red-500/5 border-red-500/20'}`}>
            {balanceSheet.isBalanced ? (
              <><CheckCircle2 className="h-4 w-4 text-emerald-600" /> <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">{t('accounting.assetsEqualLiabilitiesEquity')}</span></>
            ) : (
              <><AlertTriangle className="h-4 w-4 text-red-600" /> <span className="text-sm font-semibold text-red-700 dark:text-red-400">{t('accounting.bsUnbalanced')}</span></>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Assets */}
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="px-5 py-4 border-b border-border bg-blue-500/5">
                <h3 className="font-bold text-blue-700 dark:text-blue-400 flex items-center gap-2">
                  <Building2 className="h-5 w-5" /> {t('accounting.assets')}
                </h3>
              </div>
              <div className="divide-y divide-border/50">
                {balanceSheet.assets.map(item => (
                  <div key={item.account.code} className="flex items-center justify-between px-5 py-3 hover:bg-muted/20 transition-colors">
                    <div>
                      <span className="font-mono text-xs text-muted-foreground mr-2 rtl:ml-2 rtl:mr-0">{item.account.code}</span>
                      <span className="text-sm font-medium text-foreground">{isRTL ? item.account.nameAr : item.account.name}</span>
                    </div>
                    <span className="font-bold text-foreground">{fmt(item.balance)}</span>
                  </div>
                ))}
              </div>
              <div className="px-5 py-3 bg-blue-500/5 border-t border-border flex justify-between font-bold text-blue-700 dark:text-blue-400">
                <span>{t('accounting.totalAssets')}</span>
                <span>{fmt(balanceSheet.totalAssets)}</span>
              </div>
            </div>

            {/* Liabilities + Equity */}
            <div className="space-y-4">
              {/* Liabilities */}
              <div className="rounded-2xl border border-border bg-card overflow-hidden">
                <div className="px-5 py-4 border-b border-border bg-amber-500/5">
                  <h3 className="font-bold text-amber-700 dark:text-amber-400 flex items-center gap-2">
                    <Wallet className="h-5 w-5" /> {t('accounting.liabilities')}
                  </h3>
                </div>
                <div className="divide-y divide-border/50">
                  {balanceSheet.liabilities.map(item => (
                    <div key={item.account.code} className="flex items-center justify-between px-5 py-3 hover:bg-muted/20 transition-colors">
                      <div>
                        <span className="font-mono text-xs text-muted-foreground mr-2 rtl:ml-2 rtl:mr-0">{item.account.code}</span>
                        <span className="text-sm font-medium text-foreground">{isRTL ? item.account.nameAr : item.account.name}</span>
                      </div>
                      <span className="font-bold text-foreground">{fmt(item.balance)}</span>
                    </div>
                  ))}
                  {balanceSheet.liabilities.length === 0 && (
                    <div className="px-5 py-4 text-center text-muted-foreground text-sm">{t('accounting.noLiabilities')}</div>
                  )}
                </div>
                <div className="px-5 py-3 bg-amber-500/5 border-t border-border flex justify-between font-bold text-amber-700 dark:text-amber-400">
                  <span>{t('accounting.totalLiabilities')}</span>
                  <span>{fmt(balanceSheet.totalLiabilities)}</span>
                </div>
              </div>

              {/* Equity */}
              <div className="rounded-2xl border border-border bg-card overflow-hidden">
                <div className="px-5 py-4 border-b border-border bg-violet-500/5">
                  <h3 className="font-bold text-violet-700 dark:text-violet-400 flex items-center gap-2">
                    <Landmark className="h-5 w-5" /> {t('accounting.equity')}
                  </h3>
                </div>
                <div className="divide-y divide-border/50">
                  {balanceSheet.equity.map(item => (
                    <div key={item.account.code} className="flex items-center justify-between px-5 py-3 hover:bg-muted/20 transition-colors">
                      <div>
                        <span className="font-mono text-xs text-muted-foreground mr-2 rtl:ml-2 rtl:mr-0">{item.account.code}</span>
                        <span className="text-sm font-medium text-foreground">{isRTL ? item.account.nameAr : item.account.name}</span>
                      </div>
                      <span className="font-bold text-foreground">{fmt(item.balance)}</span>
                    </div>
                  ))}
                  {/* Net Income line */}
                  <div className="flex items-center justify-between px-5 py-3 bg-emerald-500/5 hover:bg-emerald-500/10 transition-colors">
                    <div>
                      <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                        ↳ {t('accounting.netIncome')} ({t('accounting.retainedCurrentPeriod')})
                      </span>
                    </div>
                    <span className={`font-bold ${balanceSheet.netIncome >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600'}`}>
                      {fmt(balanceSheet.netIncome)}
                    </span>
                  </div>
                </div>
                <div className="px-5 py-3 bg-violet-500/5 border-t border-border flex justify-between font-bold text-violet-700 dark:text-violet-400">
                  <span>{t('accounting.totalEquity')}</span>
                  <span>{fmt(balanceSheet.totalEquity)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Grand Total Row */}
          <div className="mt-4 p-4 rounded-2xl border-2 border-dashed border-border bg-muted/20 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="text-center sm:text-left rtl:sm:text-right">
              <span className="text-lg font-bold text-blue-600 dark:text-blue-400">{t('accounting.totalAssets')}: {fmt(balanceSheet.totalAssets)}</span>
            </div>
            <span className="text-2xl font-black text-muted-foreground">=</span>
            <div className="text-center sm:text-right rtl:sm:text-left">
              <span className="text-lg font-bold text-foreground">
                {t('accounting.liabilities')} + {t('accounting.equity')}: {fmt(balanceSheet.totalLiabilities + balanceSheet.totalEquity)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════ TAB: Income Statement ═══════════════════ */}
      {activeTab === 'income' && (
        <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm auto-slide-up">
          {/* Revenue */}
          <div className="px-5 py-4 border-b border-border bg-emerald-500/5">
            <h3 className="font-bold text-emerald-700 dark:text-emerald-400 text-lg">{t('accounting.revenue')}</h3>
          </div>
          <div className="divide-y divide-border/50">
            {incomeStatement.revenueItems.map(item => (
              <div key={item.account.code} className="flex items-center justify-between px-5 py-3 hover:bg-muted/20 transition-colors">
                <div>
                  <span className="font-mono text-xs text-muted-foreground mr-2 rtl:ml-2 rtl:mr-0">{item.account.code}</span>
                  <span className="text-sm font-medium text-foreground">{isRTL ? item.account.nameAr : item.account.name}</span>
                </div>
                <span className="font-bold text-emerald-600">{fmt(item.balance)}</span>
              </div>
            ))}
          </div>
          <div className="px-5 py-3 bg-emerald-500/10 border-t border-border flex justify-between font-bold text-emerald-700 dark:text-emerald-400">
            <span>{t('accounting.totalRevenue')}</span>
            <span>{fmt(incomeStatement.totalRevenue)}</span>
          </div>

          {/* Expenses */}
          <div className="px-5 py-4 border-b border-t border-border bg-red-500/5">
            <h3 className="font-bold text-red-700 dark:text-red-400 text-lg">{t('accounting.expenses')}</h3>
          </div>
          <div className="divide-y divide-border/50">
            {incomeStatement.expenseItems.map(item => (
              <div key={item.account.code} className="flex items-center justify-between px-5 py-3 hover:bg-muted/20 transition-colors">
                <div>
                  <span className="font-mono text-xs text-muted-foreground mr-2 rtl:ml-2 rtl:mr-0">{item.account.code}</span>
                  <span className="text-sm font-medium text-foreground">{isRTL ? item.account.nameAr : item.account.name}</span>
                </div>
                <span className="font-bold text-red-600">{fmt(item.balance)}</span>
              </div>
            ))}
          </div>
          <div className="px-5 py-3 bg-red-500/10 border-t border-border flex justify-between font-bold text-red-700 dark:text-red-400">
            <span>{t('accounting.totalExpenses')}</span>
            <span>{fmt(incomeStatement.totalExpenses)}</span>
          </div>

          {/* Net Income */}
          <div className="px-5 py-5 bg-muted/30 border-t-2 border-border">
            <div className="flex justify-between items-center text-xl font-black">
              <span className="text-foreground">{t('accounting.netIncome')}</span>
              <span className={incomeStatement.netIncome >= 0 ? 'text-emerald-600' : 'text-red-600'}>
                {fmt(incomeStatement.netIncome)}
              </span>
            </div>
            <div className="flex justify-between items-center mt-1 text-sm text-muted-foreground">
              <span>{t('accounting.profitMargin')}</span>
              <span className="font-semibold">
                {incomeStatement.totalRevenue > 0 ? ((incomeStatement.netIncome / incomeStatement.totalRevenue) * 100).toFixed(1) : 0}%
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════ TAB: AI Insights ═══════════════════ */}
      {activeTab === 'ai' && (
        <div className="space-y-6 auto-slide-up">
          {/* AI Banner */}
          <div className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-200/50 dark:border-indigo-500/20 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm lift">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-indigo-500/20 rounded-xl text-indigo-600 dark:text-indigo-400 shrink-0">
                 <Brain className="w-8 h-8 animate-pulse" />
              </div>
              <div>
                 <h3 className="text-lg font-bold text-indigo-900 dark:text-indigo-300 tracking-wide">{t('accounting.aiInsights')}</h3>
                 <p className="text-sm text-indigo-700/80 dark:text-indigo-400/80 mt-1 max-w-xl">
                   {t('accounting.errorDetector')} & {t('accounting.cashFlowForecast')}
                 </p>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-white/60 dark:bg-black/20 px-4 py-2 rounded-xl border border-indigo-200/50">
               <Zap className="w-4 h-4 text-amber-500" />
               <span className="text-sm font-semibold text-foreground">Real-time Analysis</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
             {/* Anomalies Detector */}
             <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm flex flex-col">
               <div className="px-5 py-4 border-b border-border bg-muted/30 flex items-center justify-between">
                 <h3 className="font-bold text-foreground flex items-center gap-2">
                   <AlertTriangle className="h-5 w-5 text-amber-500" /> {t('accounting.errorDetector')}
                 </h3>
                 <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600">
                   {aiInsights.anomalies.length} {t('common.results')}
                 </span>
               </div>
               
               <div className="p-5 flex-1 flex flex-col gap-3">
                 {aiInsights.anomalies.length === 0 ? (
                    <div className="flex flex-col items-center justify-center text-center p-6 bg-emerald-500/5 border border-emerald-500/20 rounded-xl flex-1">
                       <CheckCircle2 className="h-10 w-10 text-emerald-500 mb-3" />
                       <h4 className="font-bold text-emerald-700 dark:text-emerald-400">{t('accounting.noAnomalies')}</h4>
                    </div>
                 ) : (
                    aiInsights.anomalies.map((anomaly, idx) => (
                       <div key={idx} className={`p-4 rounded-xl border flex gap-3 ${anomaly.type === 'danger' ? 'bg-red-500/5 border-red-500/20' : 'bg-amber-500/5 border-amber-500/20'}`}>
                          <div className={`mt-0.5 p-1.5 rounded-lg shrink-0 ${anomaly.type === 'danger' ? 'bg-red-500/20 text-red-600' : 'bg-amber-500/20 text-amber-600'}`}>
                             {anomaly.type === 'danger' ? <AlertTriangle className="h-4 w-4" /> : <Activity className="h-4 w-4" />}
                          </div>
                          <div>
                             <h4 className={`text-sm font-bold ${anomaly.type === 'danger' ? 'text-red-700 dark:text-red-400' : 'text-amber-700 dark:text-amber-400'}`}>
                                {anomaly.code === 'NEGATIVE_BALANCE' ? t('accounting.negativeBalanceTitle') : t('accounting.expenseSpikeTitle')}
                             </h4>
                             <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                                {anomaly.code === 'NEGATIVE_BALANCE' ? (
                                   t('accounting.negativeBalanceDesc').replace('{account}', anomaly.accountCode).replace('{amount}', fmt(anomaly.amount))
                                ) : (
                                   t('accounting.expenseSpikeDesc').replace('{amount}', fmt(anomaly.amount)).replace('{account}', anomaly.accountCode).replace('{average}', fmt(anomaly.average))
                                )}
                             </p>
                             <div className="flex gap-2 mt-2 truncate">
                                <span className={`text-[9px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-md ${anomaly.type === 'danger' ? 'bg-red-500/10 text-red-600' : 'bg-amber-500/10 text-amber-600'}`}>
                                   {anomaly.severity === 'Critical' ? t('accounting.critical') : t('accounting.medium')}
                                </span>
                             </div>
                          </div>
                       </div>
                    ))
                 )}
               </div>
             </div>

             {/* Cash Flow Forecast */}
             <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm flex flex-col">
               <div className="px-5 py-4 border-b border-border bg-muted/30">
                 <h3 className="font-bold text-foreground flex items-center gap-2">
                   <TrendingUp className="h-5 w-5 text-indigo-500" /> {t('accounting.cashFlowForecast')}
                 </h3>
               </div>
               
               <div className="p-5 flex-1 flex flex-col">
                  {/* Current Summary */}
                  <div className="grid grid-cols-2 gap-3 mb-6">
                     <div className="p-4 bg-muted/40 rounded-xl border border-border/50">
                        <p className="text-xs text-muted-foreground mb-1">{t('accounting.currentLiquidCash')}</p>
                        <p className="text-xl font-black text-foreground">{fmt(aiInsights.currentLiquidCash)}</p>
                     </div>
                     <div className="p-4 bg-muted/40 rounded-xl border border-border/50">
                        <p className="text-xs text-muted-foreground mb-1">{t('accounting.monthlyOperatingCash')}</p>
                        <p className={`text-lg font-bold ${aiInsights.monthlyNetOperatingCash >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                           {fmt(aiInsights.monthlyNetOperatingCash)}
                        </p>
                     </div>
                  </div>

                  <h4 className="text-sm font-semibold text-foreground mb-3">{t('accounting.projectedCashFlow')}</h4>
                  
                  <div className="space-y-3">
                     {aiInsights.forecast.map((fc, i) => (
                        <div key={fc.month} className="flex items-center justify-between p-3 border border-border/50 rounded-xl hover:bg-muted/30 transition-colors">
                           <div className="flex items-center gap-3">
                              <span className="w-6 h-6 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-xs font-bold">
                                 {i + 1}
                              </span>
                              <div>
                                 <p className="text-sm font-semibold text-foreground">{fc.month}</p>
                                 <p className="text-[10px] text-muted-foreground">{t('accounting.month')} {i + 1}</p>
                              </div>
                           </div>
                           <div className="text-right rtl:text-left">
                              <p className={`text-base font-bold ${fc.projectedCashFlow < 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                                 {fmt(fc.projectedCashFlow)}
                              </p>
                              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full mt-1 inline-block ${
                                 fc.status === 'Healthy' ? 'bg-emerald-500/10 text-emerald-600' : 
                                 (fc.status === 'Warning' ? 'bg-amber-500/10 text-amber-600' : 'bg-red-500/10 text-red-600')
                              }`}>
                                 {fc.status === 'Healthy' ? t('accounting.statusHealthy') : 
                                  (fc.status === 'Warning' ? t('accounting.statusWarning') : t('accounting.statusNegative'))}
                              </span>
                           </div>
                        </div>
                     ))}
                  </div>
               </div>
             </div>
          </div>
        </div>
      )}

      {/* ═══════════════════ MODAL: New Account ═══════════════════ */}
      {showNewAccountModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade" onClick={() => setShowNewAccountModal(false)}>
          <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-md shadow-2xl animate-slide-up" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-foreground">{t('accounting.newAccount')}</h3>
              <button onClick={() => setShowNewAccountModal(false)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddAccount} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5 uppercase tracking-wider">{t('accounting.code')}</label>
                  <input required value={newAccount.code} onChange={e => setNewAccount(p => ({ ...p, code: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none font-mono" placeholder="1400" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5 uppercase tracking-wider">{t('accounting.type')}</label>
                  <select value={newAccount.type} onChange={e => setNewAccount(p => ({ ...p, type: e.target.value, normalBalance: ['Asset', 'Expense'].includes(e.target.value) ? 'debit' : 'credit' }))}
                    className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 outline-none">
                    {ACCOUNT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1.5 uppercase tracking-wider">{t('accounting.accountName')} (EN)</label>
                <input required value={newAccount.name} onChange={e => setNewAccount(p => ({ ...p, name: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none" placeholder="Petty Cash" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1.5 uppercase tracking-wider">{t('accounting.accountName')} (AR)</label>
                <input value={newAccount.nameAr} onChange={e => setNewAccount(p => ({ ...p, nameAr: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none" placeholder="العهدة النثرية" dir="rtl" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowNewAccountModal(false)} className="flex-1 py-2.5 rounded-xl border border-border text-sm font-medium text-foreground hover:bg-muted transition-colors">{t('common.cancel')}</button>
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 shadow-lg shadow-indigo-600/25 transition-all press">{t('common.save')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══════════════════ MODAL: New Journal Entry ═══════════════════ */}
      {showNewJournalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade" onClick={() => setShowNewJournalModal(false)}>
          <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-2xl shadow-2xl animate-slide-up max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-foreground">{t('accounting.newJournalEntry')}</h3>
              <button onClick={() => setShowNewJournalModal(false)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddJE} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5 uppercase tracking-wider">{t('invoices.date')}</label>
                  <input required type="date" value={newJE.date} onChange={e => setNewJE(p => ({ ...p, date: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5 uppercase tracking-wider">{t('finance.description')}</label>
                  <input required value={newJE.description} onChange={e => setNewJE(p => ({ ...p, description: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 outline-none" placeholder="Payment received from client" />
                </div>
              </div>

              {/* Lines */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-foreground uppercase tracking-wider">{t('accounting.entryLines')}</label>
                  <button type="button" onClick={addJELine} className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 transition-colors">
                    <Plus className="h-3 w-3" /> {t('accounting.addLine')}
                  </button>
                </div>
                <div className="space-y-2">
                  {newJE.lines.map((line, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <select value={line.accountCode} onChange={e => updateJELine(idx, 'accountCode', e.target.value)}
                        className="flex-1 px-3 py-2 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 outline-none">
                        <option value="">{t('accounting.selectAccount')}</option>
                        {accounts.map(acc => (
                          <option key={acc.code} value={acc.code}>{acc.code} — {acc.name}</option>
                        ))}
                      </select>
                      <select value={line.type} onChange={e => updateJELine(idx, 'type', e.target.value)}
                        className="w-24 px-2 py-2 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 outline-none font-medium">
                        <option value="debit">{t('accounting.debit')}</option>
                        <option value="credit">{t('accounting.credit')}</option>
                      </select>
                      <input type="number" min="0" step="0.01" value={line.amount} onChange={e => updateJELine(idx, 'amount', e.target.value)}
                        className="w-28 px-3 py-2 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 outline-none text-right rtl:text-left" placeholder="0.00" />
                      {newJE.lines.length > 2 && (
                        <button type="button" onClick={() => removeJELine(idx)} className="p-1.5 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors">
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Balance Indicator */}
              <div className={`p-3 rounded-xl flex items-center justify-between text-sm font-semibold border ${jeBalanced ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-700 dark:text-emerald-400' : 'bg-red-500/5 border-red-500/20 text-red-700 dark:text-red-400'}`}>
                <div className="flex items-center gap-2">
                  {jeBalanced ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                  {jeBalanced ? t('accounting.entryBalanced') : t('accounting.entryNotBalanced')}
                </div>
                <div className="flex gap-4 text-xs">
                  <span>{t('accounting.debit')}: {fmt(jeDebits)}</span>
                  <span>{t('accounting.credit')}: {fmt(jeCredits)}</span>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowNewJournalModal(false)} className="flex-1 py-2.5 rounded-xl border border-border text-sm font-medium text-foreground hover:bg-muted transition-colors">{t('common.cancel')}</button>
                <button type="submit" disabled={!jeBalanced} className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 shadow-lg shadow-indigo-600/25 transition-all press disabled:opacity-50 disabled:cursor-not-allowed">{t('accounting.postEntry')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
