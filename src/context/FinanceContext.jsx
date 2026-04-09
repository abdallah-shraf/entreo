import React, { createContext, useContext, useState } from 'react';

// Hardcoded initial transactions for overhead parsing
const initialTransactions = [
  { id: 1, date: '2026-03-20', description: 'Client Consulting', category: 'Income', type: 'income', amount: 5000, method: 'Bank Transfer' },
  { id: 2, date: '2026-03-19', description: 'Monthly Office Rent', category: 'Rent', type: 'expense', amount: 8500, method: 'Auto Debit' },
  { id: 4, date: '2026-03-17', description: 'Google Ads Campaign', category: 'Marketing', type: 'expense', amount: 3200, method: 'Credit Card' },
  { id: 6, date: '2026-03-15', description: 'Software Subscriptions', category: 'Utilities', type: 'expense', amount: 1850, method: 'Credit Card' },
  { id: 8, date: '2026-03-13', description: 'Office Supplies', category: 'Supplies', type: 'expense', amount: 2100, method: 'Credit Card' },
  { id: 10, date: '2026-03-11', description: 'Electricity & Water Bills', category: 'Utilities', type: 'expense', amount: 1350, method: 'Auto Debit' },
];

const FinanceContext = createContext(null);

export const FinanceProvider = ({ children }) => {
  const [transactions, setTransactions] = useState(initialTransactions);

  const addTransaction = (tx) => {
    setTransactions(prev => [{ ...tx, id: Date.now() }, ...prev]);
  };

  return (
    <FinanceContext.Provider value={{ transactions, addTransaction }}>
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) throw new Error('useFinance must be used within FinanceProvider');
  return context;
};
