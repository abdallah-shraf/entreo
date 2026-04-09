import React, { useState, useRef } from 'react';
import { UploadCloud, Download, Package, Users, Database, FileSpreadsheet, ArrowLeftRight, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useInventory } from '../context/InventoryContext';
import { useCustomers } from '../context/CustomersContext';
import { useAudit } from '../context/AuditContext';
import { cn } from '../components/Sidebar';
import toast from 'react-hot-toast';

export default function DataCenter() {
  const { t } = useLanguage();
  const { addProduct, products } = useInventory();
  const { addCustomer, customers } = useCustomers();
  const { addLog } = useAudit();
  
  const [activeTab, setActiveTab] = useState('import');
  const [importType, setImportType] = useState('products');
  const [isHovering, setIsHovering] = useState(false);
  const fileInputRef = useRef(null);

  const downloadTemplate = () => {
    let headers = '';
    let filename = '';
    if (importType === 'products') {
      headers = 'name,sku,category,price,storeStock,warehouseStock\nWireless Mouse,COMP-M01,Electronics,25.99,50,200\nOffice Desk,FURN-D01,Furniture,199.99,10,30';
      filename = 'products_import_template.csv';
    } else {
      headers = 'name,email,phone,address\nAhmed Ali,ahmed@example.com,01000000000,Cairo Egypt\nSara Tech,sara@tech.com,01111111111,Alexandria';
      filename = 'customers_import_template.csv';
    }
    const blob = new Blob([headers], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    toast.success('تم تنزيل النموذج بنجاح');
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      toast.error('صيغة الملف غير مدعومة. الرجاء رفع ملف CSV');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const csv = event.target.result;
      const lines = csv.split('\n');
      let count = 0;

      for (let i = 1; i < lines.length; i++) {
        if (!lines[i].trim()) continue;
        // Basic split by comma neglecting quoted commas for simplicity of the prototype
        const currentline = lines[i].split(',');
        
        if (importType === 'products' && currentline.length >= 6) {
             addProduct({
               id: Math.random().toString(36).substr(2, 9),
               name: currentline[0],
               sku: currentline[1],
               category: currentline[2],
               price: parseFloat(currentline[3]) || 0,
               storeStock: parseInt(currentline[4]) || 0,
               warehouseStock: parseInt(currentline[5]) || 0,
               get totalStock() { return this.storeStock + this.warehouseStock; }
             });
             count++;
        } else if (importType === 'customers' && currentline.length >= 4) {
             addCustomer({
               id: Math.random().toString(36).substr(2, 9),
               name: currentline[0],
               email: currentline[1],
               phone: currentline[2],
               address: currentline[3],
               totalPurchases: 0,
               totalSpent: 0,
               status: 'Active',
               points: 0,
               joinDate: new Date().toISOString().split('T')[0]
             });
             count++;
        }
      }
      toast.success(`تم استيراد ${count} سجل بنجاح إلى النظام`);
      addLog('Data Import', 'Admin', 'admin', `Bulk imported ${count} ${importType}`);
      e.target.value = ''; 
    };
    reader.readAsText(file);
  };

  const executeExport = (type) => {
    let headers = '';
    let rows = [];
    if(type === 'Products') {
      headers = 'ID,Name,SKU,Category,Price,TotalStock\n';
      rows = products.map(p => `${p.id},${p.name},${p.sku},${p.category},${p.price},${p.totalStock}`);
    } else if (type === 'Customers') {
      headers = 'ID,Name,Email,Phone,Address,TotalPurchases,TotalSpent\n';
      rows = customers.map(c => `${c.id},${c.name},${c.email},${c.phone},"${c.address}",${c.totalPurchases},${c.totalSpent}`);
    }
    const csvContent = headers + rows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${type}_Backup_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    toast.success(`تم تصدير قاعدة بيانات ${type} بنجاح`);
    addLog('Data Export', 'Admin', 'admin', `Exported ${type} database`);
  };

  return (
    <div className="space-y-6 animate-page max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
          <Database className="w-8 h-8 text-primary" /> {t('dataCenter.title')}
        </h1>
        <p className="text-muted-foreground mt-1 text-base">{t('dataCenter.subtitle')}</p>
      </div>

      <div className="flex bg-card border border-border rounded-xl shadow-sm p-1 gap-1 w-max">
        <button 
          onClick={() => setActiveTab('import')}
          className={cn("px-6 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2", activeTab === 'import' ? "bg-primary text-primary-foreground shadow-sm" : "hover:bg-secondary text-muted-foreground")}
        >
          <UploadCloud className="w-4 h-4" /> {t('dataCenter.uploadFile')}
        </button>
        <button 
          onClick={() => setActiveTab('export')}
          className={cn("px-6 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2", activeTab === 'export' ? "bg-primary text-primary-foreground shadow-sm" : "hover:bg-secondary text-muted-foreground")}
        >
          <Download className="w-4 h-4" /> {t('dataCenter.exportData')}
        </button>
      </div>

      {activeTab === 'import' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="md:col-span-1 space-y-4">
            <div className="bg-card border border-border rounded-2xl p-5 shadow-sm">
              <h3 className="text-lg font-bold mb-4">اختر نوع البيانات</h3>
              <div className="space-y-2">
                <button onClick={() => setImportType('products')} className={cn("w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-start", importType === 'products' ? "border-primary bg-primary/5 text-primary" : "border-border hover:bg-secondary text-muted-foreground")}>
                  <Package className="w-5 h-5" />
                  <div className="flex-1 font-semibold text-sm">{t('dataCenter.importProducts')}</div>
                  {importType === 'products' && <CheckCircle2 className="w-4 h-4" />}
                </button>
                <button onClick={() => setImportType('customers')} className={cn("w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-start", importType === 'customers' ? "border-primary bg-primary/5 text-primary" : "border-border hover:bg-secondary text-muted-foreground")}>
                  <Users className="w-5 h-5" />
                  <div className="flex-1 font-semibold text-sm">{t('dataCenter.importCustomers')}</div>
                  {importType === 'customers' && <CheckCircle2 className="w-4 h-4" />}
                </button>
              </div>

              <div className="mt-8 pt-6 border-t border-border">
                <h4 className="text-sm font-semibold mb-2 text-foreground">الخطوة الأولى:</h4>
                <p className="text-xs text-muted-foreground mb-3 leading-relaxed">قم بتنزيل النموذج المرجعي (Template) وتعبئته ببياناتك مع الحفاظ على ترتيب الأعمدة.</p>
                <button onClick={downloadTemplate} className="w-full flex justify-center items-center gap-2 bg-secondary text-foreground hover:bg-muted py-2.5 rounded-lg text-sm font-bold border border-border shadow-sm transition-colors cursor-pointer">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-500" /> {t('dataCenter.downloadTemplate')}
                </button>
              </div>
            </div>
          </div>

          <div className="md:col-span-2">
            <div 
              className={cn("h-full min-h-[300px] border-2 border-dashed rounded-3xl flex flex-col items-center justify-center p-8 transition-all bg-card/50 relative overflow-hidden group cursor-pointer", isHovering ? "border-primary bg-primary/5 scale-[1.01]" : "border-border hover:border-primary/50")}
              onDragOver={(e) => { e.preventDefault(); setIsHovering(true); }}
              onDragLeave={() => setIsHovering(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsHovering(false);
                if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                  fileInputRef.current.files = e.dataTransfer.files;
                  handleFileUpload({ target: { files: e.dataTransfer.files } });
                }
              }}
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6 shadow-Inner group-hover:scale-110 transition-transform duration-300">
                <UploadCloud className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">{t('dataCenter.dragDrop')}</h3>
              <p className="text-muted-foreground text-sm max-w-sm text-center mb-6">{t('dataCenter.supportedFormat')}</p>
              
              <button disabled className="px-6 py-2.5 bg-primary text-primary-foreground rounded-xl font-bold text-sm shadow-md pointer-events-none">{t('dataCenter.uploadFile')}</button>
              
              <input type="file" ref={fileInputRef} accept=".csv" className="hidden" onChange={handleFileUpload} />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'export' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          {/* Products Export */}
          <div className="bg-card border border-border rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-primary/40 transition-all flex flex-col h-full">
            <div className="w-12 h-12 bg-indigo-500/10 text-indigo-500 rounded-xl flex items-center justify-center mb-4"><Package className="w-6 h-6" /></div>
            <h3 className="text-lg font-bold text-foreground mb-1">{t('inventory.title')}</h3>
            <p className="text-sm text-muted-foreground mb-6 flex-1">{t('dataCenter.exportProducts')}</p>
            <button onClick={() => executeExport('Products')} className="w-full py-2.5 bg-secondary hover:bg-primary/10 hover:text-primary hover:border-primary/30 text-foreground border border-border rounded-xl font-bold flex items-center justify-center gap-2 transition-all">
               <Download className="w-4 h-4" /> {t('dataCenter.exportData')}
            </button>
          </div>

          {/* Customers Export */}
          <div className="bg-card border border-border rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-emerald-500/40 transition-all flex flex-col h-full">
            <div className="w-12 h-12 bg-emerald-500/10 text-emerald-500 rounded-xl flex items-center justify-center mb-4"><Users className="w-6 h-6" /></div>
            <h3 className="text-lg font-bold text-foreground mb-1">{t('customers.title')}</h3>
            <p className="text-sm text-muted-foreground mb-6 flex-1">{t('dataCenter.exportCustomers')}</p>
            <button onClick={() => executeExport('Customers')} className="w-full py-2.5 bg-secondary hover:bg-emerald-500/10 hover:text-emerald-500 hover:border-emerald-500/30 text-foreground border border-border rounded-xl font-bold flex items-center justify-center gap-2 transition-all">
               <Download className="w-4 h-4" /> {t('dataCenter.exportData')}
            </button>
          </div>

          {/* Coming Soon PDF */}
          <div className="bg-secondary/30 border border-dashed border-border rounded-2xl p-6 shadow-sm flex flex-col h-full justify-center items-center text-center opacity-70">
            <div className="w-12 h-12 bg-muted text-muted-foreground rounded-xl flex items-center justify-center mb-4"><ArrowLeftRight className="w-6 h-6" /></div>
            <h3 className="text-lg font-bold text-foreground mb-1">Stock Movement PDF</h3>
            <p className="text-sm text-muted-foreground mb-4">تصدير تقارير حركة المخزون كملف PDF. (قريباً)</p>
            <span className="px-3 py-1 bg-background border border-border text-xs rounded-full text-muted-foreground font-semibold">قيد التطوير</span>
          </div>

        </div>
      )}

    </div>
  );
}
