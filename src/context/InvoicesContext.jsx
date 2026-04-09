import React, { createContext, useContext, useState } from 'react';

const initialInvoices = [
  { id: '1', number: 'INV-2026-001', customer: 'Cairo Tech Hub', date: '2026-03-21', dueDate: '2026-04-21', items: [{ name: 'Wireless Headphones', qty: 10, price: 99.99 }, { name: 'Mechanical Keyboard', qty: 5, price: 129.50 }], status: 'Paid', total: 1647.40 },
  { id: '2', number: 'INV-2026-002', customer: 'Al-Nour Market', date: '2026-03-20', dueDate: '2026-04-20', items: [{ name: 'Coffee Beans (1kg)', qty: 20, price: 24.99 }], status: 'Pending', total: 499.80 },
  { id: '3', number: 'INV-2026-003', customer: 'Smart Home Egypt', date: '2026-03-18', dueDate: '2026-04-18', items: [{ name: 'HD Monitor 27"', qty: 3, price: 199.99 }, { name: 'Desk Lamp', qty: 6, price: 34.99 }], status: 'Paid', total: 809.91 },
  { id: '4', number: 'INV-2026-004', customer: 'Delta Office Solutions', date: '2026-03-15', dueDate: '2026-03-30', items: [{ name: 'Ergonomic Chair', qty: 4, price: 249.00 }], status: 'Overdue', total: 996.00 },
  { id: '5', number: 'INV-2026-005', customer: 'Express Logistics', date: '2026-03-12', dueDate: '2026-04-12', items: [{ name: 'Gaming Mouse', qty: 15, price: 59.99 }, { name: 'Mechanical Keyboard', qty: 10, price: 129.50 }], status: 'Paid', total: 2194.85 },
  { id: '6', number: 'INV-2026-006', customer: 'Nile University Store', date: '2026-03-10', dueDate: '2026-04-10', items: [{ name: 'Cotton T-Shirt', qty: 50, price: 19.99 }], status: 'Pending', total: 999.50 },
  { id: '7', number: 'INV-2026-007', customer: 'Cairo Tech Hub', date: '2026-03-05', dueDate: '2026-03-20', items: [{ name: 'Running Shoes', qty: 8, price: 89.99 }], status: 'Overdue', total: 719.92 },
  { id: '8', number: 'INV-2026-008', customer: 'Al-Nour Market', date: '2026-03-01', dueDate: '2026-04-01', items: [{ name: 'Coffee Mug', qty: 30, price: 14.99 }], status: 'Paid', total: 449.70 },
];

const InvoicesContext = createContext(null);

export const InvoicesProvider = ({ children }) => {
  const [invoices, setInvoices] = useState(initialInvoices);

  const addInvoice = (invoice) => setInvoices(prev => [invoice, ...prev]);
  const updateInvoice = (id, data) => setInvoices(prev => prev.map(inv => inv.id === id ? { ...inv, ...data } : inv));
  const deleteInvoice = (id) => setInvoices(prev => prev.filter(inv => inv.id !== id));

  return (
    <InvoicesContext.Provider value={{ invoices, addInvoice, updateInvoice, deleteInvoice }}>
      {children}
    </InvoicesContext.Provider>
  );
};

export const useInvoices = () => {
  const context = useContext(InvoicesContext);
  if (!context) throw new Error('useInvoices must be used within InvoicesProvider');
  return context;
};
