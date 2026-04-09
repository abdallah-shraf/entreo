import React, { useState } from 'react';
import { Users, Search, Plus, Edit2, Trash2, X, Mail, Phone, Building2, Briefcase, DollarSign, ChevronDown, Minus, Printer } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useHR } from '../context/HRContext';
import { useAudit } from '../context/AuditContext';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useAccounting } from '../context/AccountingContext';
import toast from 'react-hot-toast';

const departments = ['Engineering', 'Sales', 'Marketing', 'HR', 'Finance', 'Operations'];
const statuses = ['Active', 'On Leave', 'Terminated'];

const emptyForm = { name: '', email: '', phone: '', department: 'Engineering', position: '', salary: '', status: 'Active', joinDate: '', absences: 0 };

export default function HR() {
  const { employees, addEmployee, updateEmployee, deleteEmployee } = useHR();
  const { addLog } = useAudit();
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [payslipEmp, setPayslipEmp] = useState(null);
  const [payrollConfirm, setPayrollConfirm] = useState(false);
  const { t } = useLanguage();
  const { settings } = useSettings();
  const { addJournalEntry } = useAccounting();

  const activeCount = employees.filter(e => e.status === 'Active').length;
  const onLeaveCount = employees.filter(e => e.status === 'On Leave').length;
  const totalSalary = employees.filter(e => e.status === 'Active').reduce((s, e) => {
    const base = e.salary || 0;
    const deduction = (e.absences || 0) * (base / 30);
    return s + Math.max(0, base - deduction);
  }, 0);

  const filtered = employees.filter(e => {
    const matchSearch = e.name.toLowerCase().includes(search.toLowerCase()) || e.email.toLowerCase().includes(search.toLowerCase()) || e.position.toLowerCase().includes(search.toLowerCase());
    const matchDept = filterDept === 'All' || e.department === filterDept;
    const matchStatus = filterStatus === 'All' || e.status === filterStatus;
    return matchSearch && matchDept && matchStatus;
  });

  const openAdd = () => { setForm(emptyForm); setEditingId(null); setShowModal(true); };
  const openEdit = (emp) => { setForm({ ...emp, salary: String(emp.salary) }); setEditingId(emp.id); setShowModal(true); };
  const closeModal = () => { setShowModal(false); setEditingId(null); setForm(emptyForm); };

  const handleSave = (e) => {
    e.preventDefault();
    const data = { ...form, salary: Number(form.salary) };
    if (editingId) { 
      updateEmployee(editingId, data);
      addLog('Update Employee', user?.name || 'Unknown', user?.role || 'user', `Updated details for ${data.name}`);
    } else { 
      addEmployee({ ...data, id: Date.now() }); 
      addLog('Add Employee', user?.name || 'Unknown', user?.role || 'user', `Added employee ${data.name}`);
    }
    closeModal();
  };

  const handleDelete = (id) => { 
    const empToDelete = employees.find(e => e.id === id);
    deleteEmployee(id); 
    if(empToDelete) addLog('Delete Employee', user?.name || 'Unknown', user?.role || 'user', `Deleted employee ${empToDelete.name}`);
    setDeleteConfirm(null); 
  };

  const handleProcessPayroll = () => {
    if (totalSalary <= 0) {
      toast.error('No salaries to process');
      setPayrollConfirm(false);
      return;
    }
    
    // Create Double Entry for Payroll (Expense Dr, Asset Cr)
    const jeId = `JE-PR-${Date.now().toString().slice(-6)}`;
    
    addJournalEntry({
      id: jeId,
      date: new Date().toISOString().split('T')[0],
      description: `Monthly Payroll for ${activeCount} active employees`,
      descriptionAr: `صرف رواتب شهرية لـ ${activeCount} موظف`,
      source: 'hr',
      status: 'posted',
      lines: [
        { id: 1, accountCode: '5100', type: 'debit', amount: totalSalary },
        { id: 2, accountCode: '1000', type: 'credit', amount: totalSalary }
      ]
    });
    
    addLog('Payroll Processed', user?.name || 'Unknown', user?.role || 'admin', `Processed payroll journal entry of $${totalSalary.toFixed(2)}`);
    setPayrollConfirm(false);
    toast.success(t('hr.payrollSuccess') || 'Payroll processed to accounting successfully!');
  };

  const statusColor = (s) => {
    if (s === 'Active') return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
    if (s === 'On Leave') return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400';
    return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
  };

  const statsCards = [
    { label: t('hr.totalEmployees'), value: employees.length, icon: Users, color: '#10b981' },
    { label: t('hr.active'), value: activeCount, icon: Briefcase, color: '#3b82f6' },
    { label: t('hr.onLeave'), value: onLeaveCount, icon: Building2, color: '#f59e0b' },
    { label: t('hr.monthlyPayroll'), value: `$${totalSalary.toLocaleString()}`, icon: DollarSign, color: '#8b5cf6' },
  ];

  return (
    <div className="space-y-6 animate-page">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{t('hr.title')}</h1>
          <p className="text-muted-foreground text-sm mt-0.5">{t('hr.subtitle')}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setPayrollConfirm(true)} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-indigo-700 bg-indigo-100 hover:bg-indigo-200 dark:text-indigo-300 dark:bg-indigo-500/20 dark:hover:bg-indigo-500/30 transition-colors border border-indigo-500/20 shadow-sm press">
            <DollarSign className="h-4 w-4" /> {t('hr.processPayroll') || 'Process Ledger'}
          </button>
          <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-600/25 transition-all press">
            <Plus className="h-4 w-4" /> {t('hr.addEmployee')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 stagger">
        {statsCards.map(s => (
          <div key={s.label} className="p-4 rounded-2xl bg-card border border-border lift relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[3px] rounded-t-2xl opacity-60" style={{ background: s.color }}></div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">{s.label}</span>
              <div className="p-1.5 rounded-lg" style={{ backgroundColor: `${s.color}15`, color: s.color }}><s.icon className="h-3.5 w-3.5" /></div>
            </div>
            <span className="text-2xl font-bold tracking-tight text-foreground mt-2 block">{s.value}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="relative flex-1 max-w-md group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-border bg-card text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all outline-none"
            placeholder={t('hr.searchPlaceholder')} />
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <select value={filterDept} onChange={e => setFilterDept(e.target.value)}
              className="appearance-none pl-3 pr-8 py-2 rounded-xl border border-border bg-card text-sm font-medium text-foreground cursor-pointer focus:ring-2 focus:ring-primary/30 outline-none">
              <option value="All">{t('hr.allDepts')}</option>
              {departments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
          </div>
          <div className="relative">
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
              className="appearance-none pl-3 pr-8 py-2 rounded-xl border border-border bg-card text-sm font-medium text-foreground cursor-pointer focus:ring-2 focus:ring-primary/30 outline-none">
              <option value="All">{t('hr.allStatus')}</option>
              {statuses.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50 border-b border-border">
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">{t('hr.employee')}</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider hidden md:table-cell">{t('hr.department')}</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider hidden lg:table-cell">{t('hr.position')}</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider hidden lg:table-cell">{t('hr.salary')}</th>
                <th className="text-center px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">Absences</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">{t('common.status')}</th>
                <th className="text-right px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wider">{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((emp) => (
                <tr key={emp.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors group">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold text-white shrink-0" style={{ background: `hsl(${(emp.name.charCodeAt(0) * 37) % 360}, 60%, 50%)` }}>
                        {emp.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </div>
                      <div><p className="font-semibold text-foreground">{emp.name}</p><p className="text-xs text-muted-foreground">{emp.email}</p></div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell"><span className="text-foreground">{emp.department}</span></td>
                  <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground">{emp.position}</td>
                  <td className="px-4 py-3 hidden lg:table-cell font-semibold text-foreground">${emp.salary.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-2 bg-secondary rounded-lg px-2 py-1 border border-border shrink-0 max-w-[80px] mx-auto">
                      <button onClick={() => updateEmployee(emp.id, { absences: Math.max(0, (emp.absences || 0) - 1) })} className="text-muted-foreground hover:text-foreground"><Minus className="w-3 h-3" /></button>
                      <span className="text-xs font-bold w-4 text-center">{emp.absences || 0}</span>
                      <button onClick={() => updateEmployee(emp.id, { absences: (emp.absences || 0) + 1 })} className="text-muted-foreground hover:text-foreground"><Plus className="w-3 h-3" /></button>
                    </div>
                  </td>
                  <td className="px-4 py-3"><span className={`inline-flex px-2.5 py-1 rounded-lg text-[11px] font-semibold ${statusColor(emp.status)}`}>{emp.status}</span></td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity print:hidden">
                      <button onClick={() => setPayslipEmp(emp)} className="p-1.5 rounded-lg hover:bg-emerald-500/10 text-emerald-500 transition-colors" title="Print Salary Slip"><Printer className="h-3.5 w-3.5" /></button>
                      <button onClick={() => openEdit(emp)} className="p-1.5 rounded-lg hover:bg-primary/10 text-primary transition-colors" title={t('common.edit')}><Edit2 className="h-3.5 w-3.5" /></button>
                      <button onClick={() => setDeleteConfirm(emp.id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-500 transition-colors" title={t('common.delete')}><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="text-center py-12 text-muted-foreground">{t('hr.noEmployees')}</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-border bg-muted/30 text-xs text-muted-foreground">
          {t('common.showing')} {filtered.length} {t('common.of')} {employees.length}
        </div>
      </div>

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade" onClick={() => setDeleteConfirm(null)}>
          <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-sm shadow-2xl animate-scale" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-foreground">{t('hr.deleteEmployee')}</h3>
            <p className="text-sm text-muted-foreground mt-1">{t('hr.deleteConfirm')}</p>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2 rounded-xl border border-border text-sm font-medium text-foreground hover:bg-muted transition-colors">{t('common.cancel')}</button>
              <button onClick={() => handleDelete(deleteConfirm)} className="flex-1 py-2 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition-colors press">{t('common.delete')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Payroll Confirmation */}
      {payrollConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade" onClick={() => setPayrollConfirm(false)}>
          <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-sm shadow-2xl animate-scale" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-foreground">{t('hr.payrollTitle') || 'Process Payroll'}</h3>
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
              {(t('hr.payrollConfirm') || 'Are you sure you want to deduct ${amount} from Cash on Hand (1000) for salaries (5100)?').replace('${amount}', `$${totalSalary.toLocaleString()}`)}
            </p>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setPayrollConfirm(false)} className="flex-1 py-2 rounded-xl border border-border text-sm font-medium text-foreground hover:bg-muted transition-colors">{t('common.cancel')}</button>
              <button onClick={handleProcessPayroll} className="flex-1 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 shadow-[0_0_15px_rgba(79,70,229,0.4)] transition-colors press">
                {t('hr.processPayroll') || 'Process Ledger'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade" onClick={closeModal}>
          <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-lg shadow-2xl animate-slide-up max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-foreground">{editingId ? t('hr.editEmployee') : t('hr.addNewEmployee')}</h3>
              <button onClick={closeModal} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors"><X className="h-4 w-4" /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5 uppercase tracking-wider">{t('hr.fullName')}</label>
                  <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none" placeholder="Ahmed Mohamed" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5 uppercase tracking-wider">{t('settings.email')}</label>
                  <input required type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none" placeholder="ahmed@erp.com" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5 uppercase tracking-wider">{t('settings.phone')}</label>
                  <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none" placeholder="+20 100 123 4567" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5 uppercase tracking-wider">{t('hr.department')}</label>
                  <select value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 outline-none">
                    {departments.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5 uppercase tracking-wider">{t('hr.position')}</label>
                  <input required value={form.position} onChange={e => setForm(f => ({ ...f, position: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none" placeholder="Senior Developer" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5 uppercase tracking-wider">{t('hr.monthlySalary')}</label>
                  <input required type="number" value={form.salary} onChange={e => setForm(f => ({ ...f, salary: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none" placeholder="10000" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5 uppercase tracking-wider">{t('common.status')}</label>
                  <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 outline-none">
                    {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5 uppercase tracking-wider">{t('hr.joinDate')}</label>
                  <input type="date" value={form.joinDate} onChange={e => setForm(f => ({ ...f, joinDate: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={closeModal} className="flex-1 py-2.5 rounded-xl border border-border text-sm font-medium text-foreground hover:bg-muted transition-colors">{t('common.cancel')}</button>
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 shadow-lg shadow-emerald-600/25 transition-all press">
                  {editingId ? t('hr.saveChanges') : t('hr.addEmployee')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Salary Slip Print Modal */}
      {payslipEmp && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm print:bg-white print:backdrop-blur-none" onClick={() => setPayslipEmp(null)}>
          <div className="bg-card border border-border rounded-2xl p-8 w-full max-w-2xl shadow-2xl print:shadow-none print:border-none print:p-0 animate-scale" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-start border-b border-border pb-6 mb-6 print:border-black">
              <div>
                <h2 className="text-2xl font-bold uppercase tracking-wider text-foreground print:text-black">Salary Slip</h2>
                <p className="text-muted-foreground mt-1 print:text-black">{settings?.storeName || 'Smart ERP'}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-foreground print:text-black">{payslipEmp.name}</p>
                <p className="text-sm text-muted-foreground print:text-black">{payslipEmp.position} • {payslipEmp.department}</p>
                <p className="text-sm text-muted-foreground mt-2 print:text-black">Date: {new Date().toLocaleDateString()}</p>
              </div>
            </div>
            
            <div className="space-y-4 mb-8">
              <div className="flex justify-between py-2 border-b border-border/50 print:border-black/20">
                <span className="text-muted-foreground print:text-black">Base Salary</span>
                <span className="font-semibold text-foreground print:text-black font-mono">${payslipEmp.salary.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border/50 text-red-500 print:border-black/20 print:text-black">
                <span>Absences Deduction ({payslipEmp.absences || 0} days)</span>
                <span className="font-mono">- ${((payslipEmp.absences || 0) * (payslipEmp.salary / 30)).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
              </div>
              <div className="flex justify-between py-4 text-xl font-bold text-emerald-600 print:text-black mt-4 border-t-2 border-border print:border-black">
                <span>Net Payable</span>
                <span className="font-mono">${Math.max(0, payslipEmp.salary - ((payslipEmp.absences || 0) * (payslipEmp.salary / 30))).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 print:hidden border-t border-border pt-4">
              <button onClick={() => setPayslipEmp(null)} className="px-5 py-2.5 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors">Close</button>
              <button onClick={() => window.print()} className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold flex items-center gap-2 hover:bg-emerald-700 transition-colors press">
                <Printer className="w-4 h-4" /> Print PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
