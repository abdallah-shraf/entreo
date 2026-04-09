import React, { createContext, useContext, useState } from 'react';

const initialCustomers = [
  { id: '1', name: 'Cairo Tech Hub', email: 'info@cairotechhub.com', phone: '+20 100 111 2222', address: 'Nasr City, Cairo', totalPurchases: 15, totalSpent: 12450.00, status: 'Active', points: 150, joinDate: '2025-08-12' },
  { id: '2', name: 'Al-Nour Market', email: 'procurement@alnour.com', phone: '+20 111 222 3333', address: 'Heliopolis, Cairo', totalPurchases: 42, totalSpent: 28900.50, status: 'Active', points: 340, joinDate: '2025-05-20' },
  { id: '3', name: 'Delta Office Solutions', email: 'orders@deltaoffice.eg', phone: '+20 122 333 4444', address: 'Mansoura, Dakahlia', totalPurchases: 8, totalSpent: 6780.00, status: 'Active', points: 45, joinDate: '2025-11-03' },
  { id: '4', name: 'Smart Home Egypt', email: 'buy@smarthome.eg', phone: '+20 100 444 5555', address: 'Dokki, Giza', totalPurchases: 23, totalSpent: 18250.75, status: 'Active', points: 210, joinDate: '2025-06-15' },
  { id: '5', name: 'Nile University Store', email: 'store@nileu.edu.eg', phone: '+20 112 555 6666', address: 'Sheikh Zayed, Giza', totalPurchases: 5, totalSpent: 3200.00, status: 'Inactive', points: 10, joinDate: '2025-09-28' },
  { id: '6', name: 'Express Logistics', email: 'admin@expresslog.com', phone: '+20 101 666 7777', address: 'New Cairo, Cairo', totalPurchases: 31, totalSpent: 22100.00, status: 'Active', points: 180, joinDate: '2025-04-10' },
  { id: '7', name: 'GreenLeaf Restaurant', email: 'manager@greenleaf.eg', phone: '+20 100 777 8888', address: 'Zamalek, Cairo', totalPurchases: 0, totalSpent: 0, status: 'Inactive', points: 0, joinDate: '2026-01-15' },
];

const CustomersContext = createContext(null);

export const CustomersProvider = ({ children }) => {
  const [customers, setCustomers] = useState(initialCustomers);

  const addCustomer = (customer) => setCustomers(prev => [customer, ...prev]);
  const updateCustomer = (id, data) => setCustomers(prev => prev.map(c => c.id === id ? { ...c, ...data } : c));
  const deleteCustomer = (id) => setCustomers(prev => prev.filter(c => c.id !== id));

  return (
    <CustomersContext.Provider value={{ customers, addCustomer, updateCustomer, deleteCustomer }}>
      {children}
    </CustomersContext.Provider>
  );
};

export const useCustomers = () => {
  const context = useContext(CustomersContext);
  if (!context) throw new Error('useCustomers must be used within CustomersProvider');
  return context;
};
