import React, { createContext, useContext, useState } from 'react';

const initialEmployees = [
  { id: 1, name: 'Ahmed Mohamed', email: 'ahmed@erp.com', phone: '+20 100 123 4567', department: 'Engineering', position: 'Senior Developer', salary: 15000, status: 'Active', absences: 2, joinDate: '2023-01-15', avatar: null },
  { id: 2, name: 'Sara Khaled', email: 'sara@erp.com', phone: '+20 101 234 5678', department: 'Sales', position: 'Sales Manager', salary: 12000, status: 'Active', absences: 0, joinDate: '2022-06-20', avatar: null },
  { id: 3, name: 'Omar Hassan', email: 'omar@erp.com', phone: '+20 102 345 6789', department: 'Marketing', position: 'Marketing Lead', salary: 11000, status: 'Active', absences: 1, joinDate: '2023-03-10', avatar: null },
  { id: 4, name: 'Mona Ali', email: 'mona@erp.com', phone: '+20 103 456 7890', department: 'HR', position: 'HR Specialist', salary: 9000, status: 'Active', absences: 0, joinDate: '2023-05-01', avatar: null },
  { id: 5, name: 'Youssef Nabil', email: 'youssef@erp.com', phone: '+20 104 567 8901', department: 'Finance', position: 'Accountant', salary: 10000, status: 'On Leave', absences: 5, joinDate: '2022-11-15', avatar: null },
  { id: 6, name: 'Layla Ibrahim', email: 'layla@erp.com', phone: '+20 105 678 9012', department: 'Engineering', position: 'QA Engineer', salary: 8500, status: 'Active', absences: 0, joinDate: '2024-01-05', avatar: null },
  { id: 7, name: 'Tamer Saeed', email: 'tamer@erp.com', phone: '+20 106 789 0123', department: 'Operations', position: 'Ops Manager', salary: 13000, status: 'Active', absences: 0, joinDate: '2021-09-20', avatar: null },
  { id: 8, name: 'Nour El-Din', email: 'nour@erp.com', phone: '+20 107 890 1234', department: 'Engineering', position: 'Junior Developer', salary: 7000, status: 'Terminated', absences: 12, joinDate: '2023-07-01', avatar: null },
];

const HRContext = createContext(null);

export const HRProvider = ({ children }) => {
  const [employees, setEmployees] = useState(initialEmployees);

  const addEmployee = (emp) => setEmployees(prev => [...prev, emp]);
  const updateEmployee = (id, data) => setEmployees(prev => prev.map(e => e.id === id ? { ...e, ...data } : e));
  const deleteEmployee = (id) => setEmployees(prev => prev.filter(e => e.id !== id));

  return (
    <HRContext.Provider value={{ employees, addEmployee, updateEmployee, deleteEmployee }}>
      {children}
    </HRContext.Provider>
  );
};

export const useHR = () => {
  const context = useContext(HRContext);
  if (!context) throw new Error('useHR must be used within HRProvider');
  return context;
};
