import React, { useState } from 'react';
import { 
  Plus, Search, ArrowDownToLine, ArrowUpFromLine, ArrowLeftRight, 
  Package, X, Calendar, Hash, FileText, TrendingUp, TrendingDown
} from 'lucide-react';
import toast from 'react-hot-toast';
import { cn } from '../components/Sidebar';
import { useLanguage } from '../context/LanguageContext';
import { useInventory } from '../context/InventoryContext';
import { useFinance } from '../context/FinanceContext';
import { useAudit } from '../context/AuditContext';
import { useAuth } from '../context/AuthContext';

const initialMovements = [
  { id: '1', date: '2026-03-21', type: 'Inbound', product: 'Wireless Headphones', sku: 'AUDIO-001', quantity: 50, reference: 'PO-2026-0042', notes: 'Delivery from TechParts Global', supplier: 'TechParts Global' },
  { id: '2', date: '2026-03-21', type: 'Outbound', product: 'Coffee Beans (1kg)', sku: 'FOOD-088', quantity: 20, reference: 'SO-2026-0115', notes: 'Sold to Al-Nour Market', supplier: '' },
  { id: '3', date: '2026-03-20', type: 'Inbound', product: 'Mechanical Keyboard', sku: 'COMP-042', quantity: 30, reference: 'PO-2026-0041', notes: 'Restocking from ElectroSupply', supplier: 'ElectroSupply Ltd.' },
  { id: '4', date: '2026-03-20', type: 'Outbound', product: 'HD Monitor 27"', sku: 'COMP-055', quantity: 5, reference: 'SO-2026-0114', notes: 'Bulk order for Cairo Tech Hub', supplier: '' },
  { id: '5', date: '2026-03-19', type: 'Inbound', product: 'Ergonomic Chair', sku: 'FURN-109', quantity: 15, reference: 'PO-2026-0040', notes: 'New batch from FurniCraft', supplier: 'FurniCraft Co.' },
  { id: '6', date: '2026-03-19', type: 'Outbound', product: 'Wireless Headphones', sku: 'AUDIO-001', quantity: 8, reference: 'SO-2026-0113', notes: 'Online order #4421', supplier: '' },
  { id: '7', date: '2026-03-18', type: 'Inbound', product: 'Coffee Beans (1kg)', sku: 'FOOD-088', quantity: 100, reference: 'PO-2026-0039', notes: 'Monthly supply from GreenFood', supplier: 'GreenFood Supplies' },
  { id: '8', date: '2026-03-18', type: 'Outbound', product: 'Mechanical Keyboard', sku: 'COMP-042', quantity: 3, reference: 'SO-2026-0112', notes: 'Walk-in customer sale', supplier: '' },
  { id: '9', date: '2026-03-17', type: 'Inbound', product: 'Gaming Mouse', sku: 'COMP-060', quantity: 40, reference: 'PO-2026-0038', notes: 'New product arrival', supplier: 'ElectroSupply Ltd.' },
  { id: '10', date: '2026-03-16', type: 'Outbound', product: 'Ergonomic Chair', sku: 'FURN-109', quantity: 2, reference: 'SO-2026-0111', notes: 'Office furniture order', supplier: '' },
];



