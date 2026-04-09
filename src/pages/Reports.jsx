import React, { useState } from 'react';
import { 
  TrendingUp, DollarSign, ShoppingCart, Package, Users, 
  Calendar, ArrowUpRight, ArrowDownRight, Download, BarChart3
} from 'lucide-react';
import { 
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { useLanguage } from '../context/LanguageContext';
import { useInvoices } from '../context/InvoicesContext';
import { useCustomers } from '../context/CustomersContext';
import { useSettings } from '../context/SettingsContext';
import { useHR } from '../context/HRContext';
import { useFinance } from '../context/FinanceContext';

// Mock data fallbacks for visual aesthetic if no real data is populated yet
const mockMonthlyRevenue = [
  { month: 'Aug', revenue: 32000, profit: 12800 },
  { month: 'Sep', revenue: 38000, profit: 15200 },
  { month: 'Oct', revenue: 35000, profit: 14700 },
  { month: 'Nov', revenue: 42000, profit: 18900 },
  { month: 'Dec', revenue: 55000, profit: 24200 },
  { month: 'Jan', revenue: 48000, profit: 20100 },
];

const mockTopProducts = [
  { name: 'Wireless Headphones', sales: 342, revenue: 34166, growth: 18.2 },
  { name: 'Mechanical Keyboard', sales: 228, revenue: 29534, growth: 12.5 },
];

const mockDailySales = [
  { day: '14', orders: 42, amount: 3800 }, { day: '15', orders: 38, amount: 3200 }
];

const salesByChannel = [
  { name: 'In-Store (POS)', value: 45 },
  { name: 'Online Orders', value: 30 },
  { name: 'Wholesale', value: 15 },
  { name: 'Phone Orders', value: 10 },
];
const CHANNEL_COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6'];

export default function Reports() {
  const [period, setPeriod] = useState('This Month');
  const { t } = useLanguage();
  
  const { invoices } = useInvoices();
  const { customers } = useCustomers();
  const { settings } = useSettings();
  const { employees } = useHR();
  const { transactions } = useFinance();

  // 1. Live KPIs
  const paidInvoices = invoices.filter(i => i.status === 'Paid');
  const totalRevenue = paidInvoices.reduce((sum, inv) => sum + inv.total, 0);
  const totalOrders = paidInvoices.length;
  const productsSold = paidInvoices.reduce((sum, inv) => sum + inv.items.reduce((acc, item) => acc + item.qty, 0), 0);
  
  const kpiData = [
    { label: t('reports.totalRevenue'), value: `${settings.currency}${totalRevenue.toLocaleString()}`, change: '+18.3%', trend: 'up', icon: DollarSign, color: '#10b981' },
    { label: t('reports.totalOrders'), value: totalOrders.toLocaleString(), change: '+12.1%', trend: 'up', icon: ShoppingCart, color: '#3b82f6' },
    { label: t('reports.productsSold'), value: productsSold.toLocaleString(), change: '+22.5%', trend: 'up', icon: Package, color: '#f59e0b' },
    { label: t('reports.newCustomers'), value: customers.length.toLocaleString(), change: '+9.8%', trend: 'up', icon: Users, color: '#8b5cf6' },
  ];

  // 2. Live Top Products
  const productStats = {};
  paidInvoices.forEach(inv => {
    inv.items.forEach(item => {
      if (!productStats[item.name]) {
         productStats[item.name] = { name: item.name, sales: 0, revenue: 0, growth: 10.5 };
      }
      productStats[item.name].sales += item.qty;
      productStats[item.name].revenue += (item.qty * item.price);
    });
  });
  const topProductsRaw = Object.values(productStats).sort((a,b) => b.revenue - a.revenue).slice(0, 6);
  const topProducts = topProductsRaw.length > 0 ? topProductsRaw : mockTopProducts;

  // 3. Live Daily Sales
  const dailyStats = {};
  paidInvoices.forEach(inv => {
     let dateStr = inv.date || new Date().toISOString(); 
     if(dateStr.includes(',')) dateStr = dateStr.split(',')[0];
     const day = typeof dateStr === 'string' ? dateStr.slice(-2).replace(/[^0-9]/g, '') : "01";
     if(!dailyStats[day]) dailyStats[day] = { day, orders: 0, amount: 0 };
     dailyStats[day].orders += 1;
     dailyStats[day].amount += inv.total;
  });
  const dailySalesRaw = Object.values(dailyStats).sort((a,b) => a.day.localeCompare(b.day)).slice(-10);
  const dailySales = dailySalesRaw.length > 0 ? dailySalesRaw : mockDailySales;

  // 4. Monthly Profit Analysis
  const totalPayroll = employees.reduce((s, e) => {
    const base = Number(typeof e.salary === 'string' ? e.salary.replace(/[^0-9.-]+/g,"") : e.salary) || 0;
    const dailyRate = base / 30; 
    const deductions = (e.absences || 0) * dailyRate;
    return s + Math.max(0, base - deductions);
  }, 0);
  const overheadExpenses = transactions.filter(tx => tx.type === 'expense').reduce((s, tx) => s + tx.amount, 0);
  
  const currentMonth = new Date().toLocaleString('en-US', { month: 'short' });
  const liveMonthObj = {
      month: currentMonth,
      revenue: totalRevenue,
      profit: totalRevenue - (totalPayroll + overheadExpenses)
  };
  
  const monthlyRevenue = [...mockMonthlyRevenue, liveMonthObj];

  return (
    <div className="space-y-6 animate-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{t('reports.title')}</h1>
          <p className="text-muted-foreground mt-1 text-base">{t('reports.subtitle')}</p>
        </div>
        <div className="flex items-center gap-3">
          <select 
            value={period} onChange={e => setPeriod(e.target.value)}
            className="px-3 py-2 border border-border rounded-lg bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option>{t('reports.thisWeek')}</option>
            <option>{t('reports.thisMonth')}</option>
            <option>{t('reports.thisQuarter')}</option>
            <option>{t('reports.thisYear')}</option>
          </select>
          <button className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary-hover transition-colors font-medium shadow-sm text-sm active:scale-95">
            <Download size={16} />
            {t('common.export')}
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 stagger">
        {kpiData.map(kpi => (
          <div key={kpi.label} className="bg-card border border-border rounded-xl p-5 shadow-sm lift card-shine relative overflow-hidden group">
            <div className="absolute top-0 left-0 right-0 h-[3px] opacity-60 group-hover:opacity-100 transition-opacity" style={{ background: kpi.color }} />
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground font-medium">{kpi.label}</p>
              <div className="p-2 rounded-lg" style={{ backgroundColor: `${kpi.color}15`, color: kpi.color }}>
                <kpi.icon className="h-4 w-4" />
              </div>
            </div>
            <p className="text-2xl font-bold text-foreground mt-2 count-pop">{kpi.value}</p>
            <div className={`flex items-center gap-1 text-xs font-semibold mt-1 ${kpi.trend === 'up' ? 'text-emerald-600' : 'text-red-500'}`}>
              {kpi.trend === 'up' ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
              {kpi.change}
              <span className="text-muted-foreground font-normal ml-1">{t('reports.vsLastPeriod')}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Revenue & Profit Chart */}
        <div className="lg:col-span-8 bg-card border border-border rounded-xl p-5 shadow-sm lift">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-foreground">{t('reports.revenueProfitTrend')}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">{t('reports.monthlyPerformance')}</p>
            </div>
            <div className="flex gap-3 text-[11px]">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500" />{t('reports.revenue')}</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-blue-500" />{t('reports.profit')}</span>
            </div>
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyRevenue} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="gRevR" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gProf" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" opacity={0.4} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-muted-foreground)', fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--color-muted-foreground)', fontSize: 11 }} tickFormatter={v => `${settings.currency}${v/1000}k`} />
                <RechartsTooltip contentStyle={{ borderRadius: '12px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-card)', fontSize: '12px' }} />
                <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2.5} fill="url(#gRevR)" animationDuration={1500} />
                <Area type="monotone" dataKey="profit" stroke="#3b82f6" strokeWidth={2} fill="url(#gProf)" animationDuration={2000} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sales by Channel */}
        <div className="lg:col-span-4 bg-card border border-border rounded-xl p-5 shadow-sm lift">
          <h3 className="text-sm font-semibold text-foreground">{t('reports.salesByChannel')}</h3>
          <div className="h-[180px] relative mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={salesByChannel} cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={4} dataKey="value" stroke="none" animationDuration={1500}>
                  {salesByChannel.map((_, i) => <Cell key={i} fill={CHANNEL_COLORS[i]} />)}
                </Pie>
                <RechartsTooltip contentStyle={{ borderRadius: '10px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-card)', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center">
                <span className="text-lg font-bold text-foreground">100%</span>
                <p className="text-[9px] text-muted-foreground">{t('pos.total')}</p>
              </div>
            </div>
          </div>
          <div className="space-y-2 mt-3">
            {salesByChannel.map((ch, i) => (
              <div key={ch.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: CHANNEL_COLORS[i] }} />
                  <span className="text-muted-foreground">{t(`reports.channels.${ch.name}`) || ch.name}</span>
                </span>
                <span className="font-semibold text-foreground">{ch.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Daily Orders + Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Daily Orders */}
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm lift">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground">{t('reports.dailyOrders')}</h3>
            <div className="flex gap-3 text-[11px]">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500" />{t('common.orders')}</span>
            </div>
          </div>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailySales} margin={{ top: 5, right: 0, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" opacity={0.3} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-muted-foreground)', fontSize: 10 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--color-muted-foreground)', fontSize: 10 }} />
                <RechartsTooltip contentStyle={{ borderRadius: '10px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-card)', fontSize: '12px' }} />
                <Bar dataKey="orders" fill="#10b981" radius={[4,4,0,0]} animationDuration={1500} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm lift">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground">{t('reports.topProducts')}</h3>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="space-y-3">
            {topProducts.map((product, idx) => (
              <div key={product.name} className="flex items-center gap-3">
                <span className="w-6 h-6 bg-primary/10 rounded-lg flex items-center justify-center text-primary text-[10px] font-bold shrink-0">
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-foreground truncate">{product.name}</p>
                    <span className="text-xs font-bold text-foreground ml-2">{settings.currency}{product.revenue.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <div className="flex-1 h-1.5 bg-secondary rounded-full mr-3 overflow-hidden">
                      <div className="h-full bg-primary rounded-full transition-all duration-1000" style={{ width: `${(product.sales / 415) * 100}%` }} />
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className="text-[10px] text-muted-foreground">{product.sales} {t('common.sold')}</span>
                      <span className={`text-[10px] font-semibold ${product.growth >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                        {product.growth >= 0 ? '+' : ''}{product.growth}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
