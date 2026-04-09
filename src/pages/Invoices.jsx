import React, { useState } from 'react';
import { 
  Plus, Search, FileText, Eye, X, Printer, Download,
  DollarSign, Clock, CheckCircle, AlertCircle, 
  Calendar, Hash, User, Trash2, MessageCircle, ShieldCheck
} from 'lucide-react';
import QRCodeDisplay from '../components/QRCodeDisplay';
import toast from 'react-hot-toast';
import { cn } from '../components/Sidebar';
import { useLanguage } from '../context/LanguageContext';
import { exportToCSV, handlePrint } from '../utils/exportUtils';
import { useInvoices } from '../context/InvoicesContext';
import { useSettings } from '../context/SettingsContext';
import { useAudit } from '../context/AuditContext';
import { useAuth } from '../context/AuthContext';
import EmptyState from '../components/EmptyState';

const emptyLineItem = { name: '', qty: 1, price: 0 };

export default function Invoices() {
  const { invoices, addInvoice } = useInvoices();
  const { settings } = useSettings();
  const { addLog } = useAudit();
  const { user } = useAuth();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [previewInvoice, setPreviewInvoice] = useState(null);
  const [newInvoice, setNewInvoice] = useState({ customer: '', dueDate: '' });
  const [lineItems, setLineItems] = useState([{ ...emptyLineItem }]);
  const { t } = useLanguage();

  const filtered = invoices.filter(inv => {
    const matchesSearch = inv.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.customer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || inv.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const paidTotal = invoices.filter(i => i.status === 'Paid').reduce((s, i) => s + i.total, 0);
  const pendingTotal = invoices.filter(i => i.status === 'Pending').reduce((s, i) => s + i.total, 0);
  const overdueTotal = invoices.filter(i => i.status === 'Overdue').reduce((s, i) => s + i.total, 0);

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Paid': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800';
      case 'Pending': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800';
      case 'Overdue': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800';
      default: return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Paid': return <CheckCircle className="w-3 h-3 mr-1" />;
      case 'Pending': return <Clock className="w-3 h-3 mr-1" />;
      case 'Overdue': return <AlertCircle className="w-3 h-3 mr-1" />;
      default: return null;
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'Paid': return t('invoices.paid');
      case 'Pending': return t('invoices.pending');
      case 'Overdue': return t('invoices.overdue');
      default: return status;
    }
  };

  const addLineItem = () => setLineItems([...lineItems, { ...emptyLineItem }]);
  const removeLineItem = (idx) => setLineItems(lineItems.filter((_, i) => i !== idx));
  const updateLineItem = (idx, field, value) => {
    setLineItems(lineItems.map((item, i) => i === idx ? { ...item, [field]: value } : item));
  };

  const invoiceSubtotal = lineItems.reduce((s, item) => s + (parseFloat(item.price) || 0) * (parseInt(item.qty) || 0), 0);
  const invoiceTax = invoiceSubtotal * 0.14;
  const invoiceTotal = invoiceSubtotal + invoiceTax;

  const handleCreateInvoice = (e) => {
    e.preventDefault();
    const validItems = lineItems.filter(item => item.name && item.qty > 0 && item.price > 0);
    if (validItems.length === 0) {
      toast.error('Add at least one line item', { style: { borderRadius: '10px', background: 'var(--color-card)', color: 'var(--color-foreground)', border: '1px solid var(--border)' } });
      return;
    }
    const invoice = {
      id: Math.random().toString(36).substr(2, 9),
      number: `INV-2026-${String(invoices.length + 1).padStart(3, '0')}`,
      customer: newInvoice.customer,
      date: new Date().toISOString().split('T')[0],
      dueDate: newInvoice.dueDate,
      items: validItems.map(i => ({ name: i.name, qty: parseInt(i.qty), price: parseFloat(i.price) })),
      status: 'Pending',
      total: invoiceTotal,
    };
    addInvoice(invoice);
    addLog('Create Invoice', user?.name || 'Unknown', user?.role || 'user', `Created invoice ${invoice.number} for ${invoice.customer}`);
    setIsCreateOpen(false);
    setNewInvoice({ customer: '', dueDate: '' });
    setLineItems([{ ...emptyLineItem }]);
    toast.success('Invoice created!', { icon: '🧾', style: { borderRadius: '10px', background: 'var(--color-card)', color: 'var(--color-foreground)', border: '1px solid var(--border)' } });
  };

  const handleExport = () => {
    const exportData = filtered.map(inv => ({
      'Invoice Number': inv.number,
      'Customer': inv.customer,
      'Date': inv.date,
      'Due Date': inv.dueDate,
      'Status': inv.status,
      'Items Count': inv.items.length,
      'Total Amount': inv.total
    }));
    exportToCSV(exportData, 'Invoices_Report.csv');
    toast.success(t('reports.export') + '...', { icon: '📊' });
  };

  const shareViaWhatsApp = () => {
    if (!previewInvoice) return;
    const text = `🧾 *Invoice ${previewInvoice.number}*\n\n*Customer:* ${previewInvoice.customer}\n*Total:* $${previewInvoice.total.toFixed(2)}\n*Due Date:* ${previewInvoice.dueDate}\n\nPlease review and process your payment. Thank you!`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const filterTabs = [
    { key: 'All', label: t('common.all') },
    { key: 'Paid', label: t('invoices.paid') },
    { key: 'Pending', label: t('invoices.pending') },
    { key: 'Overdue', label: t('invoices.overdue') },
  ];

  return (
    <div className="space-y-6 relative animate-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{t('invoices.title')}</h1>
          <p className="text-muted-foreground mt-1 text-base">{t('invoices.subtitle')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={handleExport} className="flex items-center gap-2 bg-secondary text-foreground border border-border px-3 py-2.5 rounded-lg hover:bg-secondary/80 transition-colors font-medium shadow-sm active:scale-95">
            <Download size={18} />
            <span className="hidden sm:inline">{t('reports.export')}</span>
          </button>
          <button 
            onClick={() => { setNewInvoice({ customer: '', dueDate: '' }); setLineItems([{ ...emptyLineItem }]); setIsCreateOpen(true); }}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-lg hover:bg-primary-hover transition-colors font-medium shadow-sm active:scale-95"
          >
            <Plus size={18} />
            {t('invoices.createInvoice')}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 stagger">
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm lift">
          <div className="flex items-center justify-between">
            <div><p className="text-sm text-muted-foreground font-medium">{t('invoices.paid')}</p><p className="text-3xl font-bold text-green-600 dark:text-green-400 mt-1">${paidTotal.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</p></div>
            <div className="p-3 bg-green-500/10 rounded-xl"><CheckCircle className="h-6 w-6 text-green-500" /></div>
          </div>
        </div>
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm lift">
          <div className="flex items-center justify-between">
            <div><p className="text-sm text-muted-foreground font-medium">{t('invoices.pending')}</p><p className="text-3xl font-bold text-amber-600 dark:text-amber-400 mt-1">${pendingTotal.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</p></div>
            <div className="p-3 bg-amber-500/10 rounded-xl"><Clock className="h-6 w-6 text-amber-500" /></div>
          </div>
        </div>
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm lift">
          <div className="flex items-center justify-between">
            <div><p className="text-sm text-muted-foreground font-medium">{t('invoices.overdue')}</p><p className="text-3xl font-bold text-red-600 dark:text-red-400 mt-1">${overdueTotal.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</p></div>
            <div className="p-3 bg-red-500/10 rounded-xl"><AlertCircle className="h-6 w-6 text-red-500" /></div>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md group">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><Search className="h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" /></div>
          <input type="text" className="block w-full pl-10 pr-3 py-2 border border-border rounded-lg leading-5 bg-card text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring sm:text-sm transition-all shadow-sm"
            placeholder={t('invoices.searchPlaceholder')} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
        <div className="flex bg-card border border-border rounded-lg shadow-sm overflow-hidden">
          {filterTabs.map(tab => (
            <button key={tab.key} onClick={() => setStatusFilter(tab.key)}
              className={cn("px-4 py-2 text-sm font-medium transition-all",
                statusFilter === tab.key ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              )}>{tab.label}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-secondary/50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('invoices.invoice')}</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('invoices.customer')}</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('invoices.date')}</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('common.status')}</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('invoices.amount')}</th>
                <th className="relative px-6 py-4"><span className="sr-only">{t('common.actions')}</span></th>
              </tr>
            </thead>
            <tbody className="bg-card divide-y divide-border">
              {filtered.map((inv) => (
                <tr key={inv.id} className="hover:bg-secondary/30 transition-colors group">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 flex-shrink-0 bg-primary/10 rounded-lg flex items-center justify-center border border-primary/20"><FileText className="h-5 w-5 text-primary" /></div>
                      <div className="ml-4">
                        <div className="text-sm font-bold text-foreground font-mono">{inv.number}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">{inv.items.length} {t('common.items')}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2 text-sm font-medium text-foreground"><User className="h-4 w-4 text-muted-foreground" />{inv.customer}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-foreground flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5 text-muted-foreground" />{inv.date}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{t('invoices.dueDate')}: {inv.dueDate}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border", getStatusStyle(inv.status))}>
                      {getStatusIcon(inv.status)}
                      {getStatusLabel(inv.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-foreground">${inv.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => setPreviewInvoice(inv)} title={t('invoices.preview')} className="p-1.5 text-muted-foreground hover:text-primary transition-colors rounded-md hover:bg-primary/10"><Eye className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <EmptyState 
            icon={FileText}
            title={t('invoices.noInvoices')}
            description={searchTerm ? `${t('search.noResults')} "${searchTerm}".` : t('invoices.createFirst')}
            actionLabel={searchTerm ? t('common.clearSearch') || 'Clear Search' : t('invoices.createInvoice')}
            onAction={searchTerm ? () => setSearchTerm('') : () => setIsCreateOpen(true)}
          />
        )}
      </div>

      {/* Invoice Preview Modal */}
      {previewInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-card border border-border rounded-xl shadow-lg w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200" id="invoice-preview">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border print:hidden">
              <h2 className="text-lg font-bold text-foreground">{t('invoices.preview')}</h2>
              <div className="flex items-center gap-2">
                <button onClick={shareViaWhatsApp} className="flex items-center gap-1.5 text-sm font-medium text-green-600 hover:bg-green-50 px-3 py-1.5 rounded-md transition-colors dark:text-green-500 dark:hover:bg-green-500/10">
                  <MessageCircle className="h-4 w-4" /> Share
                </button>
                <button onClick={handlePrint} className="flex items-center gap-1.5 text-sm font-medium text-primary hover:bg-primary/10 px-3 py-1.5 rounded-md transition-colors">
                  <Printer className="h-4 w-4" /> {t('invoices.print')}
                </button>
                <button onClick={() => setPreviewInvoice(null)} className="text-muted-foreground hover:bg-secondary hover:text-foreground p-1 rounded-md transition-colors"><X size={20} /></button>
              </div>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold text-foreground">ERP<span className="text-primary">System</span></h3>
                  <p className="text-xs text-muted-foreground mt-1">Enterprise Resource Planning</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold font-mono text-foreground">{previewInvoice.number}</p>
                  <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border mt-1", getStatusStyle(previewInvoice.status))}>
                    {getStatusIcon(previewInvoice.status)}
                    {getStatusLabel(previewInvoice.status)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-secondary/30 p-4 rounded-lg border border-border">
                <div>
                  <p className="text-xs uppercase text-muted-foreground font-semibold tracking-wider">{t('invoices.billTo')}</p>
                  <p className="text-sm font-semibold text-foreground mt-1">{previewInvoice.customer}</p>
                </div>
                <div className="text-right">
                  <div>
                    <p className="text-xs uppercase text-muted-foreground font-semibold tracking-wider">{t('invoices.invoiceDate')}</p>
                    <p className="text-sm text-foreground mt-1">{previewInvoice.date}</p>
                  </div>
                  <div className="mt-2">
                    <p className="text-xs uppercase text-muted-foreground font-semibold tracking-wider">{t('invoices.dueDate')}</p>
                    <p className="text-sm text-foreground mt-1">{previewInvoice.dueDate}</p>
                  </div>
                </div>
              </div>

              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 text-xs font-semibold text-muted-foreground uppercase">{t('invoices.item')}</th>
                    <th className="text-center py-2 text-xs font-semibold text-muted-foreground uppercase">{t('invoices.qty')}</th>
                    <th className="text-right py-2 text-xs font-semibold text-muted-foreground uppercase">{t('inventory.price')}</th>
                    <th className="text-right py-2 text-xs font-semibold text-muted-foreground uppercase">{t('pos.total')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {previewInvoice.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 font-medium text-foreground">{item.name}</td>
                      <td className="py-2.5 text-center text-muted-foreground">{item.qty}</td>
                      <td className="py-2.5 text-right text-muted-foreground">${item.price.toFixed(2)}</td>
                      <td className="py-2.5 text-right font-semibold text-foreground">${(item.qty * item.price).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="border-t border-border pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t('invoices.subtotal')}</span>
                  <span className="text-foreground font-medium">${previewInvoice.items.reduce((s, i) => s + i.qty * i.price, 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t('invoices.taxRate')}</span>
                  <span className="text-foreground font-medium">${(previewInvoice.items.reduce((s, i) => s + i.qty * i.price, 0) * 0.14).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold border-t border-border pt-2">
                  <span className="text-foreground">{t('pos.total')}</span>
                  <span className="text-primary">${previewInvoice.total.toFixed(2)}</span>
                </div>
              </div>

              {/* ──── E-Invoice QR Code ──── */}
              {settings.eInvoiceEnabled !== false && (
                <div className="border-t border-border pt-5 mt-2">
                  <div className="flex flex-col items-center">
                    <QRCodeDisplay 
                      invoice={{
                        total: previewInvoice.total,
                        tax: previewInvoice.tax || (previewInvoice.items.reduce((s, i) => s + i.qty * i.price, 0) * 0.14),
                        timestamp: previewInvoice.timestamp || previewInvoice.date + 'T00:00:00',
                      }}
                      settings={settings}
                      size="invoice"
                      showBadge={true}
                    />
                    {settings.vatNumber && (
                      <div className="flex items-center gap-1.5 mt-2 px-3 py-1.5 bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-lg">
                        <ShieldCheck className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />
                        <span className="text-[11px] font-semibold text-green-700 dark:text-green-400">
                          {t('einvoice.vatNumber')}: {settings.vatNumber}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create Invoice Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-card border border-border rounded-xl shadow-lg w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
              <h2 className="text-lg font-bold text-foreground">{t('invoices.createInvoice')}</h2>
              <button onClick={() => setIsCreateOpen(false)} className="text-muted-foreground hover:bg-secondary hover:text-foreground p-1 rounded-md transition-colors"><X size={20} /></button>
            </div>
            
            <form onSubmit={handleCreateInvoice} className="p-6 space-y-4 overflow-y-auto flex-1">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="inv-customer" className="text-sm font-medium text-foreground">{t('invoices.customer')}</label>
                  <input id="inv-customer" type="text" required value={newInvoice.customer}
                    onChange={(e) => setNewInvoice({...newInvoice, customer: e.target.value})}
                    className="w-full px-3 py-2 border border-border rounded-md bg-transparent focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all"
                    placeholder="Customer name" />
                </div>
                <div className="space-y-2">
                  <label htmlFor="inv-due" className="text-sm font-medium text-foreground">{t('invoices.dueDate')}</label>
                  <input id="inv-due" type="date" required value={newInvoice.dueDate}
                    onChange={(e) => setNewInvoice({...newInvoice, dueDate: e.target.value})}
                    className="w-full px-3 py-2 border border-border rounded-md bg-transparent focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all" />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-foreground">{t('invoices.lineItems')}</label>
                  <button type="button" onClick={addLineItem}
                    className="text-xs font-medium text-primary hover:text-primary-hover flex items-center gap-1 transition-colors"><Plus className="h-3 w-3" /> {t('invoices.addItem')}</button>
                </div>
                
                <div className="space-y-2">
                  {lineItems.map((item, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <input type="text" placeholder={t('invoices.item')} required value={item.name}
                        onChange={(e) => updateLineItem(idx, 'name', e.target.value)}
                        className="flex-1 px-3 py-2 border border-border rounded-md bg-transparent focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all" />
                      <input type="number" placeholder={t('invoices.qty')} min="1" required value={item.qty}
                        onChange={(e) => updateLineItem(idx, 'qty', e.target.value)}
                        className="w-16 px-2 py-2 border border-border rounded-md bg-transparent focus:outline-none focus:ring-2 focus:ring-primary text-sm text-center transition-all" />
                      <input type="number" placeholder={t('inventory.price')} min="0" step="0.01" required value={item.price}
                        onChange={(e) => updateLineItem(idx, 'price', e.target.value)}
                        className="w-24 px-2 py-2 border border-border rounded-md bg-transparent focus:outline-none focus:ring-2 focus:ring-primary text-sm text-right transition-all" />
                      {lineItems.length > 1 && (
                        <button type="button" onClick={() => removeLineItem(idx)}
                          className="p-1.5 text-muted-foreground hover:text-destructive rounded-md hover:bg-destructive/10 transition-colors"><Trash2 className="h-3.5 w-3.5" /></button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-secondary/30 p-4 rounded-lg border border-border space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t('invoices.subtotal')}</span>
                  <span className="text-foreground font-medium">${invoiceSubtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t('invoices.taxRate')}</span>
                  <span className="text-foreground font-medium">${invoiceTax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-base font-bold border-t border-border pt-2">
                  <span className="text-foreground">{t('pos.total')}</span>
                  <span className="text-primary">${invoiceTotal.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border mt-2">
                <button type="button" onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 border border-border text-foreground text-sm font-medium rounded-md hover:bg-secondary transition-colors bg-transparent">{t('common.cancel')}</button>
                <button type="submit"
                  className="px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:bg-primary-hover transition-colors shadow-sm active:scale-95">{t('invoices.createInvoice')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