export default function StockMovement() {
  const [searchTerm, setSearchTerm] = useState('');
  const [movements, setMovements] = useState(initialMovements);
  const [typeFilter, setTypeFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { t } = useLanguage();
  const { products, updateProduct } = useInventory();
  const { addTransaction } = useFinance();
  const { addLog } = useAudit();
  const { user } = useAuth();

  const emptyMovement = { type: 'Inbound', product: '', sku: '', quantity: '', cost: '', reference: '', notes: '', supplier: '' };
  const [formData, setFormData] = useState(emptyMovement);

  const getTypeLabel = (type) => type === 'Inbound' ? t('stock.inbound') : t('stock.outbound');

  const filtered = movements.filter(m => {
    const matchesSearch = m.product.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.reference.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'All' || m.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const todayStr = new Date().toISOString().split('T')[0];
  const todayMovements = movements.filter(m => m.date === todayStr);
  const todayInbound = todayMovements.filter(m => m.type === 'Inbound').reduce((s, m) => s + m.quantity, 0);
  const todayOutbound = todayMovements.filter(m => m.type === 'Outbound').reduce((s, m) => s + m.quantity, 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    const qty = parseInt(formData.quantity, 10);
    const cost = parseFloat(formData.cost || 0);

    const newMovement = {
      ...formData,
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString().split('T')[0],
      quantity: qty,
      cost: cost
    };

    // Auto-update inventory
    const matchedProduct = products.find(p => p.sku === formData.sku);
    if (matchedProduct) {
       const newStock = formData.type === 'Inbound' 
           ? matchedProduct.warehouseStock + qty 
           : Math.max(0, matchedProduct.warehouseStock - qty);
       updateProduct(matchedProduct.id, { warehouseStock: newStock });
    }

    // Auto-log Finance expense if Inbound
    if (formData.type === 'Inbound' && cost > 0) {
      addTransaction({
        date: new Date().toISOString().split('T')[0],
        description: `Restock: ${formData.product} (${qty} units)`,
        category: 'Supplies',
        type: 'expense',
        amount: cost,
        method: 'Bank Transfer'
      });
    }

    addLog(`Stock ${formData.type}`, user?.name || 'Admin', user?.role || 'admin', `Recorded ${formData.type} of ${qty} ${formData.product}`);

    setMovements([newMovement, ...movements]);
    setIsModalOpen(false);
    setFormData(emptyMovement);
    toast.success(`${t('stock.movementType')} ${getTypeLabel(formData.type)} ${t('common.save')}d!`, {
      icon: formData.type === 'Inbound' ? '📥' : '📤',
      style: { borderRadius: '10px', background: 'var(--color-card)', color: 'var(--color-foreground)', border: '1px solid var(--border)' }
    });
  };

  const filterTabs = [
    { key: 'All', label: t('common.all') }, 
    { key: 'Inbound', label: t('stock.inbound') }, 
    { key: 'Outbound', label: t('stock.outbound') }
  ];

  return (
    <div className="space-y-6 relative animate-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{t('stock.title')}</h1>
          <p className="text-muted-foreground mt-1 text-base">{t('stock.subtitle')}</p>
        </div>
        <button 
          onClick={() => { setFormData(emptyMovement); setIsModalOpen(true); }}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-lg hover:bg-primary-hover transition-colors font-medium shadow-sm active:scale-95"
        >
          <Plus size={18} />
          {t('stock.recordMovement')}
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 stagger">
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm lift">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground font-medium">{t('stock.totalMovements')}</p>
              <p className="text-3xl font-bold text-foreground mt-1">{movements.length}</p>
            </div>
            <div className="p-3 bg-primary/10 rounded-xl">
              <ArrowLeftRight className="h-6 w-6 text-primary" />
            </div>
          </div>
        </div>
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm lift">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground font-medium">{t('stock.inboundToday')}</p>
              <p className="text-3xl font-bold text-green-600 dark:text-green-400 mt-1">+{todayInbound}</p>
            </div>
            <div className="p-3 bg-green-500/10 rounded-xl">
              <TrendingUp className="h-6 w-6 text-green-500" />
            </div>
          </div>
        </div>
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm lift">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground font-medium">{t('stock.outboundToday')}</p>
              <p className="text-3xl font-bold text-orange-600 dark:text-orange-400 mt-1">-{todayOutbound}</p>
            </div>
            <div className="p-3 bg-orange-500/10 rounded-xl">
              <TrendingDown className="h-6 w-6 text-orange-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md group">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-border rounded-lg leading-5 bg-card text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring sm:text-sm transition-all shadow-sm"
            placeholder={t('stock.searchPlaceholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex bg-card border border-border rounded-lg shadow-sm overflow-hidden">
          {filterTabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setTypeFilter(tab.key)}
              className={cn(
                "px-4 py-2 text-sm font-medium transition-all flex items-center gap-1.5",
                typeFilter === tab.key
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              )}
            >
              {tab.key === 'Inbound' && <ArrowDownToLine className="h-3.5 w-3.5" />}
              {tab.key === 'Outbound' && <ArrowUpFromLine className="h-3.5 w-3.5" />}
              {tab.key === 'All' && <ArrowLeftRight className="h-3.5 w-3.5" />}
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
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('invoices.date')}</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('stock.type')}</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('stock.product')}</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('stock.quantity')}</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('stock.reference')}</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('stock.notes')}</th>
              </tr>
            </thead>
            <tbody className="bg-card divide-y divide-border">
              {filtered.map((mov) => (
                <tr key={mov.id} className="hover:bg-secondary/30 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2 text-sm text-foreground">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      {mov.date}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={cn(
                      "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border",
                      mov.type === 'Inbound'
                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800"
                        : "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200 dark:border-orange-800"
                    )}>
                      {mov.type === 'Inbound' ? <ArrowDownToLine className="h-3 w-3" /> : <ArrowUpFromLine className="h-3 w-3" />}
                      {getTypeLabel(mov.type)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-9 w-9 flex-shrink-0 bg-secondary rounded-lg flex items-center justify-center border border-border">
                        <Package className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-semibold text-foreground">{mov.product}</div>
                        <div className="text-xs text-muted-foreground">SKU: {mov.sku}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={cn(
                      "text-sm font-bold",
                      mov.type === 'Inbound' ? "text-green-600 dark:text-green-400" : "text-orange-600 dark:text-orange-400"
                    )}>
                      {mov.type === 'Inbound' ? '+' : '-'}{mov.quantity}
                    </span>
                    <span className="text-xs text-muted-foreground ml-1">{t('common.units')}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 text-sm text-foreground font-mono bg-secondary px-2 py-0.5 rounded border border-border">
                      <Hash className="h-3 w-3 text-muted-foreground" />
                      {mov.reference}
                    </span>
                  </td>
                  <td className="px-6 py-4 max-w-[200px]">
                    <p className="text-sm text-muted-foreground truncate" title={mov.notes}>
                      {mov.notes || '-'}
                    </p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center animate-in fade-in duration-300">
            <div className="bg-secondary p-4 rounded-full mb-4">
              <ArrowLeftRight className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">{t('stock.noMovements')}</h3>
            <p className="text-sm text-muted-foreground mt-1 max-w-sm">
              {searchTerm ? `${t('common.noResults')} "${searchTerm}".` : t('stock.recordFirst')}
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

      {/* Record Movement Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-card border border-border rounded-xl shadow-lg w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <h2 className="text-lg font-bold text-foreground">{t('stock.recordMovement')}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-muted-foreground hover:bg-secondary hover:text-foreground p-1 rounded-md transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">{t('stock.movementType')}</label>
                <div className="grid grid-cols-2 gap-3">
                  <button type="button"
                    onClick={() => setFormData({...formData, type: 'Inbound'})}
                    className={cn(
                      "flex items-center justify-center gap-2 py-3 rounded-lg border text-sm font-semibold transition-all",
                      formData.type === 'Inbound'
                        ? "bg-green-500/10 border-green-500 text-green-700 dark:text-green-400 shadow-sm"
                        : "border-border text-muted-foreground hover:bg-secondary"
                    )}
                  >
                    <ArrowDownToLine className="h-4 w-4" /> {t('stock.inbound')}
                  </button>
                  <button type="button"
                    onClick={() => setFormData({...formData, type: 'Outbound'})}
                    className={cn(
                      "flex items-center justify-center gap-2 py-3 rounded-lg border text-sm font-semibold transition-all",
                      formData.type === 'Outbound'
                        ? "bg-orange-500/10 border-orange-500 text-orange-700 dark:text-orange-400 shadow-sm"
                        : "border-border text-muted-foreground hover:bg-secondary"
                    )}
                  >
                    <ArrowUpFromLine className="h-4 w-4" /> {t('stock.outbound')}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="mov-product" className="text-sm font-medium text-foreground">{t('inventory.productName')}</label>
                  <select id="mov-product" required value={formData.product}
                    onChange={(e) => {
                       const selectedProd = products.find(p => p.name === e.target.value);
                       setFormData({...formData, product: e.target.value, sku: selectedProd ? selectedProd.sku : formData.sku});
                    }}
                    className="w-full px-3 py-2 border border-border rounded-md bg-card focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all"
                  >
                    <option value="" disabled>Select Product...</option>
                    {products.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label htmlFor="mov-sku" className="text-sm font-medium text-foreground">{t('inventory.skuCode')}</label>
                  <input id="mov-sku" type="text" required value={formData.sku} disabled
                    onChange={(e) => setFormData({...formData, sku: e.target.value})}
                    className="w-full px-3 py-2 border border-border rounded-md bg-transparent focus:outline-none focus:ring-2 focus:ring-primary text-sm uppercase transition-all opacity-60"
                    placeholder="COMP-001"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="mov-qty" className="text-sm font-medium text-foreground">{t('stock.quantity')}</label>
                  <input id="mov-qty" type="number" min="1" required value={formData.quantity}
                    onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                    className="w-full px-3 py-2 border border-border rounded-md bg-transparent focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all"
                    placeholder="0"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="mov-cost" className="text-sm font-medium text-foreground">Total Cost ($)</label>
                  <input id="mov-cost" type="number" min="0" value={formData.cost}
                    disabled={formData.type !== 'Inbound'}
                    onChange={(e) => setFormData({...formData, cost: e.target.value})}
                    className="w-full px-3 py-2 border border-border rounded-md bg-transparent focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all disabled:opacity-40"
                    placeholder="e.g. 500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="mov-ref" className="text-sm font-medium text-foreground">{t('stock.reference')}</label>
                  <input id="mov-ref" type="text" required value={formData.reference}
                    onChange={(e) => setFormData({...formData, reference: e.target.value})}
                    className="w-full px-3 py-2 border border-border rounded-md bg-transparent focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all"
                    placeholder="PO-2026-XXXX"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="mov-notes" className="text-sm font-medium text-foreground">{t('stock.notes')}</label>
                <input id="mov-notes" type="text" value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  className="w-full px-3 py-2 border border-border rounded-md bg-transparent focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all"
                  placeholder={t('stock.optionalDesc')}
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-border text-foreground text-sm font-medium rounded-md hover:bg-secondary transition-colors bg-transparent"
                >{t('common.cancel')}</button>
                <button type="submit"
                  className="px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:bg-primary-hover transition-colors shadow-sm active:scale-95"
                >{t('stock.recordMovement')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
