import React, { createContext, useContext, useState } from 'react';

const initialSuppliers = [
  { id: '1', name: 'TechParts Global', contact: 'Ahmed Hassan', email: 'ahmed@techparts.com', phone: '+20 100 123 4567', address: 'Cairo, Egypt', status: 'Active', products: 12, lastOrder: '2026-03-15' },
  { id: '2', name: 'FurniCraft Co.', contact: 'Sara Ali', email: 'sara@furnicraft.com', phone: '+20 111 234 5678', address: 'Alexandria, Egypt', status: 'Active', products: 8, lastOrder: '2026-03-10' },
  { id: '3', name: 'ElectroSupply Ltd.', contact: 'Mohamed Khaled', email: 'mk@electrosupply.com', phone: '+20 122 345 6789', address: 'Giza, Egypt', status: 'Active', products: 24, lastOrder: '2026-03-18' },
  { id: '4', name: 'PackRight Industries', contact: 'Layla Ibrahim', email: 'layla@packright.com', phone: '+20 100 456 7890', address: 'Mansoura, Egypt', status: 'Inactive', products: 5, lastOrder: '2026-01-22' },
  { id: '5', name: 'GreenFood Supplies', contact: 'Omar Mostafa', email: 'omar@greenfood.com', phone: '+20 112 567 8901', address: 'Tanta, Egypt', status: 'Active', products: 15, lastOrder: '2026-03-20' },
  { id: '6', name: 'OfficeHub Egypt', contact: 'Nadia Youssef', email: 'nadia@officehub.eg', phone: '+20 101 678 9012', address: 'Cairo, Egypt', status: 'Inactive', products: 3, lastOrder: '2025-12-05' },
];

const SuppliersContext = createContext(null);

export const SuppliersProvider = ({ children }) => {
  const [suppliers, setSuppliers] = useState(initialSuppliers);

  const addSupplier = (supplier) => setSuppliers(prev => [supplier, ...prev]);
  const updateSupplier = (id, data) => setSuppliers(prev => prev.map(s => s.id === id ? { ...s, ...data } : s));
  const deleteSupplier = (id) => setSuppliers(prev => prev.filter(s => s.id !== id));

  return (
    <SuppliersContext.Provider value={{ suppliers, addSupplier, updateSupplier, deleteSupplier }}>
      {children}
    </SuppliersContext.Provider>
  );
};

export const useSuppliers = () => {
  const context = useContext(SuppliersContext);
  if (!context) throw new Error('useSuppliers must be used within SuppliersProvider');
  return context;
};
