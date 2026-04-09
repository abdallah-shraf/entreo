import React, { createContext, useContext, useState } from 'react';

const enrichProduct = (p) => ({
  ...p,
  get storeStock() { return (this.batches || []).filter(b => b.location === 'store').reduce((sum, b) => sum + Number(b.quantity), 0); },
  get warehouseStock() { return (this.batches || []).filter(b => b.location === 'warehouse').reduce((sum, b) => sum + Number(b.quantity), 0); },
  get totalStock() { return this.storeStock + this.warehouseStock; }
});

const initialProducts = [
  { id: '1', name: 'Wireless Headphones', sku: 'AUDIO-001', category: 'Electronics', supplierId: '1', price: 99.99, batches: [{ id: 'b1', batchNumber: 'BAT-001', expiryDate: '', quantity: 15, location: 'store' }, { id: 'b2', batchNumber: 'BAT-002', expiryDate: '', quantity: 30, location: 'warehouse' }] },
  { id: '2', name: 'Mechanical Keyboard', sku: 'COMP-042', category: 'Electronics', supplierId: '2', price: 129.50, batches: [{ id: 'b3', batchNumber: 'BAT-003', expiryDate: '', quantity: 2, location: 'store' }, { id: 'b4', batchNumber: 'BAT-004', expiryDate: '', quantity: 10, location: 'warehouse' }] },
  { id: '3', name: 'Ergonomic Chair', sku: 'FURN-109', category: 'Furniture', supplierId: '3', price: 249.00, batches: [] },
  { id: '4', name: 'Coffee Beans (1kg)', sku: 'FOOD-088', category: 'Consumables', supplierId: '5', price: 24.99, batches: [{ id: 'b5', batchNumber: 'CB-2026', expiryDate: '2026-08-15', quantity: 50, location: 'store' }, { id: 'b6', batchNumber: 'CB-2027', expiryDate: '2027-01-10', quantity: 100, location: 'warehouse' }] },
  { id: '5', name: 'HD Monitor 27"', sku: 'COMP-055', category: 'Electronics', supplierId: '1', price: 199.99, batches: [{ id: 'b7', batchNumber: 'BAT-007', expiryDate: '', quantity: 8, location: 'warehouse' }] },
].map(enrichProduct);

const InventoryContext = createContext(null);

export const InventoryProvider = ({ children }) => {
  const [products, setProducts] = useState(initialProducts);

  const addProduct = (product) => setProducts(prev => [enrichProduct({ ...product, batches: product.batches || [] }), ...prev]);
  const updateProduct = (id, data) => setProducts(prev => prev.map(p => p.id === id ? enrichProduct({ ...p, ...data }) : p));
  const deleteProduct = (id) => setProducts(prev => prev.filter(p => p.id !== id));
  
  const addBatch = (productId, batch) => {
    setProducts(prev => prev.map(p => {
      if (p.id === productId) {
        return enrichProduct({ ...p, batches: [...(p.batches || []), batch] });
      }
      return p;
    }));
  };

  const updateBatch = (productId, batchId, batchData) => {
    setProducts(prev => prev.map(p => {
      if (p.id === productId) {
        return enrichProduct({ 
          ...p, 
          batches: p.batches.map(b => b.id === batchId ? { ...b, ...batchData } : b) 
        });
      }
      return p;
    }));
  };

  const deleteBatch = (productId, batchId) => {
    setProducts(prev => prev.map(p => {
      if (p.id === productId) {
        return enrichProduct({ 
          ...p, 
          batches: p.batches.filter(b => b.id !== batchId) 
        });
      }
      return p;
    }));
  };

  return (
    <InventoryContext.Provider value={{ products, addProduct, updateProduct, deleteProduct, addBatch, updateBatch, deleteBatch }}>
      {children}
    </InventoryContext.Provider>
  );
};

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (!context) throw new Error('useInventory must be used within InventoryProvider');
  return context;
};
