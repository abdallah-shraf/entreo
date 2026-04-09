import React, { useState } from 'react';
import { 
  Plus, Search, Truck, Edit, Trash2, X, AlertTriangle, 
  Phone, Mail, MapPin, UserCheck, UserX, TrendingUp
} from 'lucide-react';
import toast from 'react-hot-toast';
import { cn } from '../components/Sidebar';
import { useLanguage } from '../context/LanguageContext';
import { useSuppliers } from '../context/SuppliersContext';
import { useAudit } from '../context/AuditContext';
import { useAuth } from '../context/AuthContext';

export default function Suppliers() {
  const [searchTerm, setSearchTerm] = useState('');
  const { suppliers, addSupplier, updateSupplier, deleteSupplier } = useSuppliers();
  const { addLog } = useAudit();
  const { user } = useAuth();
  const [statusFilter, setStatusFilter] = useState('All');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const { t } = useLanguage();

  const emptySupplier = { name: '', contact: '', email: '', phone: '', address: '', status: 'Active' };
  const [formData, setFormData] = useState(emptySupplier);
  const [deleteDialog, setDeleteDialog] = useState({ isOpen: false, supplierId: null, supplierName: '' });

  const getStatusLabel = (status) => status === 'Active' ? t('hr.active') : t('suppliers.inactive');

  const filtered = suppliers.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.contact.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const activeCount = suppliers.filter(s => s.status === 'Active').length;
  const totalProducts = suppliers.reduce((sum, s) => sum + s.products, 0);

  const openAddModal = () => {
    setEditingSupplier(null);
    setFormData(emptySupplier);
    setIsModalOpen(true);
  };

  const openEditModal = (supplier) => {
    setEditingSupplier(supplier);
    setFormData({ name: supplier.name, contact: supplier.contact, email: supplier.email, phone: supplier.phone, address: supplier.address, status: supplier.status });
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingSupplier) {
      updateSupplier(editingSupplier.id, formData);
      addLog('Update Supplier', user?.name || 'Unknown', user?.role || 'user', `Updated details for ${formData.name}`);
      toast.success(`${t('suppliers.updateSupplier')} ${t('common.save')}d!`, { style: { borderRadius: '10px', background: 'var(--color-card)', color: 'var(--color-foreground)', border: '1px solid var(--border)' } });
    } else {
      const newSupplier = {
        ...formData,
        id: Math.random().toString(36).substr(2, 9),
        products: 0,
        lastOrder: '-',
      };
      addSupplier(newSupplier);
      addLog('Add Supplier', user?.name || 'Unknown', user?.role || 'user', `Added new supplier: ${newSupplier.name}`);
      toast.success(`${t('suppliers.addSupplier')} ${t('common.save')}d!`, { style: { borderRadius: '10px', background: 'var(--color-card)', color: 'var(--color-foreground)', border: '1px solid var(--border)' } });
    }
    setIsModalOpen(false);
    setFormData(emptySupplier);
    setEditingSupplier(null);
  };

  const confirmDelete = (supplier) => {
    setDeleteDialog({ isOpen: true, supplierId: supplier.id, supplierName: supplier.name });
  };

  const executeDelete = () => {
    deleteSupplier(deleteDialog.supplierId);
    addLog('Delete Supplier', user?.name || 'Unknown', user?.role || 'user', `Deleted supplier: ${deleteDialog.supplierName}`);
    setDeleteDialog({ isOpen: false, supplierId: null, supplierName: '' });
    toast.success(t('common.delete') + 'd', { icon: '🗑️', style: { borderRadius: '10px', background: 'var(--color-card)', color: 'var(--color-foreground)', border: '1px solid var(--border)' } });
  };

  const statusTabs = [
    { key: 'All', label: t('common.all') }, 
    { key: 'Active', label: t('hr.active') }, 
    { key: 'Inactive', label: t('suppliers.inactive') }
  ];

  return (
    <div className="space-y-6 relative animate-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{t('suppliers.title')}</h1>
          <p className="text-muted-foreground mt-1 text-base">{t('suppliers.subtitle')}</p>
        </div>
        <button 
          onClick={openAddModal}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-lg hover:bg-primary-hover transition-colors font-medium shadow-sm active:scale-95"
        >
          <Plus size={18} />
          {t('suppliers.addSupplier')}
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 stagger">
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm lift">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground font-medium">{t('suppliers.totalSuppliers')}</p>
              <p className="text-3xl font-bold text-foreground mt-1">{suppliers.length}</p>
            </div>
            <div className="p-3 bg-primary/10 rounded-xl">
              <Truck className="h-6 w-6 text-primary" />
            </div>
          </div>
        </div>
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm lift">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground font-medium">{t('suppliers.activeSuppliers')}</p>
              <p className="text-3xl font-bold text-foreground mt-1">{activeCount}</p>
            </div>
            <div className="p-3 bg-green-500/10 rounded-xl">
              <UserCheck className="h-6 w-6 text-green-500" />
            </div>
          </div>
        </div>
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm lift">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground font-medium">{t('suppliers.linkedProducts')}</p>
              <p className="text-3xl font-bold text-foreground mt-1">{totalProducts}</p>
            </div>
            <div className="p-3 bg-blue-500/10 rounded-xl">
              <TrendingUp className="h-6 w-6 text-blue-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md group">
          <div className="absolute inset-y-0 ltr:left-0 rtl:right-0 ltr:pl-3 rtl:pr-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          </div>
          <input
            type="text"
            className="block w-full ltr:pl-10 rtl:pr-10 ltr:pr-3 rtl:pl-3 py-2 border border-border rounded-lg leading-5 bg-card text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring sm:text-sm transition-all shadow-sm"
            placeholder={t('suppliers.searchPlaceholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex bg-card border border-border rounded-lg shadow-sm overflow-hidden">
          {statusTabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setStatusFilter(tab.key)}
              className={cn(
                "px-4 py-2 text-sm font-medium transition-all",
                statusFilter === tab.key
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-secondary/50">
              <tr>
                <th className="px-6 py-4 ltr:text-left rtl:text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('suppliers.supplier')}</th>
                <th className="px-6 py-4 ltr:text-left rtl:text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('suppliers.contactInfo')}</th>
                <th className="px-6 py-4 ltr:text-left rtl:text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('common.status')}</th>
                <th className="px-6 py-4 ltr:text-left rtl:text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('suppliers.products')}</th>
                <th className="px-6 py-4 ltr:text-left rtl:text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('suppliers.lastOrder')}</th>
                <th className="relative px-6 py-4"><span className="sr-only">{t('common.actions')}</span></th>
              </tr>
            </thead>
            <tbody className="bg-card divide-y divide-border">
              {filtered.map((supplier) => (
                <tr key={supplier.id} className="hover:bg-secondary/30 transition-colors group">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 flex-shrink-0 bg-primary/10 rounded-lg flex items-center justify-center border border-primary/20">
                        <Truck className="h-5 w-5 text-primary" />
                      </div>
                      <div className="ltr:ml-4 rtl:mr-4">
                        <div className="text-sm font-semibold text-foreground">{supplier.name}</div>
                        <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                          <MapPin className="h-3 w-3" /> {supplier.address}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-foreground">{supplier.contact}</div>
                    <div className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                      <Mail className="h-3 w-3" /> {supplier.email}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                      <Phone className="h-3 w-3" /> {supplier.phone}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={cn(
                      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
                      supplier.status === 'Active'
                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800"
                        : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800"
                    )}>
                      {supplier.status === 'Active' ? <UserCheck className="w-3 h-3 ltr:mr-1 rtl:ml-1" /> : <UserX className="w-3 h-3 ltr:mr-1 rtl:ml-1" />}
                      {getStatusLabel(supplier.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-semibold text-foreground">{supplier.products}</span>
                    <span className="text-xs text-muted-foreground ltr:ml-1 rtl:mr-1">{t('common.items')}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                    {supplier.lastOrder}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap ltr:text-right rtl:text-left">
                    <div className="flex items-center ltr:justify-end rtl:justify-start gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => openEditModal(supplier)}
                        title={t('suppliers.editSupplier')}
                        className="p-1.5 text-muted-foreground hover:text-primary transition-colors rounded-md hover:bg-primary/10"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => confirmDelete(supplier)}
                        title={t('suppliers.deleteSupplier')}
                        className="p-1.5 text-muted-foreground hover:text-destructive transition-colors rounded-md hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center animate-in fade-in duration-300">
            <div className="bg-secondary p-4 rounded-full mb-4">
              <Truck className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">{t('suppliers.noSuppliers')}</h3>
            <p className="text-sm text-muted-foreground mt-1 max-w-sm">
              {searchTerm ? `${t('common.noResults')} "${searchTerm}".` : t('suppliers.addFirstSupplier')}
            </p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {filtered.length > 0 && (
        <div className="flex items-center justify-between border-t border-border pt-4">
          <div className="text-sm text-muted-foreground">
            {t('common.showing')} <span className="font-semibold text-foreground">1</span> {t('common.of')} <span className="font-semibold text-foreground">{filtered.length}</span> {t('common.results')}
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteDialog.isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-card border border-border rounded-xl shadow-lg w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 text-center">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4 border border-red-200">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">{t('suppliers.deleteSupplier')}</h3>
              <p className="text-sm text-muted-foreground">
                {t('inventory.deleteConfirm')} <span className="font-semibold text-foreground">"{deleteDialog.supplierName}"</span>? {t('inventory.cannotUndo')}
              </p>
            </div>
            <div className="flex items-center gap-3 p-4 bg-secondary/50 border-t border-border">
              <button 
                onClick={() => setDeleteDialog({ isOpen: false, supplierId: null, supplierName: '' })}
                className="flex-1 px-4 py-2 border border-border text-foreground text-sm font-medium rounded-md hover:bg-secondary transition-colors bg-card"
              >{t('common.cancel')}</button>
              <button 
                onClick={executeDelete}
                className="flex-1 px-4 py-2 bg-destructive text-destructive-foreground text-sm font-medium rounded-md hover:bg-red-700 transition-colors shadow-sm"
              >{t('common.delete')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-card border border-border rounded-xl shadow-lg w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <h2 className="text-lg font-bold text-foreground">{editingSupplier ? t('suppliers.editSupplier') : t('suppliers.addNewSupplier')}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-muted-foreground hover:bg-secondary hover:text-foreground p-1 rounded-md transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-2">
                <label htmlFor="sup-name" className="text-sm font-medium text-foreground">{t('suppliers.companyName')}</label>
                <input id="sup-name" type="text" required value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-3 py-2 border border-border rounded-md bg-transparent focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all"
                  placeholder="e.g. TechParts Global"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="sup-contact" className="text-sm font-medium text-foreground">{t('suppliers.contactPerson')}</label>
                  <input id="sup-contact" type="text" required value={formData.contact}
                    onChange={(e) => setFormData({...formData, contact: e.target.value})}
                    className="w-full px-3 py-2 border border-border rounded-md bg-transparent focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all"
                    placeholder="Full Name"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="sup-status" className="text-sm font-medium text-foreground">{t('common.status')}</label>
                  <select id="sup-status" value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                    className="w-full px-3 py-2 border border-border rounded-md bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all cursor-pointer"
                  >
                    <option value="Active">{t('hr.active')}</option>
                    <option value="Inactive">{t('suppliers.inactive')}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="sup-email" className="text-sm font-medium text-foreground">{t('settings.email')}</label>
                  <input id="sup-email" type="email" required value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full px-3 py-2 border border-border rounded-md bg-transparent focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all"
                    placeholder="email@company.com"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="sup-phone" className="text-sm font-medium text-foreground">{t('settings.phone')}</label>
                  <input id="sup-phone" type="text" required value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="w-full px-3 py-2 border border-border rounded-md bg-transparent focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all"
                    placeholder="+20 100 000 0000"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="sup-address" className="text-sm font-medium text-foreground">{t('settings.address')}</label>
                <input id="sup-address" type="text" required value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                  className="w-full px-3 py-2 border border-border rounded-md bg-transparent focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all"
                  placeholder="City, Country"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-border text-foreground text-sm font-medium rounded-md hover:bg-secondary transition-colors bg-transparent"
                >{t('common.cancel')}</button>
                <button type="submit"
                  className="px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:bg-primary-hover transition-colors shadow-sm active:scale-95"
                >{editingSupplier ? t('suppliers.updateSupplier') : t('suppliers.saveSupplier')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
