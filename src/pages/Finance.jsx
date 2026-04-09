import React, { useState } from 'react';
import { DollarSign, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, Plus, Search, ChevronDown, X, Receipt, CreditCard, Wallet, PiggyBank, Download, FileText } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useLanguage } from '../context/LanguageContext';
import { useFinance } from '../context/FinanceContext';
import { useInvoices } from '../context/InvoicesContext';
import { useHR } from '../context/HRContext';

const monthlyData = [
  { month: 'Jan', income: 18500, expenses: 12300 },
  { month: 'Feb', income: 22100, expenses: 14200 },
  { month: 'Mar', income: 19800, expenses: 16800 },
  { month: 'Apr', income: 25600, expenses: 13500 },
  { month: 'May', income: 28200, expenses: 17200 },
  { month: 'Jun', income: 31500, expenses: 19800 },
];

const categories = ['Income', 'Payroll', 'Rent', 'Marketing', 'Utilities', 'Supplies', 'Other'];
const methods = ['Bank Transfer', 'Credit Card', 'Cash', 'PayPal', 'Auto Debit'];
const emptyForm = { date: '', description: '', category: 'Income', type: 'income', amount: '', method: 'Bank Transfer' };

export default function Finance() {
  const { transactions, addTransaction } = useFinance();
  const { invoices } = useInvoices();
  const { employees } = useHR();

  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [showPLModal, setShowPLModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const { t } = useLanguage();

  // Calculations
  const overheadIncome = transactions.filter(tx => tx.type === 'income').reduce((s, tx) => s + tx.amount, 0);
  const overheadExpenses = transactions.filter(tx => tx.type === 'expense').reduce((s, tx) => s + tx.amount, 0);
  
  const salesRevenue = invoices.filter(i => i.status === 'Paid').reduce((s, i) => s + i.total, 0);
  
  const totalPayroll = employees.reduce((s, e) => {
    const base = Number(typeof e.salary === 'string' ? e.salary.replace(/[^0-9.-]+/g,"") : e.salary) || 0;
    const dailyRate = base / 30; // Approximation of daily wage
    const deductions = (e.absences || 0) * dailyRate;
    return s + Math.max(0, base - deductions);
  }, 0);
  
  const totalIncome = overheadIncome + salesRevenue;
  const totalExpenses = overheadExpenses + totalPayroll;
  const netProfit = totalIncome - totalExpenses;
  const profitMargin = totalIncome > 0 ? ((netProfit / totalIncome) * 100).toFixed(1) : 0;

  const expenseCategories = [
    { name: 'Payroll', value: totalPayroll, color: '#10b981' },
    { name: 'Marketing', value: transactions.filter(t=>t.category==='Marketing').reduce((s,t)=>s+t.amount,0), color: '#8b5cf6' },
    { name: 'Rent & Infra', value: transactions.filter(t=>t.category==='Rent').reduce((s,t)=>s+t.amount,0), color: '#3b82f6' },
    { name: 'Procurements', value: transactions.filter(t=>t.category==='Supplies').reduce((s,t)=>s+t.amount,0), color: '#ef4444' },
    { name: 'Utilities/Other', value: transactions.filter(t=>t.category==='Utilities' || t.category==='Other').reduce((s,t)=>s+t.amount,0), color: '#f59e0b' },
  ].filter(c => c.value > 0);

  // Filtered
  const filtered = transactions.filter(tx => {
    const matchSearch = tx.description.toLowerCase().includes(search.toLowerCase()) || tx.category.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === 'All' || tx.type === filterType;
    return matchSearch && matchType;
  });

  const handleAdd = (e) => {
    e.preventDefault();
    const newTx = { ...form, amount: Number(form.amount), type: form.category === 'Income' ? 'income' : 'expense' };
    addTransaction(newTx);
    setShowModal(false);
    setForm(emptyForm);
  };

  const exportCSV = () => {
    const headers = 'Date,Description,Category,Type,Amount,Method\n';
    const rows = filtered.map(tx => `${tx.date},"${tx.description}",${tx.category},${tx.type},${tx.amount},${tx.method}`).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'finance_transactions.csv';
    a.click();
  };

  const statsCards = [
    { label: t('finance.totalIncome'), value: `$${totalIncome.toLocaleString()}`, icon: TrendingUp, color: '#10b981', change: '+18.2%' },
    { label: t('finance.totalExpenses'), value: `$${totalExpenses.toLocaleString()}`, icon: TrendingDown, color: '#ef4444', change: '+5.1%' },
    { label: t('finance.netProfit'), value: `$${netProfit.toLocaleString()}`, icon: PiggyBank, color: '#3b82f6', change: `${profitMargin}%` },
    { label: t('finance.transactions'), value: transactions.length, icon: Receipt, color: '#8b5cf6', change: t('finance.thisMonth') },
  ];

  return (
    <div className="space-y-6 animate-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{t('finance.title')}</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{t('finance.subtitle')}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowPLModal(true)} className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium border border-border text-foreground hover:bg-muted transition-colors press">
            <FileText className="h-4 w-4" />
            P&L Report
          </button>
          <button onClick={exportCSV} className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium border border-border text-foreground hover:bg-muted transition-colors press">
            <Download className="h-4 w-4" />
            {t('common.export')}
          </button>
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-600/25 transition-all press">
            <Plus className="h-4 w-4" />
            {t('finance.addTransaction')}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 stagger">
        {statsCards.map(s => (
          <div key={s.label} className="p-4 rounded-2xl bg-card border border-border lift relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[3px] rounded-t-2xl opacity-60" style={{ background: s.color }}></div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">{s.label}</span>
              <div className="p-1.5 rounded-lg" style={{ backgroundColor: `${s.color}15`, color: s.color }}>
                <s.icon className="h-3.5 w-3.5" />
              </div>
            </div>
            <span className="text-2xl font-bold tracking-tight text-foreground mt-2 block">{s.value}</span>
            <span className="text-[11px] font-semibold mt-1 block" style={{ color: s.color }}>
              {s.change}
            </span>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Bar Chart */}
        <div className="lg:col-span-7 rounded-2xl bg-card border border-border p-5 lift">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-foreground">{t('finance.incomeVsExpenses')}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">{t('finance.monthlyComparison')}</p>
            </div>
            <div className="flex gap-3 text-[11px]">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500"></span>{t('finance.income')}</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-400"></span>{t('finance.expense')}</span>
            </div>
          </div>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" opacity={0.4} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-muted-foreground)', fontSize: 11 }} dy={8} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--color-muted-foreground)', fontSize: 11 }} tickFormatter={v => `$${v/1000}k`} />
                <RechartsTooltip
                  cursor={{ fill: 'var(--color-muted)', opacity: 0.3 }}
                  contentStyle={{ borderRadius: '12px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-card)', fontSize: '12px', boxShadow: '0 8px 24px -4px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="income" fill="#10b981" radius={[6, 6, 0, 0]} animationDuration={1500} />
                <Bar dataKey="expenses" fill="#ef4444" radius={[6, 6, 0, 0]} animationDuration={1800} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expense Breakdown Donut */}
        <div className="lg:col-span-5 rounded-2xl bg-card border border-border p-5 lift">
          <h3 className="text-sm font-semibold text-foreground">{t('finance.expenseBreakdown')}</h3>
          <p className="text-xs text-muted-foreground mt-0.5">{t('finance.whereMoneyGoes')}</p>
          <div className="h-[180px] relative mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={expenseCategories} cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={3} dataKey="value" stroke="none" animationDuration={1800} animationBegin={300}>
                  {expenseCategories.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <RechartsTooltip contentStyle={{ borderRadius: '10px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-card)', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-lg font-bold text-foreground">${(totalExpenses / 1000).toFixed(1)}k</span>
              <span className="text-[10px] text-muted-foreground">{t('pos.total')}</span>
            </div>
          </div>
          <div className="space-y-2 mt-3">
            {expenseCategories.map(c => {
              const pct = ((c.value / expenseCategories.reduce((s, x) => s + x.value, 0)) * 100).toFixed(0);
              return (
                <div key={c.name} className="flex items-center gap-2 text-xs">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ background: c.color }}></span>
                  <span className="flex-1 text-muted-foreground">{c.name}</span>
                  <span className="font-semibold text-foreground">${c.value.toLocaleString()}</span>
                  <span className="text-muted-foreground w-8 text-right">{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="relative flex-1 max-w-md group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-border bg-card text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all outline-none"
            placeholder={t('finance.searchPlaceholder')}
          />
        </div>
        <div className="relative">
          <select value={filterType} onChange={e => setFilterType(e.target.value)}
            className="appearance-none pl-3 pr-8 py-2 rounded-xl border border-border bg-card text-sm font-medium text-foreground cursor-pointer focus:ring-2 focus:ring-primary/30 outline-none">
            <option value="All">{t('finance.allTypes')}</option>
            <option value="income">{t('finance.income')}</option>
            <option value="expense">{t('finance.expense')}</option>
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
        </div>
      </div>

      {/* Transactions Table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50 border-b border-border">
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">{t('invoices.date')}</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">{t('finance.description')}</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider hidden md:table-cell">{t('inventory.category')}</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider hidden lg:table-cell">{t('finance.method')}</th>
                <th className="text-right px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">{t('invoices.amount')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((tx) => (
                <tr key={tx.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{tx.date}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className={`p-1.5 rounded-lg shrink-0 ${tx.type === 'income' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-red-500/10 text-red-500'}`}>
                        {tx.type === 'income' ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                      </div>
                      <span className="font-medium text-foreground">{tx.description}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="px-2 py-1 rounded-lg text-[11px] font-semibold bg-muted text-muted-foreground">{tx.category}</span>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground">{tx.method}</td>
                  <td className={`px-4 py-3 text-right font-bold whitespace-nowrap ${tx.type === 'income' ? 'text-emerald-600' : 'text-red-500'}`}>
                    {tx.type === 'income' ? '+' : '-'}${tx.amount.toLocaleString()}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="text-center py-12 text-muted-foreground">{t('finance.noTransactions')}</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-border bg-muted/30 flex items-center justify-between text-xs text-muted-foreground">
          <span>{t('common.showing')} {filtered.length} {t('common.of')} {transactions.length} {t('finance.transactions').toLowerCase()}</span>
          <span className="font-semibold text-foreground">
            {t('finance.net')}: <span className={netProfit >= 0 ? 'text-emerald-600' : 'text-red-500'}>${netProfit.toLocaleString()}</span>
          </span>
        </div>
      </div>

      {/* Add Transaction Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade" onClick={() => setShowModal(false)}>
          <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-md shadow-2xl animate-slide-up" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-foreground">{t('finance.newTransaction')}</h3>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1.5 uppercase tracking-wider">{t('invoices.date')}</label>
                <input required type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1.5 uppercase tracking-wider">{t('finance.description')}</label>
                <input required value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none" placeholder="e.g. Client payment" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5 uppercase tracking-wider">{t('inventory.category')}</label>
                  <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value, type: e.target.value === 'Income' ? 'income' : 'expense' }))}
                    className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 outline-none">
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5 uppercase tracking-wider">{t('invoices.amount')} ($)</label>
                  <input required type="number" min="0" step="0.01" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none" placeholder="1000" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1.5 uppercase tracking-wider">{t('finance.paymentMethod')}</label>
                <select value={form.method} onChange={e => setForm(f => ({ ...f, method: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 outline-none">
                  {methods.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl border border-border text-sm font-medium text-foreground hover:bg-muted transition-colors">{t('common.cancel')}</button>
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 shadow-lg shadow-emerald-600/25 transition-all press">
                  {t('finance.addTransaction')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* P&L Statement Modal */}
      {showPLModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade" onClick={() => setShowPLModal(false)}>
          <div className="bg-card border border-border rounded-2xl w-full max-w-2xl shadow-2xl animate-slide-up flex flex-col max-h-[90vh]" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-border flex items-center justify-between bg-muted/20">
              <div>
                <h3 className="text-xl font-bold text-foreground">Profit & Loss Statement</h3>
                <p className="text-sm text-muted-foreground mt-1">Year-to-Date Financial Summary</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => window.print()} className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors hidden sm:block">
                  <Download className="w-5 h-5"/>
                </button>
                <button onClick={() => setShowPLModal(false)} className="p-2 rounded-lg hover:bg-muted text-muted-foreground transition-colors">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            
            <div className="p-8 overflow-y-auto print:p-2 bg-card text-sm flex-1">
              <div className="text-center mb-8 hidden print:block">
                <h2 className="text-2xl font-bold">Smart ERP System</h2>
                <h3 className="text-lg">Profit & Loss Statement</h3>
                <p className="text-muted-foreground">Generated on {new Date().toLocaleDateString()}</p>
              </div>

              {/* Revenue Section */}
              <div className="mb-6">
                <h4 className="font-bold text-lg border-b border-border pb-2 mb-3 text-emerald-600 dark:text-emerald-500">Revenue</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-foreground/80">
                    <span>Sales Revenue (Invoices)</span>
                    <span className="font-medium">${salesRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between items-center text-foreground/80">
                    <span>Other Operating Income</span>
                    <span className="font-medium">${overheadIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between items-center font-bold text-foreground pt-3 border-t border-border/50">
                    <span>Total Revenue</span>
                    <span>${totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>

              {/* Expenses Section */}
              <div className="mb-6">
                <h4 className="font-bold text-lg border-b border-border pb-2 mb-3 text-red-600 dark:text-red-500">Expenses</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-foreground/80 ml-4">
                    <span>Payroll & Compensation</span>
                    <span className="font-medium">${totalPayroll.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  {expenseCategories.filter(c => c.name !== 'Payroll').map(cat => (
                     <div key={cat.name} className="flex justify-between items-center text-foreground/80 ml-4">
                       <span>{cat.name}</span>
                       <span className="font-medium">${cat.value.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                     </div>
                  ))}
                  <div className="flex justify-between items-center font-bold text-foreground pt-3 border-t border-border/50">
                    <span>Total Operating Expenses</span>
                    <span>${totalExpenses.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>

              {/* Net Income Section */}
              <div className="mt-8 p-4 bg-muted/30 rounded-xl border border-border">
                <div className="flex justify-between items-center text-xl font-black">
                  <span>Net Income / (Loss)</span>
                  <span className={netProfit >= 0 ? 'text-emerald-600' : 'text-red-600'}>
                    ${netProfit.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between items-center mt-2 text-sm text-muted-foreground font-medium">
                  <span>Gross Profit Margin</span>
                  <span>{profitMargin}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
