import React from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function AddCustomerModal({ isOpen, onClose, formData, setFormData, onSubmit, isEditing }) {
  const { t } = useLanguage();
  
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-card border border-border rounded-xl shadow-lg w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="text-lg font-bold text-foreground">
            {isEditing ? t('customers.editCustomer') : t('customers.addNewCustomer')}
          </h2>
          <button onClick={onClose} className="text-muted-foreground hover:bg-secondary hover:text-foreground p-1 rounded-md transition-colors">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={onSubmit} className="p-6 space-y-4">
          <div className="space-y-2">
            <label htmlFor="cust-name" className="text-sm font-medium text-foreground">{t('customers.companyName')}</label>
            <input 
              id="cust-name" type="text" required 
              value={formData.name} 
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="w-full px-3 py-2 border border-border rounded-md bg-transparent focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all" 
              placeholder="e.g. Cairo Tech Hub" 
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="cust-email" className="text-sm font-medium text-foreground">{t('settings.email')}</label>
              <input 
                id="cust-email" type="email" required 
                value={formData.email} 
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full px-3 py-2 border border-border rounded-md bg-transparent focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all" 
                placeholder="email@company.com" 
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="cust-phone" className="text-sm font-medium text-foreground">{t('settings.phone')}</label>
              <input 
                id="cust-phone" type="text" required 
                value={formData.phone} 
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                className="w-full px-3 py-2 border border-border rounded-md bg-transparent focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all" 
                placeholder="+20 100 000 0000" 
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="cust-address" className="text-sm font-medium text-foreground">{t('settings.address')}</label>
              <input 
                id="cust-address" type="text" required 
                value={formData.address} 
                onChange={(e) => setFormData({...formData, address: e.target.value})}
                className="w-full px-3 py-2 border border-border rounded-md bg-transparent focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all" 
                placeholder="City, Country" 
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="cust-status" className="text-sm font-medium text-foreground">{t('common.status')}</label>
              <select 
                id="cust-status" value={formData.status} 
                onChange={(e) => setFormData({...formData, status: e.target.value})}
                className="w-full px-3 py-2 border border-border rounded-md bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all cursor-pointer">
                <option value="Active">{t('hr.active')}</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border mt-6">
            <button type="button" onClick={onClose} className="px-4 py-2 border border-border text-foreground text-sm font-medium rounded-md hover:bg-secondary transition-colors bg-transparent">
              {t('common.cancel')}
            </button>
            <button type="submit" className="px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:bg-primary-hover transition-colors shadow-sm active:scale-95">
              {isEditing ? t('customers.updateCustomer') : t('customers.saveCustomer')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
