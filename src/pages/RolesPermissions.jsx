import React, { useState } from 'react';
import { Shield, Plus, Trash2, Edit2, CheckCircle2, Package, ShoppingCart, Users, Wallet, BarChart3, Clock, Database, FileText, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import toast from 'react-hot-toast';
import { cn } from '../components/Sidebar';

const AVAILABLE_MODULES = [
  { id: 'inventory', label: 'Inventory', icon: Package },
  { id: 'suppliers', label: 'Suppliers', icon: Package },
  { id: 'stock-movement', label: 'Stock Movement', icon: Package },
  { id: 'sales', label: 'POS / Sales', icon: ShoppingCart },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'invoices', label: 'Invoices', icon: FileText },
  { id: 'delivery', label: 'Delivery', icon: Package },
  { id: 'hr', label: 'Human Resources', icon: Users },
  { id: 'finance', label: 'Finance', icon: Wallet },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
];

export default function RolesPermissions() {
  const { rolesConfig, addOrUpdateRole, deleteRole } = useAuth();
  const { t } = useLanguage();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  
  const [roleName, setRoleName] = useState('');
  const [selectedModules, setSelectedModules] = useState([]);

  const handleOpenModal = (roleKey = null) => {
    if (roleKey) {
      setRoleName(roleKey);
      setSelectedModules(rolesConfig[roleKey] || []);
      setEditingRole(roleKey);
    } else {
      setRoleName('');
      setSelectedModules([]);
      setEditingRole(null);
    }
    setIsModalOpen(true);
  };

  const toggleModule = (moduleId) => {
    setSelectedModules(prev => 
      prev.includes(moduleId) ? prev.filter(m => m !== moduleId) : [...prev, moduleId]
    );
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!roleName.trim()) {
      toast.error('الرجاء إدخال اسم الدور');
      return;
    }
    const slug = roleName.toLowerCase().replace(/\s+/g, '_');
    
    // Check if renaming and taking another existing key
    if (editingRole && editingRole !== slug && rolesConfig[slug]) {
       toast.error('يوجد دور بهذا الام بالفعل');
       return;
    }

    addOrUpdateRole(slug, selectedModules);
    
    if (editingRole && editingRole !== slug) {
       deleteRole(editingRole);
    }

    toast.success(editingRole ? 'تم تحديث الدور بنجاح' : 'تم إضافة الدور بنجاح');
    setIsModalOpen(false);
  };

  const handleDelete = (roleKey) => {
    if (roleKey === 'admin') {
      toast.error('لا يمكن حذف دور المدير الأساسي');
      return;
    }
    if (confirm('هل أنت متأكد من حذف هذا الدور نهائياً؟')) {
      deleteRole(roleKey);
      toast.success('تم حذف الدور');
    }
  };

  return (
    <div className="space-y-6 animate-page max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
            <Shield className="w-8 h-8 text-primary" /> {t('rbac.title')}
          </h1>
          <p className="text-muted-foreground mt-1 text-base">{t('rbac.subtitle')}</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-lg hover:bg-primary-hover shadow-sm transition-all"
        >
          <Plus size={18} /> {t('rbac.createNewRole')}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.entries(rolesConfig).map(([key, modules]) => (
          <div key={key} className={cn("bg-card border rounded-2xl p-5 shadow-sm transition-all relative overflow-hidden group", key === 'admin' ? "border-primary/50" : "border-border hover:border-primary/30")}>
            <div className="flex justify-between items-start mb-4">
               <div>
                 <h3 className="text-lg font-bold text-foreground capitalize flex items-center gap-2">
                   {key.replace(/_/g, ' ')}
                   {key === 'admin' && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                 </h3>
                 <p className="text-xs text-muted-foreground mt-0.5">{modules.includes('*') ? 'وصول شامل للنظام' : `${modules.length} شاشات مصرحة`}</p>
               </div>
               
               {/* Controls */}
               <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                 {key !== 'admin' && (
                   <>
                     <button onClick={() => handleOpenModal(key)} className="p-1.5 text-muted-foreground hover:bg-primary/10 hover:text-primary rounded-lg transition-colors"><Edit2 size={15} /></button>
                     <button onClick={() => handleDelete(key)} className="p-1.5 text-muted-foreground hover:bg-red-500/10 hover:text-red-500 rounded-lg transition-colors"><Trash2 size={15} /></button>
                   </>
                 )}
               </div>
            </div>

            <div className="flex flex-wrap gap-2">
               {modules.includes('*') ? (
                 <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold rounded-md border border-emerald-500/20">All Modules (Full Access)</span>
               ) : (
                 modules.map(mod => (
                   <span key={mod} className="px-2.5 py-1 bg-secondary text-secondary-foreground text-xs font-medium rounded-md border border-border">
                     {AVAILABLE_MODULES.find(m => m.id === mod)?.label || mod}
                   </span>
                 ))
               )}
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-2xl p-0 animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
             <div className="p-6 border-b border-border flex justify-between items-center">
                 <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                   <Shield className="w-5 h-5 text-primary" /> {editingRole ? t('common.edit') : t('rbac.createNewRole')}
                 </h2>
                 <button onClick={() => setIsModalOpen(false)} className="text-muted-foreground hover:bg-secondary rounded p-1"><X size={20} className="w-5 h-5"/></button>
             </div>
             
             <div className="p-6 overflow-y-auto flex-1 space-y-6">
                <div className="space-y-2">
                   <label className="text-sm font-semibold text-foreground">{t('rbac.roleName')}</label>
                   <input type="text" value={roleName} onChange={e => setRoleName(e.target.value)} disabled={editingRole === 'admin'} className="w-full px-3 py-2 border border-border rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none transition-all font-medium" placeholder={t('rbac.roleNamePlaceholder')} />
                </div>

                <div className="space-y-3">
                   <label className="text-sm font-semibold text-foreground">{t('rbac.selectModules')}</label>
                   <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                     {AVAILABLE_MODULES.map(module => (
                        <div 
                          key={module.id} 
                          onClick={() => editingRole !== 'admin' && toggleModule(module.id)}
                          className={cn(
                            "flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all",
                            selectedModules.includes(module.id) || selectedModules.includes('*')
                              ? "border-primary bg-primary/5 shadow-sm"
                              : "border-border bg-card hover:bg-secondary/50",
                            editingRole === 'admin' && "opacity-60 cursor-not-allowed"
                          )}
                        >
                           <div className={cn("p-1.5 rounded-md", selectedModules.includes(module.id) || selectedModules.includes('*') ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                              <module.icon className="w-4 h-4" />
                           </div>
                           <span className="text-sm font-medium flex-1">{module.label}</span>
                           <div className={cn("w-4 h-4 rounded-full border flex items-center justify-center transition-colors", selectedModules.includes(module.id) || selectedModules.includes('*') ? "bg-primary border-primary" : "border-muted-foreground/50")}>
                              {(selectedModules.includes(module.id) || selectedModules.includes('*')) && <CheckCircle2 className="w-3 h-3 text-white" />}
                           </div>
                        </div>
                     ))}
                   </div>
                </div>
             </div>

             <div className="p-6 border-t border-border bg-secondary/30 flex justify-end gap-3 rounded-b-2xl">
                 <button className="px-5 py-2.5 rounded-xl border border-border text-sm font-medium hover:bg-secondary transition-colors" onClick={() => setIsModalOpen(false)}>{t('common.cancel')}</button>
                 <button onClick={handleSave} className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold shadow-md hover:bg-primary-hover transition-all">{t('rbac.saveRole')}</button>
             </div>
          </div>
        </div>
      )}

    </div>
  );
}
