import React, { useState } from 'react';
import { 
  Plus, Search, Edit, Trash2, AlertTriangle, Eye, User, Mail, Phone, MapPin, ShoppingBag, DollarSign, UserPlus
} from 'lucide-react';
import toast from 'react-hot-toast';
import { cn } from '../components/Sidebar';
import AddCustomerModal from '../components/customers/AddCustomerModal';
import CustomerProfileModal from '../components/customers/CustomerProfileModal';
import EmptyState from '../components/EmptyState';
import { useLanguage } from '../context/LanguageContext';
import { useCustomers } from '../context/CustomersContext';
import { useAudit } from '../context/AuditContext';
import { useAuth } from '../context/AuthContext';

const emptyCustomer = { name: '', email: '', phone: '', address: '', status: 'Active' };

export default function Customers() {
  const { customers, addCustomer, updateCustomer, deleteCustomer } = useCustomers();
  const { addLog } = useAudit();
  const { user } = useAuth();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewingCustomer, setViewingCustomer] = useState(null);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [formData, setFormData] = useState(emptyCustomer);
  const [deleteDialog, setDeleteDialog] = useState({ isOpen: false, customerId: null, customerName: '' });
  const { t } = useLanguage();

  const getTier = (points) => {
    const pts = points || 0;
    if (pts >= 300) return { label: 'crm.gold', icon: '🥇', color: 'text-yellow-600 bg-yellow-100 border-yellow-200 dark:bg-yellow-600/20 dark:text-yellow-400' };
    if (pts >= 100) return { label: 'crm.silver', icon: '🥈', color: 'text-slate-600 bg-slate-100 border-slate-200 dark:bg-slate-700/30 dark:text-slate-300' };
    return { label: 'crm.bronze', icon: '🥉', color: 'text-amber-700 bg-amber-50 border-amber-200 dark:bg-amber-900/30 dark:text-amber-500' };
  };

  const filtered = customers.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(searchTerm.toLowerCase()) || c.phone.includes(searchTerm);
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const activeCount = customers.filter(c => c.status === 'Active').length;
  const totalRevenue = customers.reduce((sum, c) => sum + c.totalSpent, 0);

  const openAddModal = () => { setEditingCustomer(null); setFormData(emptyCustomer); setIsModalOpen(true); };
  const openEditModal = (customer) => { setEditingCustomer(customer); setFormData({ name: customer.name, email: customer.email, phone: customer.phone, address: customer.address, status: customer.status }); setIsModalOpen(true); };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingCustomer) {
      updateCustomer(editingCustomer.id, formData);
      addLog('Update Customer', user?.name || 'Unknown', user?.role || 'user', `Updated customer ${formData.name}`);
      toast.success('Customer updated!', { style: { borderRadius: '10px', background: 'var(--color-card)', color: 'var(--color-foreground)', border: '1px solid var(--border)' } });
    } else {
      const newCustomer = { ...formData, id: Math.random().toString(36).substr(2, 9), totalPurchases: 0, totalSpent: 0, joinDate: new Date().toISOString().split('T')[0] };
      addCustomer(newCustomer);
      addLog('Add Customer', user?.name || 'Unknown', user?.role || 'user', `Added new customer ${formData.name}`);
      toast.success('Customer added!', { style: { borderRadius: '10px', background: 'var(--color-card)', color: 'var(--color-foreground)', border: '1px solid var(--border)' } });
    }
    setIsModalOpen(false); setFormData(emptyCustomer); setEditingCustomer(null);
  };

  const confirmDelete = (customer) => setDeleteDialog({ isOpen: true, customerId: customer.id, customerName: customer.name });
  const executeDelete = () => {
    deleteCustomer(deleteDialog.customerId);
    addLog('Delete Customer', user?.name || 'Unknown', user?.role || 'user', `Deleted customer ${deleteDialog.customerName}`);
    setDeleteDialog({ isOpen: false, customerId: null, customerName: '' });
    toast.success('Customer removed', { icon: '🗑️', style: { borderRadius: '10px', background: 'var(--color-card)', color: 'var(--color-foreground)', border: '1px solid var(--border)' } });
  };

  return (
    <div className="space-y-6 relative animate-page">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{t('customers.title')}</h1>
          <p className="text-muted-foreground mt-1 text-base">{t('customers.subtitle')}</p>
        </div>
        <button onClick={openAddModal} className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-lg hover:bg-primary-hover transition-colors font-medium shadow-sm active:scale-95">
          <UserPlus size={18} /> {t('customers.addCustomer')}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 stagger">
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm lift">
          <div className="flex items-center justify-between">
            <div><p className="text-sm text-muted-foreground font-medium">{t('customers.totalCustomers')}</p><p className="text-3xl font-bold text-foreground mt-1">{customers.length}</p></div>
            <div className="p-3 bg-primary/10 rounded-xl"><User className="h-6 w-6 text-primary" /></div>
          </div>
        </div>
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm lift">
          <div className="flex items-center justify-between">
            <div><p className="text-sm text-muted-foreground font-medium">{t('customers.activeCustomers')}</p><p className="text-3xl font-bold text-foreground mt-1">{activeCount}</p></div>
            <div className="p-3 bg-green-500/10 rounded-xl"><ShoppingBag className="h-6 w-6 text-green-500" /></div>
          </div>
        </div>
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm lift">
          <div className="flex items-center justify-between">
            <div><p className="text-sm text-muted-foreground font-medium">{t('customers.totalRevenue')}</p><p className="text-3xl font-bold text-foreground mt-1">${totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</p></div>
            <div className="p-3 bg-blue-500/10 rounded-xl"><DollarSign className="h-6 w-6 text-blue-500" /></div>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md group">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><Search className="h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" /></div>
          <input type="text" className="block w-full pl-10 pr-3 py-2 border border-border rounded-lg leading-5 bg-card text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring sm:text-sm transition-all shadow-sm"
            placeholder={t('customers.searchPlaceholder')} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
        <div className="flex bg-card border border-border rounded-lg shadow-sm overflow-hidden">
          {[{ key: 'All', label: t('common.all') }, { key: 'Active', label: t('hr.active') }, { key: 'Inactive', label: 'Inactive' }].map(tab => (
            <button key={tab.key} onClick={() => setStatusFilter(tab.key)}
              className={cn("px-4 py-2 text-sm font-medium transition-all", statusFilter === tab.key ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground hover:bg-secondary")}>{tab.label}</button>
          ))}
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-secondary/50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('customers.customer')}</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('customers.contact')}</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('common.status')}</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('customers.purchases')}</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('customers.totalSpent')}</th>
                <th className="relative px-6 py-4"><span className="sr-only">{t('common.actions')}</span></th>
              </tr>
            </thead>
            <tbody className="bg-card divide-y divide-border">
              {filtered.map((customer) => (
                <tr key={customer.id} className="hover:bg-secondary/30 transition-colors group">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 flex-shrink-0 bg-primary/10 rounded-full flex items-center justify-center border border-primary/20 text-primary font-bold text-sm">{customer.name.charAt(0)}</div>
                      <div className="ml-4 flex-1">
                        <div className="text-sm font-semibold text-foreground flex items-center gap-2">
                           {customer.name}
                           {(() => {
                             const tier = getTier(customer.points);
                             return (
                               <span className={cn("text-[10px] flex items-center gap-1 font-bold px-1.5 py-0.5 rounded-md border", tier.color)} title={`${customer.points || 0} ${t('crm.points') || 'pts'}`}>
                                 {tier.icon} {t(tier.label) || tier.label.split('.')[1]}
                               </span>
                             );
                           })()}
                           {customer.totalPurchases === 0 && <span title="High Churn Risk" className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-2">
                           <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {customer.address}</span>
                           <span className="font-bold text-primary opacity-80 border-l border-border pl-2">{customer.points || 0} {t('crm.points') || 'pts'}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-xs text-muted-foreground flex items-center gap-1"><Mail className="h-3 w-3" /> {customer.email}</div>
                    <div className="text-xs text-muted-foreground mt-1 flex items-center gap-1"><Phone className="h-3 w-3" /> {customer.phone}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
                      customer.status === 'Active' ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800"
                        : "bg-gray-100 text-gray-600 dark:bg-gray-900/30 dark:text-gray-400 border-gray-200 dark:border-gray-700"
                    )}>{customer.status}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-semibold text-foreground">{customer.totalPurchases}</span>
                    <span className="text-xs text-muted-foreground ml-1">{t('common.orders')}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-foreground">${customer.totalSpent.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <a href={`https://wa.me/${customer.phone.replace(/\D/g, '')}?text=${encodeURIComponent('Hello ' + customer.name + ', we have a special offer for your loyalty tier!')}`} 
                         target="_blank" rel="noreferrer" title={t('crm.message') || 'Message Whatsapp'} 
                         className="p-1.5 text-emerald-500 hover:text-emerald-600 transition-colors rounded-md hover:bg-emerald-500/10">
                         <Phone className="h-4 w-4" />
                      </a>
                      <button onClick={() => setViewingCustomer(customer)} title="Profile Insights" className="p-1.5 text-muted-foreground hover:text-green-500 transition-colors rounded-md hover:bg-green-500/10"><Eye className="h-4 w-4" /></button>
                      <button onClick={() => openEditModal(customer)} title={t('common.edit')} className="p-1.5 text-muted-foreground hover:text-primary transition-colors rounded-md hover:bg-primary/10"><Edit className="h-4 w-4" /></button>
                      <button onClick={() => confirmDelete(customer)} title={t('common.delete')} className="p-1.5 text-muted-foreground hover:text-destructive transition-colors rounded-md hover:bg-destructive/10"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <EmptyState 
            icon={User}
            title={t('customers.noCustomers')}
            description={searchTerm ? `${t('search.noResults')} "${searchTerm}".` : t('customers.addFirst')}
            actionLabel={searchTerm ? t('common.clearSearch') || 'Clear Search' : t('customers.addCustomer')}
            onAction={searchTerm ? () => setSearchTerm('') : openAddModal}
          />
        )}
      </div>

      {/* Delete Dialog */}
      {deleteDialog.isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-card border border-border rounded-xl shadow-lg w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 text-center">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4 border border-red-200"><AlertTriangle className="h-6 w-6 text-red-600" /></div>
              <h3 className="text-lg font-bold text-foreground mb-2">{t('customers.deleteCustomer')}</h3>
              <p className="text-sm text-muted-foreground">{t('customers.deleteConfirm')} <span className="font-semibold text-foreground">"{deleteDialog.customerName}"</span>?</p>
            </div>
            <div className="flex items-center gap-3 p-4 bg-secondary/50 border-t border-border">
              <button onClick={() => setDeleteDialog({ isOpen: false, customerId: null, customerName: '' })} className="flex-1 px-4 py-2 border border-border text-foreground text-sm font-medium rounded-md hover:bg-secondary transition-colors bg-card">{t('common.cancel')}</button>
              <button onClick={executeDelete} className="flex-1 px-4 py-2 bg-destructive text-destructive-foreground text-sm font-medium rounded-md hover:bg-red-700 transition-colors shadow-sm">{t('common.delete')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal Component */}
      <AddCustomerModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        formData={formData} 
        setFormData={setFormData} 
        onSubmit={handleSubmit} 
        isEditing={!!editingCustomer} 
      />

      {/* Customer Profile / CRM Modal Component */}
      <CustomerProfileModal 
        customer={viewingCustomer} 
        onClose={() => setViewingCustomer(null)} 
      />
    </div>
  );
}
