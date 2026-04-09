import React, { createContext, useContext, useState } from 'react';

const AuditContext = createContext(null);

export const useAudit = () => useContext(AuditContext);

export const AuditProvider = ({ children }) => {
  const [logs, setLogs] = useState([
    { id: 1, action: 'System Setup', user: 'System', role: 'system', date: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), details: 'ERP System initialization completed' },
    { id: 2, action: 'User Login', user: 'Admin User', role: 'admin', date: new Date(Date.now() - 1000 * 60 * 5).toISOString(), details: 'Logged in to dashboard' },
    { id: 3, action: 'Inventory Update', user: 'Inventory Manager', role: 'inventory', date: new Date(Date.now() - 1000 * 60 * 60).toISOString(), details: 'Added 50 units of Cotton T-Shirt' },
    { id: 4, action: 'Sale Completed', user: 'Sales Rep', role: 'sales', date: new Date(Date.now() - 1000 * 60 * 120).toISOString(), details: 'Processed order #10024 ($345.90)' },
  ]);

  const addLog = (action, user, role, details) => {
    setLogs(prev => [{
      id: Date.now(),
      action,
      user,
      role,
      date: new Date().toISOString(),
      details
    }, ...prev]);
  };

  return <AuditContext.Provider value={{ logs, addLog }}>{children}</AuditContext.Provider>;
};
