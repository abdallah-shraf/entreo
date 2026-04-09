import React, { createContext, useContext, useState, useEffect } from 'react';

const PurchaseOrdersContext = createContext();

export function usePurchaseOrders() {
  return useContext(PurchaseOrdersContext);
}

export function PurchaseOrdersProvider({ children }) {
  const [purchaseOrders, setPurchaseOrders] = useState(() => {
    const saved = localStorage.getItem('erp_purchase_orders');
    return saved ? JSON.parse(saved) : [
      {
        id: 'PO-2026-001',
        supplier: 'Global Tech Suppliers',
        date: '2026-03-20',
        expectedDate: '2026-03-25',
        status: 'Received',
        total: 4500.00,
        items: [
          { sku: 'LAP-001', name: 'Dell XPS 15', qty: 3, unitCost: 1500 }
        ]
      },
      {
        id: 'PO-2026-002',
        supplier: 'Office Essentials Co.',
        date: '2026-03-28',
        expectedDate: '2026-04-05',
        status: 'Pending',
        total: 120.00,
        items: [
          { sku: 'PAP-001', name: 'Printer Paper A4', qty: 20, unitCost: 6 }
        ]
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('erp_purchase_orders', JSON.stringify(purchaseOrders));
  }, [purchaseOrders]);

  const addPO = (po) => {
    setPurchaseOrders(prev => [po, ...prev]);
  };

  const updatePOStatus = (id, status) => {
    setPurchaseOrders(prev => prev.map(po => po.id === id ? { ...po, status, receivedDate: status === 'Received' ? new Date().toISOString().split('T')[0] : null } : po));
  };

  const deletePO = (id) => {
    setPurchaseOrders(prev => prev.filter(po => po.id !== id));
  };

  return (
    <PurchaseOrdersContext.Provider value={{ purchaseOrders, addPO, updatePOStatus, deletePO }}>
      {children}
    </PurchaseOrdersContext.Provider>
  );
}
