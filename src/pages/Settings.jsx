import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';
import { Store, Receipt, MapPin, Phone, Mail, DollarSign, Percent, Save, CheckCircle, Brain, PaintBucket, QrCode, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Settings() {
  const { t } = useLanguage();
  const { settings, updateSettings } = useSettings();
  
  // Local state for the form so we can cancel or save explicitly
  const [formData, setFormData] = useState({
     storeName: settings.storeName,
     taxRate: settings.taxRate,
     currency: settings.currency,
     contactEmail: settings.contactEmail,
     contactPhone: settings.contactPhone,
     address: settings.address,
     receiptHeader: settings.receiptHeader,
     receiptFooter: settings.receiptFooter,
     geminiApiKey: settings.geminiApiKey || '',
     primaryColorHex: settings.primaryColorHex || '#10b981',
     logoUrl: settings.logoUrl || '',
     vatNumber: settings.vatNumber || '',
     commercialRegister: settings.commercialRegister || '',
     eInvoiceStandard: settings.eInvoiceStandard || 'ETA',
     eInvoiceEnabled: settings.eInvoiceEnabled !== false,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'taxRate' ? parseFloat(value) || 0 : value
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings(formData);
    toast.success('Settings saved successfully!', {
       icon: '💾',
       style: { borderRadius: '10px', background: 'var(--color-card)', color: 'var(--color-foreground)', border: '1px solid var(--border)' }
    });
  };

  return (
    <div className="space-y-6 animate-page max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">{t('nav.settings', 'System Settings')}</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Configure global ERP settings like taxes, currency, and company profile.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        
        {/* Company Profile Section */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm lift">
            <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2 border-b border-border pb-2">
               <Store className="w-5 h-5 text-primary" /> Company Identity
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="space-y-2">
                   <label className="text-sm font-semibold text-foreground">Company / Store Name</label>
                   <input type="text" name="storeName" value={formData.storeName} onChange={handleChange} required className="w-full px-3 py-2 border border-border rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none transition-all" />
               </div>
               <div className="space-y-2">
                   <label className="text-sm font-semibold text-foreground">Contact Email</label>
                   <div className="relative">
                       <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                       <input type="email" name="contactEmail" value={formData.contactEmail} onChange={handleChange} required className="w-full pl-9 pr-3 py-2 border border-border rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none transition-all" />
                   </div>
               </div>
               <div className="space-y-2">
                   <label className="text-sm font-semibold text-foreground">Contact Phone</label>
                   <div className="relative">
                       <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                       <input type="text" name="contactPhone" value={formData.contactPhone} onChange={handleChange} required className="w-full pl-9 pr-3 py-2 border border-border rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none transition-all" />
                   </div>
               </div>
               <div className="space-y-2">
                   <label className="text-sm font-semibold text-foreground">Physical Address</label>
                   <div className="relative">
                       <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                       <input type="text" name="address" value={formData.address} onChange={handleChange} required className="w-full pl-9 pr-3 py-2 border border-border rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none transition-all" />
                   </div>
               </div>
            </div>
        </div>

        {/* Branding & White Labeling */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm lift">
            <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2 border-b border-border pb-2">
               <PaintBucket className="w-5 h-5 text-indigo-500" /> Branding & Theme
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="space-y-2">
                   <label className="text-sm font-semibold text-foreground">Primary Color Theme</label>
                   <div className="flex items-center gap-3">
                     <input type="color" name="primaryColorHex" value={formData.primaryColorHex} onChange={handleChange} className="w-12 h-10 p-1 border border-border rounded-lg bg-background cursor-pointer" />
                     <input type="text" name="primaryColorHex" value={formData.primaryColorHex} onChange={handleChange} className="flex-1 px-3 py-2 border border-border rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none font-mono text-sm" />
                   </div>
                   <div className="text-xs text-muted-foreground mt-1">Select the main accent color for buttons and charts.</div>
               </div>
               <div className="space-y-2">
                   <label className="text-sm font-semibold text-foreground">Custom Logo URL (Optional)</label>
                   <input type="url" name="logoUrl" value={formData.logoUrl} onChange={handleChange} placeholder="https://example.com/logo.png" className="w-full px-3 py-2 border border-border rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none transition-all text-sm" />
                   <div className="text-xs text-muted-foreground mt-1">Will replace the default ERP dashboard icon if provided.</div>
               </div>
            </div>
        </div>

        {/* Regional & Financial Settings */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm lift">
            <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2 border-b border-border pb-2">
               <DollarSign className="w-5 h-5 text-emerald-500" /> Regional & Financial
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="space-y-2 relative">
                   <label className="text-sm font-semibold text-foreground flex items-center gap-1">Global Tax Rate <Percent className="w-3 h-3 text-muted-foreground"/></label>
                   <input type="number" step="0.1" name="taxRate" value={formData.taxRate} onChange={handleChange} required className="w-full px-3 py-2 border border-border rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none transition-all font-mono" />
                   <div className="text-xs text-muted-foreground mt-1">Applied automatically in the POS checkout.</div>
               </div>
               <div className="space-y-2">
                   <label className="text-sm font-semibold text-foreground">Primary Currency Symbol</label>
                   <select name="currency" value={formData.currency} onChange={handleChange} className="w-full px-3 py-2 border border-border rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none transition-all font-mono">
                      <option value="$">USD ($)</option>
                      <option value="€">EUR (€)</option>
                      <option value="£">GBP (£)</option>
                      <option value="EGP">EGP (E£)</option>
                      <option value="ر.س">SAR (ر.س)</option>
                      <option value="د.إ">AED (د.إ)</option>
                   </select>
                   <div className="text-xs text-muted-foreground mt-1">Changes currency representation globally.</div>
               </div>
            </div>
        </div>

        {/* Receipt Customizations */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm lift">
            <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2 border-b border-border pb-2">
               <Receipt className="w-5 h-5 text-amber-500" /> Receipt Customization
            </h2>
            <div className="grid grid-cols-1 gap-6">
               <div className="space-y-2 relative">
                   <label className="text-sm font-semibold text-foreground">Receipt Header Notice</label>
                   <textarea name="receiptHeader" rows="2" value={formData.receiptHeader} onChange={handleChange} className="w-full px-3 py-2 border border-border rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none transition-all" />
               </div>
               <div className="space-y-2 relative">
                   <label className="text-sm font-semibold text-foreground">Receipt Footer/Terms</label>
                   <textarea name="receiptFooter" rows="2" value={formData.receiptFooter} onChange={handleChange} className="w-full px-3 py-2 border border-border rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none transition-all" />
               </div>
            </div>
        </div>

        {/* E-Invoice & QR Code Settings */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm lift">
            <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2 border-b border-border pb-2">
               <QrCode className="w-5 h-5 text-violet-500" /> {t('einvoice.title')}
            </h2>
            <p className="text-sm text-muted-foreground mb-5">{t('einvoice.subtitle')}</p>

            {/* Enable Toggle */}
            <div className="flex items-center justify-between p-4 bg-secondary/30 rounded-xl border border-border mb-5">
              <div>
                <p className="text-sm font-semibold text-foreground">{t('einvoice.enabled')}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{t('einvoice.enabledDesc')}</p>
              </div>
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, eInvoiceEnabled: !prev.eInvoiceEnabled }))}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${
                  formData.eInvoiceEnabled ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
                  formData.eInvoiceEnabled ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>

            {formData.eInvoiceEnabled && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-foreground">{t('einvoice.vatNumber')}</label>
                    <div className="relative">
                        <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input type="text" name="vatNumber" value={formData.vatNumber} onChange={handleChange} placeholder={t('einvoice.vatPlaceholder')} className="w-full pl-9 pr-3 py-2 border border-border rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none transition-all font-mono" />
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">Required for ZATCA / ETA compliance.</div>
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-foreground">{t('einvoice.commercialRegister')}</label>
                    <input type="text" name="commercialRegister" value={formData.commercialRegister} onChange={handleChange} placeholder={t('einvoice.crPlaceholder')} className="w-full px-3 py-2 border border-border rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none transition-all font-mono" />
                </div>
                <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-semibold text-foreground">{t('einvoice.standard')}</label>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, eInvoiceStandard: 'ETA' }))}
                        className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 font-medium text-sm transition-all ${
                          formData.eInvoiceStandard === 'ETA'
                            ? 'border-primary bg-primary/10 text-primary shadow-sm'
                            : 'border-border text-muted-foreground hover:border-primary/50 hover:bg-secondary'
                        }`}
                      >
                        <span className="text-lg">🇪🇬</span>
                        {t('einvoice.eta')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, eInvoiceStandard: 'ZATCA' }))}
                        className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 font-medium text-sm transition-all ${
                          formData.eInvoiceStandard === 'ZATCA'
                            ? 'border-primary bg-primary/10 text-primary shadow-sm'
                            : 'border-border text-muted-foreground hover:border-primary/50 hover:bg-secondary'
                        }`}
                      >
                        <span className="text-lg">🇸🇦</span>
                        {t('einvoice.zatca')}
                      </button>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">Select the tax authority standard for QR code encoding.</div>
                </div>
              </div>
            )}
        </div>

        {/* AI Configuration */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm lift">
            <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2 border-b border-border pb-2">
               <Brain className="w-5 h-5 text-indigo-500" /> AI Configuration
            </h2>
            <div className="grid grid-cols-1 gap-6">
               <div className="space-y-2 relative">
                   <label className="text-sm font-semibold text-foreground">Google Gemini API Key</label>
                   <input type="password" name="geminiApiKey" value={formData.geminiApiKey} onChange={handleChange} className="w-full px-3 py-2 border border-border rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none transition-all font-mono" placeholder="AIzaSy..." />
                   <div className="text-xs text-muted-foreground mt-1">This key is securely stored in your browser's local storage to power the AI Assistant.</div>
               </div>
            </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
           <button type="button" onClick={() => setFormData(settings)} className="px-5 py-2.5 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors text-foreground">Reset Fields</button>
           <button type="submit" className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold flex items-center gap-2 hover:bg-primary-hover shadow-lg transition-all press">
              <Save className="w-4 h-4" /> Save Configuration
           </button>
        </div>

      </form>
    </div>
  );
}
