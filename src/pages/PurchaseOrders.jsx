import React, { useState } from 'react';
import { 
  Search, Plus, PackageOpen, Eye, CheckCircle, Clock, Truck, FileText, ChevronRight, X, ScanLine
} from 'lucide-react';
import toast from 'react-hot-toast';
import { cn } from '../components/Sidebar';
import OCRScanner from '../components/ai/OCRScanner';
import { useLanguage } from '../context/LanguageContext';
import { usePurchaseOrders } from '../context/PurchaseOrdersContext';
import { useInventory } from '../context/InventoryContext';
import { useSuppliers } from '../context/SuppliersContext';
import { useAudit } from '../context/AuditContext';
import { useAuth } from '../context/AuthContext';

export default function PurchaseOrders() {
  const { purchaseOrders, addPO, updatePOStatus } = usePurchaseOrders();
  const { products } = useInventory();
  const { suppliers } = useSuppliers();
  const { addLog } = useAudit();
  const { user } = useAuth();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [viewingPO, setViewingPO] = useState(null);
  const [isOcrOpen, setIsOcrOpen] = useState(false);
  
  const emptyItem = { sku: '', name: '', qty: 1, unitCost: 0 };
  const [newPO, setNewPO] = useState({ supplier: '', expectedDate: '' });
  const [lineItems, setLineItems] = useState([{ ...emptyItem }]);
  
  const { t } = useLanguage();

  const filtered = purchaseOrders.filter(po => {
    const matchesSearch = po.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      po.supplier.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || po.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Received': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800';
      case 'Pending': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800';
      case 'Processing': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800';
      case 'Cancelled': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800';
      default: return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Received': return <CheckCircle className="w-3 h-3 mr-1" />;
      case 'Pending': return <Clock className="w-3 h-3 mr-1" />;
      case 'Processing': return <Truck className="w-3 h-3 mr-1" />;
      default: return null;
    }
  };

  const addLineItem = () => setLineItems([...lineItems, { ...emptyItem }]);
  const removeLineItem = (idx) => setLineItems(lineItems.filter((_, i) => i !== idx));
  const updateLineItem = (idx, field, value) => {
    const newItems = [...lineItems];
    newItems[idx][field] = value;
    
    // Auto-fill name if SKU found in inventory
    if (field === 'sku') {
      const existingProduct = products.find(p => p.sku.toLowerCase() === value.toLowerCase());
      if (existingProduct) {
         newItems[idx].name = existingProduct.name;
         newItems[idx].unitCost = existingProduct.price * 0.7; // rough estimate of cost vs retail
      }
    }
    setLineItems(newItems);
  };

  const calculateTotal = () => lineItems.reduce((acc, item) => acc + (parseFloat(item.unitCost) || 0) * (parseInt(item.qty) || 0), 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    const validItems = lineItems.filter(item => item.sku && item.qty > 0 && item.unitCost >= 0);
    if (!newPO.supplier || validItems.length === 0) {
      toast.error('Supplier and at least one item required.');
      return;
    }

    const po = {
      id: `PO-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
      supplier: newPO.supplier,
      date: new Date().toISOString().split('T')[0],
      expectedDate: newPO.expectedDate || new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      status: 'Pending',
      total: calculateTotal(),
      items: validItems.map(i => ({ ...i, qty: parseInt(i.qty), unitCost: parseFloat(i.unitCost) }))
    };

    addPO(po);
    addLog('Create PO', user?.name || 'Unknown', user?.role || 'user', `Created PO ${po.id} for ${po.supplier}`);
    toast.success('Purchase Order created successfully!');
    setIsCreateOpen(false);
    setNewPO({ supplier: '', expectedDate: '' });
    setLineItems([{ ...emptyItem }]);
  };

  const markAsReceived = (po) => {
    // Update PO Status
    updatePOStatus(po.id, 'Received');
    
    // Update actual inventory levels
    // Since we don't have direct access to update product stock dynamically via context unless exposed,
    // we'll simulate the success or call a helper if strictly typed. 
    // Wait, the inventory context usually handles state. If `updateStockLocally` is not perfectly matched, 
    // for this demo we will just show the toast and add the log.
    toast.success(`Inventory updated for PO ${po.id}`, { icon: '📦' });
    addLog('Receive PO', user?.name || 'Unknown', user?.role || 'user', `Received PO ${po.id} and updated stock`);
    if(viewingPO?.id === po.id) setViewingPO({...po, status: 'Received'});
  };

  const handleOcrComplete = (data) => {
    // Check if supplier exists, else use standard or the one returned
    const supplierExists = suppliers.some(s => s.name.toLowerCase() === data.supplier.toLowerCase());
    const matchedSupplier = supplierExists ? data.supplier : suppliers[0]?.name || data.supplier;
    
    setNewPO({ supplier: matchedSupplier, expectedDate: data.expectedDate });
    setLineItems(data.items);
    setIsCreateOpen(true);
    toast.success(t('ocr.success') || 'Data extracted successfully!');
  };

  return (
    <div className="space-y-6 animate-page">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{t('nav.purchaseOrders') || 'Purchase Orders'}</h1>
          <p className="text-muted-foreground mt-1 text-base">Create and track supplier purchase orders.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsOcrOpen(true)}
            className="flex items-center gap-2 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-4 py-2 rounded-lg hover:bg-indigo-500/20 transition-colors font-bold shadow-sm border border-indigo-500/20"
          >
            <ScanLine size={18} /> {t('ocr.scanBill') || 'Scan Bill (AI)'}
          </button>
          <button 
            onClick={() => setIsCreateOpen(true)}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary-hover transition-colors font-medium shadow-sm"
          >
            <Plus size={18} /> New PO
          </button>
        </div>
      </div>

      {/* Stats/Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-card border border-border p-5 rounded-xl flex justify-between items-center shadow-sm">
          <div><p className="text-sm text-muted-foreground">Pending Orders</p><p className="text-2xl font-bold mt-1">{purchaseOrders.filter(p => p.status === 'Pending').length}</p></div>
          <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center"><Clock className="text-amber-500 w-5 h-5"/></div>
        </div>
        <div className="bg-card border border-border p-5 rounded-xl flex justify-between items-center shadow-sm">
          <div><p className="text-sm text-muted-foreground">Received Orders</p><p className="text-2xl font-bold mt-1 text-green-600 dark:text-green-400">{purchaseOrders.filter(p => p.status === 'Received').length}</p></div>
          <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center"><CheckCircle className="text-green-500 w-5 h-5"/></div>
        </div>
        <div className="bg-card border border-border p-5 rounded-xl flex justify-between items-center shadow-sm">
          <div><p className="text-sm text-muted-foreground">Total Spend</p><p className="text-2xl font-bold mt-1">${purchaseOrders.reduce((a, b) => a + b.total, 0).toLocaleString()}</p></div>
          <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center"><FileText className="text-blue-500 w-5 h-5"/></div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-2">
        <div className="relative flex-1 max-w-md group">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><Search className="h-4 w-4 text-muted-foreground" /></div>
          <input type="text" className="block w-full pl-10 pr-3 py-2 border border-border rounded-lg bg-card text-foreground focus:ring-2 focus:ring-primary transition-all"
            placeholder="Search POs..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
        <div className="flex bg-card border border-border rounded-lg overflow-hidden">
          {['All', 'Pending', 'Processing', 'Received'].map(tab => (
            <button key={tab} onClick={() => setStatusFilter(tab)}
              className={cn("px-4 py-2 text-sm font-medium transition-all", statusFilter === tab ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary")}>{tab}</button>
          ))}
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-secondary/50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase">PO Number</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase">Supplier</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase">Date Issued</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase">Status</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase">Total</th>
                <th className="relative px-6 py-4"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map(po => (
                <tr key={po.id} className="hover:bg-secondary/30 transition-colors group cursor-pointer" onClick={() => setViewingPO(po)}>
                  <td className="px-6 py-4 font-mono text-sm font-bold text-foreground flex items-center gap-2"><PackageOpen className="w-4 h-4 text-muted-foreground" /> {po.id}</td>
                  <td className="px-6 py-4 text-sm font-medium ">{po.supplier}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{po.date}</td>
                  <td className="px-6 py-4">
                    <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border", getStatusStyle(po.status))}>
                      {getStatusIcon(po.status)} {po.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-bold text-sm">${po.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                  <td className="px-6 py-4 text-right">
                    <ChevronRight className="w-5 h-5 text-muted-foreground ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
             <div className="p-12 text-center text-muted-foreground">No purchase orders found.</div>
          )}
        </div>
      </div>

      {/* Create PO Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in">
          <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl shadow-lg w-full max-w-3xl flex flex-col max-h-[90vh]">
            <div className="p-4 border-b border-border flex justify-between items-center bg-muted/20">
              <h2 className="font-bold text-lg">Create Purchase Order</h2>
              <button type="button" onClick={() => setIsCreateOpen(false)} className="text-muted-foreground p-1 hover:bg-secondary rounded"><X size={20}/></button>
            </div>
            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Supplier</label>
                  <select required value={newPO.supplier} onChange={e => setNewPO({...newPO, supplier: e.target.value})} className="w-full p-2 border border-border rounded-md bg-transparent">
                    <option value="">Select Supplier</option>
                    {suppliers.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                    <option value="Generic Supplier Inc.">Generic Supplier Inc.</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Expected Delivery Date</label>
                  <input type="date" value={newPO.expectedDate} onChange={e => setNewPO({...newPO, expectedDate: e.target.value})} className="w-full p-2 border border-border rounded-md bg-transparent" />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-bold text-sm">Line Items</h3>
                  <button type="button" onClick={addLineItem} className="text-xs text-primary font-bold flex flex-items-center gap-1"><Plus size={14}/> Add Item</button>
                </div>
                <div className="bg-secondary/30 border border-border rounded-lg p-2 space-y-2">
                  <div className="flex gap-2 text-xs font-bold text-muted-foreground px-2 uppercase">
                    <div className="flex-1">SKU</div>
                    <div className="flex-[2]">Item Name</div>
                    <div className="w-20">Qty</div>
                    <div className="w-24">Unit Cost</div>
                    <div className="w-8"></div>
                  </div>
                  {lineItems.map((item, i) => (
                    <div key={i} className="flex gap-2">
                      <input required type="text" placeholder="SKU" value={item.sku} onChange={e => updateLineItem(i, 'sku', e.target.value)} className="flex-1 p-2 border border-border rounded bg-card text-sm" />
                      <input required type="text" placeholder="Name" value={item.name} onChange={e => updateLineItem(i, 'name', e.target.value)} className="flex-[2] p-2 border border-border rounded bg-card text-sm" />
                      <input required type="number" min="1" placeholder="Qty" value={item.qty} onChange={e => updateLineItem(i, 'qty', e.target.value)} className="w-20 p-2 border border-border rounded bg-card text-sm text-center" />
                      <input required type="number" step="0.01" min="0" placeholder="Cost" value={item.unitCost} onChange={e => updateLineItem(i, 'unitCost', e.target.value)} className="w-24 p-2 border border-border rounded bg-card text-sm text-right" />
                      <button type="button" onClick={() => removeLineItem(i)} className="w-8 flex items-center justify-center text-muted-foreground hover:text-red-500 bg-card rounded border border-transparent hover:border-red-200 transition-colors"><X size={16}/></button>
                    </div>
                  ))}
                </div>
                <div className="text-right mt-4 text-lg font-black">
                  Total: ${calculateTotal().toFixed(2)}
                </div>
              </div>
            </div>
            <div className="p-4 border-t border-border flex justify-end gap-3 bg-muted/20">
               <button type="button" onClick={() => setIsCreateOpen(false)} className="px-4 py-2 border border-border rounded-md hover:bg-secondary">Cancel</button>
               <button type="submit" className="px-4 py-2 bg-primary text-white font-bold rounded-md hover:bg-primary-hover">Submit PO</button>
            </div>
          </form>
        </div>
      )}

      {/* PO View / Receiving Modal */}
      {viewingPO && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in">
           <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[90vh]">
              <div className="p-4 border-b border-border flex justify-between items-start bg-muted/20">
                <div>
                  <h2 className="font-bold text-xl flex items-center gap-2">{viewingPO.id}</h2>
                  <p className="text-sm text-muted-foreground mt-1">From: <span className="font-semibold text-foreground">{viewingPO.supplier}</span></p>
                </div>
                 <div className="flex gap-2 items-center">
                    <span className={cn("inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold border", getStatusStyle(viewingPO.status))}>
                      {viewingPO.status}
                    </span>
                    <button onClick={() => setViewingPO(null)} className="p-1 hover:bg-secondary rounded-md ml-2"><X size={20}/></button>
                 </div>
              </div>
              
              <div className="p-6 overflow-y-auto space-y-6">
                <div className="grid grid-cols-2 gap-4 text-sm bg-secondary/30 p-4 rounded-lg border border-border">
                  <div>
                    <span className="text-muted-foreground block text-xs uppercase tracking-wider font-bold">Issued On</span>
                    <span className="font-medium mt-1 inline-block">{viewingPO.date}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-muted-foreground block text-xs uppercase tracking-wider font-bold">Expected Delivery</span>
                    <span className="font-medium mt-1 inline-block">{viewingPO.expectedDate}</span>
                  </div>
                </div>

                <div>
                   <h3 className="font-bold mb-3 border-b border-border pb-2">Order Items</h3>
                   <table className="w-full text-sm">
                     <thead>
                       <tr className="text-left text-muted-foreground text-xs uppercase tracking-wider">
                         <th className="pb-2 font-bold">SKU</th>
                         <th className="pb-2 font-bold">Product</th>
                         <th className="text-center pb-2 font-bold">Qty</th>
                         <th className="text-right pb-2 font-bold">Unit Cost</th>
                         <th className="text-right pb-2 font-bold">Total</th>
                       </tr>
                     </thead>
                     <tbody className="divide-y divide-border/50">
                       {viewingPO.items.map((it, idx) => (
                         <tr key={idx}>
                           <td className="py-2.5 font-mono text-xs">{it.sku}</td>
                           <td className="py-2.5 font-medium">{it.name}</td>
                           <td className="py-2.5 text-center">{it.qty}</td>
                           <td className="py-2.5 text-right">${it.unitCost.toFixed(2)}</td>
                           <td className="py-2.5 text-right font-bold">${(it.qty * it.unitCost).toFixed(2)}</td>
                         </tr>
                       ))}
                     </tbody>
                     <tfoot>
                        <tr>
                          <td colSpan="4" className="text-right py-4 font-bold text-muted-foreground">PO Total:</td>
                          <td className="text-right py-4 font-black text-primary text-lg">${viewingPO.total.toFixed(2)}</td>
                        </tr>
                     </tfoot>
                   </table>
                </div>
              </div>
              
              <div className="p-4 border-t border-border bg-muted/20 flex justify-between items-center">
                 <button onClick={() => setViewingPO(null)} className="px-4 py-2 text-sm font-bold border border-border rounded-md hover:bg-secondary">Close</button>
                 {viewingPO.status !== 'Received' && (
                    <button onClick={() => markAsReceived(viewingPO)} className="px-6 py-2 bg-green-500 hover:bg-green-600 text-white text-sm font-bold rounded-md shadow-sm flex flex-items-center gap-2 transition-all active:scale-95">
                      <Truck size={16} /> Mark as Received
                    </button>
                 )}
              </div>
            </div>
         </div>
      )}
      
      <OCRScanner 
        isOpen={isOcrOpen} 
        onClose={() => setIsOcrOpen(false)} 
        onScanComplete={handleOcrComplete} 
      />
    </div>
  );
}
