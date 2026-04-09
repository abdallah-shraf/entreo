import React, { useState } from 'react';
import { Clock, Plus, Mail, Trash2, Edit2, CheckCircle2, Play, MessageSquare, TrendingUp, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useInventory } from '../context/InventoryContext';
import { useInvoices } from '../context/InvoicesContext';
import { useCustomers } from '../context/CustomersContext';
import { useSettings } from '../context/SettingsContext';

export default function AutomationSettings() {
  const [automations, setAutomations] = useState([
    { id: 1, type: 'Sales Report', frequency: 'Daily', time: '18:00', recipients: 'admin@erp.com', status: 'Active' },
    { id: 2, type: 'Inventory Alert', frequency: 'Weekly', time: '09:00', recipients: 'store@erp.com', status: 'Active' },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newRule, setNewRule] = useState({ type: 'HR Report', frequency: 'Monthly', time: '08:00', recipients: '' });

  const handleSave = (e) => {
    e.preventDefault();
    setAutomations([...automations, { ...newRule, id: Date.now(), status: 'Active' }]);
    setIsModalOpen(false);
    toast.success('تمت إضافة الأتمتة بنجاح');
  };

  const deleteRule = (id) => {
    setAutomations(automations.filter(a => a.id !== id));
    toast.success('تم حذف الأتمتة');
  };

  const { products } = useInventory();
  const { invoices } = useInvoices();
  const { customers } = useCustomers();
  const { settings } = useSettings();

  const handleRunEndOfDay = () => {
     const today = new Date().toISOString().split('T')[0];
     const todaysInvoices = invoices.filter(i => i.date === today && i.status === 'Paid');
     const revenue = todaysInvoices.reduce((sum, i) => sum + i.total, 0);
     const newCustomersToday = customers.filter(c => c.joinDate === today).length;
     
     const message = `📊 *End of Day Report: ${settings?.storeName || 'Smart ERP'}*\n\n📅 Date: ${today}\n💰 Today's Revenue: ${settings?.currency || '$'}${revenue}\n🧾 Orders Completed: ${todaysInvoices.length}\n👤 New Customers: ${newCustomersToday}\n\n_Generated automatically by Smart ERP Automation_`;
     
     const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
     window.open(url, '_blank');
     toast.success('WhatsApp Report Generated!');
  };

  const handleRunLowStock = () => {
     const lowItems = products.filter(p => p.totalStock <= p.minStock && p.minStock > 0);
     if(lowItems.length === 0) {
        toast.success('All inventory levels are looking good!', { icon: '✅' });
        return;
     }
     
     const message = `⚠️ *Low Stock Alert - ${settings?.storeName || 'Smart ERP'}*\n\nThe following items require immediate restock:\n\n${lowItems.map(p => `• ${p.name} (Only ${p.totalStock} left - Min: ${p.minStock})`).join('\n')}\n\n_Please process POs for these items today._`;
     
     const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
     window.open(url, '_blank');
     toast.success('WhatsApp Alert Generated!');
  };

  return (
    <div className="space-y-6 animate-page">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Automation Hub</h1>
          <p className="text-muted-foreground mt-1 text-base">إعداد التقارير التلقائية ومهام النظام الدورية (AI-Powered)</p>
        </div>
        <button className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-lg hover:bg-primary-hover shadow-sm transition-all" onClick={() => setIsModalOpen(true)}>
          <Plus size={18} /> إضافة أتمتة جديدة
        </button>
      </div>

      {/* One-Click Manual Triggers */}
      <h2 className="text-lg font-bold text-foreground mt-8">Manual WhatsApp Triggers</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm lift flex flex-col justify-between">
          <div className="flex items-start gap-3 mb-4">
            <div className="p-2.5 bg-green-500/10 text-green-600 rounded-xl"><MessageSquare size={20} /></div>
            <div>
              <h3 className="font-bold text-foreground">End of Day Sales Report</h3>
              <p className="text-xs text-muted-foreground mt-1 leading-tight">Calculates today's total revenue, paid orders, and new customers. Generates a WhatsApp message to send to the owner.</p>
            </div>
          </div>
          <button onClick={handleRunEndOfDay} className="w-full py-2.5 bg-secondary hover:bg-green-500/10 hover:text-green-600 text-foreground text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 border border-border group">
            <Play size={16} className="text-muted-foreground group-hover:text-green-500 transition-colors" /> Run Now
          </button>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 shadow-sm lift flex flex-col justify-between">
          <div className="flex items-start gap-3 mb-4">
            <div className="p-2.5 bg-amber-500/10 text-amber-600 rounded-xl"><AlertTriangle size={20} /></div>
            <div>
              <h3 className="font-bold text-foreground">Supplier Low Stock Alert</h3>
              <p className="text-xs text-muted-foreground mt-1 leading-tight">Scans all inventory items mapped below their minimum thresholds and drafts a restock request dynamically.</p>
            </div>
          </div>
          <button onClick={handleRunLowStock} className="w-full py-2.5 bg-secondary hover:bg-amber-500/10 hover:text-amber-600 text-foreground text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 border border-border group">
            <Play size={16} className="text-muted-foreground group-hover:text-amber-500 transition-colors" /> Run Now
          </button>
        </div>
      </div>

      <h2 className="text-lg font-bold text-foreground mt-8 pt-4 border-t border-border">Scheduled Tasks (Mock)</h2>
      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden auto-slide-up">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-secondary/50">
              <tr>
                <th className="px-6 py-4 ltr:text-left rtl:text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">نوع التقرير / المهمة</th>
                <th className="px-6 py-4 ltr:text-left rtl:text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">التكرار والوقت</th>
                <th className="px-6 py-4 ltr:text-left rtl:text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">البريد الإلكتروني للوجهة</th>
                <th className="px-6 py-4 ltr:text-left rtl:text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">الحالة</th>
                <th className="relative px-6 py-4"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="bg-card divide-y divide-border">
              {automations.map(a => (
                <tr key={a.id} className="hover:bg-secondary/20 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-foreground">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-lg text-primary shadow-sm"><Mail size={16} /></div>
                      {a.type}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                    <div className="flex items-center gap-2"><Clock size={16} className="text-primary/70" /> {a.frequency} <span className="text-muted-foreground">({a.time})</span></div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground font-medium">{a.recipients}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400">
                      <CheckCircle2 size={14} /> {a.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap ltr:text-right rtl:text-left text-sm">
                    <div className="flex gap-2 justify-end">
                      <button className="p-2 text-muted-foreground hover:bg-primary/10 hover:text-primary rounded-lg transition-colors"><Edit2 size={16} /></button>
                      <button className="p-2 text-muted-foreground hover:bg-red-500/10 hover:text-red-500 rounded-lg transition-colors" onClick={() => deleteRule(a.id)}><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {automations.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-muted-foreground">لا توجد مهام مجدولة حالياً.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-md p-6 animate-in zoom-in-95 duration-200">
            <h2 className="text-xl font-bold text-foreground mb-6">إنشاء مهمة أتمتة جديدة</h2>
            <form onSubmit={handleSave} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-foreground">نوع التقرير المجدول</label>
                <select className="w-full px-3 py-2 border border-border rounded-lg bg-secondary text-sm focus:ring-2 focus:ring-primary outline-none transition-all" value={newRule.type} onChange={e => setNewRule({...newRule, type: e.target.value})}>
                  <option>Sales Report</option>
                  <option>Inventory Alert (AI Predicted)</option>
                  <option>HR Summary</option>
                  <option>Financial Statement</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-foreground">دورة التكرار</label>
                  <select className="w-full px-3 py-2 border border-border rounded-lg bg-secondary text-sm focus:ring-2 focus:ring-primary outline-none transition-all" value={newRule.frequency} onChange={e => setNewRule({...newRule, frequency: e.target.value})}>
                    <option>Daily</option>
                    <option>Weekly</option>
                    <option>Monthly</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-foreground">وقت التنفيذ</label>
                  <input type="time" className="w-full px-3 py-2 border border-border rounded-lg bg-secondary text-sm focus:ring-2 focus:ring-primary outline-none transition-all" value={newRule.time} onChange={e => setNewRule({...newRule, time: e.target.value})} required />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-foreground">البريد الإلكتروني للوجهة</label>
                <input type="email" placeholder="example@domain.com" className="w-full px-3 py-2 border border-border rounded-lg bg-secondary text-sm focus:ring-2 focus:ring-primary outline-none transition-all" value={newRule.recipients} onChange={e => setNewRule({...newRule, recipients: e.target.value})} required />
                <p className="text-[11px] text-muted-foreground mt-1">يُسمح بريد إلكتروني واحد حالياً. للتعدد استخدم فاصلة (,)</p>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-border mt-6">
                <button type="button" className="px-4 py-2 border border-border rounded-lg text-sm font-medium hover:bg-secondary transition-colors" onClick={() => setIsModalOpen(false)}>إلغاء</button>
                <button type="submit" className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary-hover shadow-sm transition-all active:scale-95">تأكيد الأتمتة</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
