import React, { useState } from 'react';
import { 
  Plus, Search, Filter, MoreVertical, Edit, Trash2,
  AlertCircle, PackageCheck, X, AlertTriangle, Store, Warehouse, Printer, Download, Truck
} from 'lucide-react';
import toast from 'react-hot-toast';
import { cn } from '../components/Sidebar';
import { useLanguage } from '../context/LanguageContext';
import { exportToCSV, handlePrint } from '../utils/exportUtils';
import { useNotifications } from '../context/NotificationContext';
import { useSuppliers } from '../context/SuppliersContext';
import { useInventory } from '../context/InventoryContext';
import { useAudit } from '../context/AuditContext';
import { useAuth } from '../context/AuthContext';
import PredictiveAnalyticsCard from '../components/inventory/PredictiveAnalyticsCard';
import EmptyState from '../components/EmptyState';

export default function Inventory() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  
  const { products, addProduct, deleteProduct, addBatch, deleteBatch } = useInventory();
  const { suppliers } = useSuppliers();
  const { addLog } = useAudit();
  const { user } = useAuth();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [deleteConfirmDialog, setDeleteConfirmDialog] = useState({ isOpen: false, productId: null, productName: '' });
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [selectedProductForBatches, setSelectedProductForBatches] = useState(null);
  const [newBatch, setNewBatch] = useState({ batchNumber: '', expiryDate: '', quantity: 0, location: 'store' });
  const [newProduct, setNewProduct] = useState({ name: '', sku: '', category: 'Electronics', supplierId: '', price: 0, batchNumber: '', expiryDate: '', initialQuantity: 0, location: 'store' });
  const { t } = useLanguage();
  const { addNotification } = useNotifications();

  const getStockStatus = (stock) => {
    if (stock === 0) return 'Out of Stock';
    if (stock <= 15) return 'Low Stock';
    return 'In Stock';
  };

  const filteredProducts = products.filter(product => {
    const total = product.storeStock + product.warehouseStock;
    const status = getStockStatus(total);
    
    // Search match
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          product.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          product.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Status Filter match
    const matchesStatus = statusFilter === 'All' || status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status) => {
    switch(status) {
      case 'In Stock': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800';
      case 'Low Stock': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800';
      case 'Out of Stock': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusLabel = (status) => {
    switch(status) {
      case 'In Stock': return t('inventory.inStock');
      case 'Low Stock': return t('inventory.lowStock');
      case 'Out of Stock': return t('inventory.outOfStock');
      default: return status;
    }
  };

  const handleAddProduct = (e) => {
    e.preventDefault();
    const product = {
      ...newProduct, 
      id: Math.random().toString(36).substr(2, 9),
      price: parseFloat(newProduct.price), 
      batches: [{
        id: Math.random().toString(36).substr(2, 9),
        batchNumber: newProduct.batchNumber || `BAT-${Math.floor(Math.random()*10000)}`,
        expiryDate: newProduct.expiryDate,
        quantity: parseInt(newProduct.initialQuantity, 10) || 0,
        location: newProduct.location
      }]
    };
    
    addProduct(product);
    addLog('Add Product', user?.name || 'Unknown', user?.role || 'user', `Added product: ${product.name}`);
    setIsAddModalOpen(false);
    
    if (product.batches[0].quantity <= 15) {
      addNotification({
        title: t('notif.lowStock.title') || 'Low Stock Alert',
        message: `${product.name} is running low (${product.batches[0].quantity} left).`,
        type: 'warning'
      });
    }

    setNewProduct({ name: '', sku: '', category: 'Electronics', supplierId: '', price: 0, batchNumber: '', expiryDate: '', initialQuantity: 0, location: 'store' });
    toast.success(`${t('inventory.saveProduct')} `, { style: { borderRadius: '10px', background: 'var(--color-card)', color: 'var(--color-foreground)', border: '1px solid var(--border)' } });
  };

  const handleAddBatch = (e) => {
    e.preventDefault();
    if (!selectedProductForBatches) return;
    const batch = {
      ...newBatch,
      id: Math.random().toString(36).substr(2, 9),
      quantity: parseInt(newBatch.quantity, 10) || 0,
    };
    addBatch(selectedProductForBatches.id, batch);
    
    toast.success('Batch added successfully!');
    setNewBatch({ batchNumber: '', expiryDate: '', quantity: 0, location: 'store' });
    // Update local state for the modal view
    setSelectedProductForBatches(prev => ({
      ...prev,
      batches: [...(prev.batches || []), batch]
    }));
  };

  const confirmDelete = (product) => setDeleteConfirmDialog({ isOpen: true, productId: product.id, productName: product.name });

  const executeDelete = () => {
    deleteProduct(deleteConfirmDialog.productId);
    addLog('Delete Product', user?.name || 'Unknown', user?.role || 'user', `Deleted product: ${deleteConfirmDialog.productName}`);
    setDeleteConfirmDialog({ isOpen: false, productId: null, productName: '' });
    toast.success(t('common.delete') + ' ✔', { icon: '🗑️', style: { borderRadius: '10px', background: 'var(--color-card)', color: 'var(--color-foreground)', border: '1px solid var(--border)' } });
  };

  const filterTabs = [
    { key: 'All', label: t('inventory.all') },
    { key: 'In Stock', label: t('inventory.inStock') },
    { key: 'Low Stock', label: t('inventory.lowStock') },
    { key: 'Out of Stock', label: t('inventory.outOfStock') }
  ];

  const handleExport = () => {
    const exportData = filteredProducts.map(p => ({
      ID: p.id,
      Name: p.name,
      SKU: p.sku,
      Category: p.category,
      Status: getStockStatus(p.storeStock + p.warehouseStock),
      Store_Stock: p.storeStock,
      Warehouse_Stock: p.warehouseStock,
      Total_Stock: p.storeStock + p.warehouseStock,
      Price: p.price
    }));
    exportToCSV(exportData, 'Inventory_Report.csv');
    toast.success(t('reports.export') + '...', { icon: '📊' });
  };

  return (
    <div className="space-y-6 relative animate-page">
      <PredictiveAnalyticsCard products={products} />
      
      <div className="flex flex-col flex-wrap sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{t('inventory.title')}</h1>
          <p className="text-muted-foreground mt-1 text-base">{t('inventory.subtitle')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={handlePrint} className="flex items-center gap-2 bg-secondary text-foreground border border-border px-3 py-2.5 rounded-lg hover:bg-secondary/80 transition-colors font-medium shadow-sm active:scale-95">
            <Printer size={18} />
            <span className="hidden sm:inline">{t('reports.print')}</span>
          </button>
          <button onClick={handleExport} className="flex items-center gap-2 bg-secondary text-foreground border border-border px-3 py-2.5 rounded-lg hover:bg-secondary/80 transition-colors font-medium shadow-sm active:scale-95">
            <Download size={18} />
            <span className="hidden sm:inline">{t('reports.export')}</span>
          </button>
          <button onClick={() => setIsAddModalOpen(true)} className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-lg hover:bg-primary-hover transition-colors font-medium shadow-sm active:scale-95">
            <Plus size={18} />
            {t('inventory.addProduct')}
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md group">
          <div className="absolute inset-y-0 ltr:left-0 rtl:right-0 ltr:pl-3 rtl:pr-3 flex items-center pointer-events-none transition-colors group-focus-within:text-primary">
            <Search className="h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          </div>
          <input type="text" className="block w-full ltr:pl-10 rtl:pr-10 ltr:pr-3 rtl:pl-3 py-2 border border-border rounded-lg leading-5 bg-card text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring sm:text-sm transition-all shadow-sm"
            placeholder={t('inventory.searchPlaceholder')} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
        
        {/* Status Filter Tabs */}
        <div className="flex bg-card border border-border rounded-lg shadow-sm overflow-hidden overflow-x-auto whitespace-nowrap hide-scrollbar">
          {filterTabs.map(tab => (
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

      <div className="overflow-x-auto pb-4 px-1">
        <table className="min-w-full border-separate" style={{ borderSpacing: '0 0.6rem' }}>
          <thead>
            <tr>
              <th scope="col" className="px-6 py-3 ltr:text-left rtl:text-right text-[11px] font-bold text-muted-foreground uppercase tracking-wider">{t('inventory.productDetails')}</th>
              <th scope="col" className="px-6 py-3 ltr:text-left rtl:text-right text-[11px] font-bold text-muted-foreground uppercase tracking-wider">{t('inventory.category')}</th>
              <th scope="col" className="px-6 py-3 ltr:text-left rtl:text-right text-[11px] font-bold text-muted-foreground uppercase tracking-wider">{t('inventory.totalStock')}</th>
              <th scope="col" className="px-6 py-3 ltr:text-left rtl:text-right text-[11px] font-bold text-muted-foreground uppercase tracking-wider">{t('inventory.price')}</th>
              <th scope="col" className="relative px-6 py-3"><span className="sr-only">{t('common.actions')}</span></th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map((product, idx) => {
              const totalStock = product.storeStock + product.warehouseStock;
              const status = getStockStatus(totalStock);
              
              return (
                <tr 
                  key={product.id} 
                  className="group shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300" 
                  style={{ animation: `slideUpFade 0.4s ease-out ${idx * 0.05}s both` }}
                >
                  <td className="px-6 py-4 whitespace-nowrap bg-card/60 backdrop-blur-sm border-y border-border/40 ltr:border-l rtl:border-r ltr:rounded-l-2xl rtl:rounded-r-2xl">
                    <div className="flex items-center">
                      <div className="h-10 w-10 flex-shrink-0 bg-primary/10 rounded-xl flex items-center justify-center border border-primary/20 shadow-sm group-hover:scale-105 transition-transform">
                        <PackageCheck className="h-5 w-5 text-primary" />
                      </div>
                      <div className="ltr:ml-4 rtl:mr-4">
                        <div className="text-sm font-bold text-foreground">{product.name}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">SKU: <span className="font-mono bg-secondary px-1.5 py-0.5 rounded text-[10px] border border-border/50">{product.sku}</span></div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap bg-card/60 backdrop-blur-sm border-y border-border/40">
                    <div className="flex flex-col gap-1.5 items-start">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold bg-secondary text-secondary-foreground border border-border/50 shadow-sm">{t(`inventory.cat${product.category}`) || product.category}</span>
                      {product.supplierId && (
                        <div className="flex items-center text-[11px] text-muted-foreground gap-1.5 bg-background/50 px-2 py-0.5 rounded-md border border-border/30">
                          <Truck className="h-3 w-3" />
                          <span className="font-medium">{suppliers.find(s => s.id === product.supplierId)?.name || t('common.unknownSupplier')}</span>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap bg-card/60 backdrop-blur-sm border-y border-border/40 w-[240px]">
                    <div className="flex flex-col gap-1.5 items-start">
                      <span className={cn("inline-flex items-center px-2.5 py-1.5 rounded-lg text-[11px] font-bold border shadow-sm", getStatusColor(status))}>
                        {status === 'Low Stock' || status === 'Out of Stock' ? <AlertCircle className="w-3.5 h-3.5 ltr:mr-1.5 rtl:ml-1.5" /> : null}
                        {getStatusLabel(status)}
                      </span>
                      
                      <div className="flex flex-col mt-2 gap-1.5 w-full bg-background/40 p-2 rounded-xl border border-border/30">
                        <div className="flex items-center justify-between text-[11px]">
                          <div className="flex items-center text-muted-foreground"><Store className="h-3.5 w-3.5 ltr:mr-1.5 rtl:ml-1.5" /> {t('inventory.store')}</div>
                          <span className={cn("font-bold", product.storeStock === 0 ? "text-red-500" : "text-foreground")}>{product.storeStock}</span>
                        </div>
                        <div className="flex items-center justify-between text-[11px]">
                          <div className="flex items-center text-muted-foreground"><Warehouse className="h-3.5 w-3.5 ltr:mr-1.5 rtl:ml-1.5" /> {t('inventory.warehouse')}</div>
                          <span className={cn("font-bold", product.warehouseStock === 0 ? "text-red-500" : "text-foreground")}>{product.warehouseStock}</span>
                        </div>
                      </div>

                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap bg-card/60 backdrop-blur-sm border-y border-border/40 text-sm font-bold text-foreground">
                    <span className="text-muted-foreground text-xs">$</span>{product.price.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap bg-card/60 backdrop-blur-sm border-y border-border/40 ltr:border-r rtl:border-l ltr:rounded-r-2xl rtl:rounded-l-2xl ltr:text-right rtl:text-left text-sm font-medium">
                    <div className="flex items-center ltr:justify-end rtl:justify-start gap-1.5 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0 rtl:-translate-x-2 rtl:group-hover:translate-x-0">
                      <button onClick={() => { setSelectedProductForBatches(product); setIsBatchModalOpen(true); }} title={t('common.viewBatches') || 'Manage Batches'} className="p-2 text-muted-foreground hover:text-indigo-600 transition-colors hover:bg-indigo-600/10 rounded-xl shadow-sm bg-background border border-border/50"><PackageCheck className="h-4 w-4" /></button>
                      <button title={t('common.edit')} className="p-2 text-muted-foreground hover:text-primary transition-colors hover:bg-primary/10 rounded-xl shadow-sm bg-background border border-border/50"><Edit className="h-4 w-4" /></button>
                      <button onClick={() => confirmDelete(product)} title={t('common.delete')} className="p-2 text-muted-foreground hover:text-destructive transition-colors hover:bg-destructive/10 rounded-xl shadow-sm bg-background border border-border/50"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
        {filteredProducts.length === 0 && (
          <EmptyState 
            icon={Search}
            title={t('inventory.noProducts')}
            description={searchTerm ? `${t('inventory.noProducts')} "${searchTerm}".` : 'No products available in the inventory yet.'}
            actionLabel={searchTerm ? t('inventory.clearSearch') : t('inventory.addProduct')}
            onAction={searchTerm ? () => setSearchTerm('') : () => setIsAddModalOpen(true)}
          />
        )}

      {filteredProducts.length > 0 && (
        <div className="flex items-center justify-between border-t border-border pt-4">
          <div className="text-sm text-muted-foreground">
            {t('common.showing')} <span className="font-semibold text-foreground">1</span> {t('common.of')} <span className="font-semibold text-foreground">{filteredProducts.length}</span> {t('common.of')} <span className="font-semibold text-foreground">{products.length}</span> {t('common.results')}
          </div>
          <div className="flex gap-2">
            <button className="px-3 py-1 text-sm border border-border rounded-md hover:bg-secondary transition-colors disabled:opacity-50" disabled>{t('common.previous')}</button>
            <button className="px-3 py-1 text-sm border border-border rounded-md hover:bg-secondary transition-colors disabled:opacity-50" disabled>{t('common.next')}</button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirmDialog.isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-card border border-border rounded-xl shadow-lg w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 text-center">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4 border border-red-200">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">{t('inventory.deleteProduct')}</h3>
              <p className="text-sm text-muted-foreground">
                {t('inventory.deleteConfirm')} <span className="font-semibold text-foreground">"{deleteConfirmDialog.productName}"</span>? {t('inventory.cannotUndo')}
              </p>
            </div>
            <div className="flex items-center gap-3 p-4 bg-secondary/50 border-t border-border">
              <button onClick={() => setDeleteConfirmDialog({ isOpen: false, productId: null, productName: '' })}
                className="flex-1 px-4 py-2 border border-border text-foreground text-sm font-medium rounded-md hover:bg-secondary transition-colors bg-card">{t('common.cancel')}</button>
              <button onClick={executeDelete}
                className="flex-1 px-4 py-2 bg-destructive text-destructive-foreground text-sm font-medium rounded-md hover:bg-red-700 transition-colors shadow-sm">{t('common.delete')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-card border border-border rounded-xl shadow-lg w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <h2 className="text-lg font-bold text-foreground">{t('inventory.addNewProduct')}</h2>
              <button onClick={() => setIsAddModalOpen(false)} className="text-muted-foreground hover:bg-secondary hover:text-foreground p-1 rounded-md transition-colors"><X size={20} /></button>
            </div>
            <form onSubmit={handleAddProduct} className="p-6 space-y-4">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium text-foreground">{t('inventory.productName')}</label>
                <input id="name" type="text" required value={newProduct.name} onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                  className="w-full px-3 py-2 border border-border rounded-md bg-transparent focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all" placeholder={t('inventory.namePlaceholder') || "e.g. Wireless Mouse"} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="sku" className="text-sm font-medium text-foreground">{t('inventory.skuCode')}</label>
                  <input id="sku" type="text" required value={newProduct.sku} onChange={(e) => setNewProduct({...newProduct, sku: e.target.value})}
                    className="w-full px-3 py-2 border border-border rounded-md bg-transparent focus:outline-none focus:ring-2 focus:ring-primary text-sm uppercase transition-all" placeholder={t('inventory.skuPlaceholder') || "COMP-101"} />
                </div>
                <div className="space-y-2">
                  <label htmlFor="category" className="text-sm font-medium text-foreground">{t('inventory.category')}</label>
                  <select id="category" value={newProduct.category} onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                    className="w-full px-3 py-2 border border-border rounded-md bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all cursor-pointer">
                    <option value="Electronics">{t('inventory.catElectronics')}</option>
                    <option value="Furniture">{t('inventory.catFurniture')}</option>
                    <option value="Consumables">{t('inventory.catConsumables')}</option>
                    <option value="Apparel">{t('inventory.catApparel')}</option>
                  </select>
                </div>
              </div>
              
              <div className="space-y-2">
                <label htmlFor="supplier" className="text-sm font-medium text-foreground">{t('suppliers.supplier') || 'Supplier'}</label>
                <select id="supplier" value={newProduct.supplierId} onChange={(e) => setNewProduct({...newProduct, supplierId: e.target.value})}
                  className="w-full px-3 py-2 border border-border rounded-md bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all cursor-pointer">
                  <option value="">{t('common.select') || 'Select Supplier'}...</option>
                  {suppliers.filter(s => s.status === 'Active').map(supplier => (
                    <option key={supplier.id} value={supplier.id}>{supplier.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="batchNumber" className="text-sm font-medium text-foreground">{t('inventory.batchNumber') || 'Batch Number'}</label>
                  <input id="batchNumber" type="text" value={newProduct.batchNumber} onChange={(e) => setNewProduct({...newProduct, batchNumber: e.target.value})}
                    className="w-full px-3 py-2 border border-border rounded-md bg-transparent focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all" placeholder="BAT-101" />
                </div>
                <div className="space-y-2">
                  <label htmlFor="expiryDate" className="text-sm font-medium text-foreground">{t('inventory.expiryDate') || 'Expiry Date'}</label>
                  <input id="expiryDate" type="date" value={newProduct.expiryDate} onChange={(e) => setNewProduct({...newProduct, expiryDate: e.target.value})}
                    className="w-full px-3 py-2 border border-border rounded-md bg-transparent focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="initialQuantity" className="text-sm font-medium text-foreground">{t('inventory.initialQuantity') || 'Initial Quantity'}</label>
                  <input id="initialQuantity" required type="number" min="0" value={newProduct.initialQuantity} onChange={(e) => setNewProduct({...newProduct, initialQuantity: e.target.value})}
                    className="w-full px-3 py-2 border border-border rounded-md bg-transparent focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all" placeholder="0" />
                </div>
                <div className="space-y-2">
                  <label htmlFor="location" className="text-sm font-medium text-foreground">{t('inventory.location') || 'Location'}</label>
                  <select id="location" value={newProduct.location} onChange={(e) => setNewProduct({...newProduct, location: e.target.value})}
                    className="w-full px-3 py-2 border border-border rounded-md bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all cursor-pointer">
                    <option value="store">{t('inventory.store') || 'Store'}</option>
                    <option value="warehouse">{t('inventory.warehouse') || 'Warehouse'}</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="price" className="text-sm font-medium text-foreground">{t('inventory.unitPrice')}</label>
                <input id="price" type="number" min="0" step="0.01" required value={newProduct.price} onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                  className="w-full px-3 py-2 border border-border rounded-md bg-transparent focus:outline-none focus:ring-2 focus:ring-primary text-sm transition-all" placeholder="0.00" />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border mt-6">
                <button type="button" onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 border border-border text-foreground text-sm font-medium rounded-md hover:bg-secondary transition-colors bg-transparent">{t('common.cancel')}</button>
                <button type="submit"
                  className="px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:bg-primary-hover transition-colors shadow-sm active:scale-95">{t('inventory.saveProduct')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Batches Modal */}
      {isBatchModalOpen && selectedProductForBatches && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-card border border-border rounded-xl shadow-lg w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
              <h2 className="text-lg font-bold text-foreground">
                {t('inventory.manageBatches') || 'Manage Batches'} - {selectedProductForBatches.name}
              </h2>
              <button onClick={() => { setIsBatchModalOpen(false); setSelectedProductForBatches(null); }} className="text-muted-foreground hover:bg-secondary hover:text-foreground p-1 rounded-md transition-colors"><X size={20} /></button>
            </div>
            
            <div className="overflow-y-auto p-6 space-y-6">
              {/* Existing Batches */}
              <div className="rounded-xl border border-border overflow-hidden">
                <table className="w-full text-sm ltr:text-left rtl:text-right">
                  <thead className="bg-muted">
                    <tr>
                      <th className="px-4 py-3 font-semibold text-muted-foreground">{t('inventory.batchNumber') || 'Batch Number'}</th>
                      <th className="px-4 py-3 font-semibold text-muted-foreground">{t('inventory.expiryDate') || 'Expiry'}</th>
                      <th className="px-4 py-3 font-semibold text-muted-foreground">{t('inventory.location') || 'Location'}</th>
                      <th className="px-4 py-3 font-semibold text-muted-foreground">{t('inventory.quantity') || 'QTY'}</th>
                      <th className="px-4 py-3 font-semibold text-muted-foreground text-center">{t('common.actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(selectedProductForBatches.batches || []).map(b => (
                      <tr key={b.id} className="border-t border-border">
                        <td className="px-4 py-3 font-mono">{b.batchNumber || 'N/A'}</td>
                        <td className="px-4 py-3">
                          {b.expiryDate ? (
                            <span className={new Date(b.expiryDate) < new Date(new Date().setDate(new Date().getDate() + 30)) ? "text-red-500 font-bold" : ""}>
                              {new Date(b.expiryDate).toLocaleDateString()}
                            </span>
                          ) : 'No expiry'}
                        </td>
                        <td className="px-4 py-3 capitalize">{b.location}</td>
                        <td className="px-4 py-3 font-bold">{b.quantity}</td>
                        <td className="px-4 py-3 text-center">
                          <button onClick={() => { 
                            deleteBatch(selectedProductForBatches.id, b.id);
                            setSelectedProductForBatches(prev => ({...prev, batches: prev.batches.filter(bx => bx.id !== b.id)}));
                          }} className="p-1.5 text-muted-foreground hover:text-destructive transition-colors hover:bg-destructive/10 rounded-lg"><Trash2 className="h-4 w-4" /></button>
                        </td>
                      </tr>
                    ))}
                    {!(selectedProductForBatches.batches?.length) && (
                      <tr><td colSpan="5" className="px-4 py-6 text-center text-muted-foreground">{t('inventory.noBatches') || 'No batches found. Add one below.'}</td></tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Add New Batch Form */}
              <div className="bg-secondary/30 p-4 rounded-xl border border-border border-dashed">
                <h3 className="text-sm font-bold text-foreground flex items-center gap-2 mb-3"><Plus size={16} /> {t('inventory.addNewBatch') || 'Add New Batch'}</h3>
                <form onSubmit={handleAddBatch} className="grid grid-cols-2 md:grid-cols-5 gap-3 items-end">
                  <div className="space-y-1.5 md:col-span-1">
                    <label className="text-xs font-medium text-foreground">Batch Number</label>
                    <input type="text" value={newBatch.batchNumber} onChange={e => setNewBatch({...newBatch, batchNumber: e.target.value})} className="w-full px-2.5 py-1.5 border border-border rounded-md bg-card text-sm" placeholder="BAT-..." />
                  </div>
                  <div className="space-y-1.5 md:col-span-1">
                    <label className="text-xs font-medium text-foreground">Expiry</label>
                    <input type="date" value={newBatch.expiryDate} onChange={e => setNewBatch({...newBatch, expiryDate: e.target.value})} className="w-full px-2.5 py-1.5 border border-border rounded-md bg-card text-sm" />
                  </div>
                  <div className="space-y-1.5 md:col-span-1">
                    <label className="text-xs font-medium text-foreground">Location</label>
                    <select value={newBatch.location} onChange={e => setNewBatch({...newBatch, location: e.target.value})} className="w-full px-2.5 py-1.5 border border-border rounded-md bg-card text-sm">
                      <option value="store">Store</option>
                      <option value="warehouse">Warehouse</option>
                    </select>
                  </div>
                  <div className="space-y-1.5 md:col-span-1">
                    <label className="text-xs font-medium text-foreground">Quantity</label>
                    <input type="number" required min="1" value={newBatch.quantity} onChange={e => setNewBatch({...newBatch, quantity: e.target.value})} className="w-full px-2.5 py-1.5 border border-border rounded-md bg-card text-sm" placeholder="0" />
                  </div>
                  <div className="md:col-span-1 border">
                    <button type="submit" className="w-full px-3 py-1.5 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:bg-primary-hover transition-colors">Add</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
