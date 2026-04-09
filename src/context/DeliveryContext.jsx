import React, { createContext, useContext, useState } from 'react';

const initialDrivers = [
  { id: 'd1', name: 'Ali Sayed', phone: '01011122233', vehicle: 'Motorcycle 1', status: 'Available' },
  { id: 'd2', name: 'Omar Khaled', phone: '01122233344', vehicle: 'Van A', status: 'Available' },
  { id: 'd3', name: 'Hassan Ali', phone: '01233344455', vehicle: 'Motorcycle 2', status: 'On Delivery' },
  { id: 'd4', name: 'Kareem Tarek', phone: '01544455566', vehicle: 'Van B', status: 'Offline' },
];

const initialDeliveries = [
  { id: 'DLV-1001', orderId: 'INV-2026-001', customer: 'Cairo Tech Hub', address: 'Nasr City, Makram Ebeid', driverId: null, status: 'Pending', date: new Date().toISOString() },
  { id: 'DLV-1002', orderId: 'INV-2026-005', customer: 'Express Logistics', address: 'New Cairo, 5th Settlement', driverId: 'd3', status: 'Out for Delivery', date: new Date(Date.now() - 3600000).toISOString() },
  { id: 'DLV-1003', orderId: 'INV-2026-003', customer: 'Smart Home Egypt', address: 'Giza, Dokki', driverId: 'd1', status: 'Delivered', date: new Date(Date.now() - 7200000).toISOString() },
];

const DeliveryContext = createContext(null);

export const DeliveryProvider = ({ children }) => {
  const [drivers, setDrivers] = useState(initialDrivers);
  const [deliveries, setDeliveries] = useState(initialDeliveries);

  const addDelivery = (delivery) => setDeliveries(prev => [{...delivery, id: `DLV-${Date.now().toString().slice(-4)}`}, ...prev]);
  const updateDeliveryStatus = (deliveryId, status) => setDeliveries(prev => prev.map(d => d.id === deliveryId ? { ...d, status } : d));
  const assignDriver = (deliveryId, driverId) => {
    setDeliveries(prev => prev.map(d => d.id === deliveryId ? { ...d, driverId, status: 'Out for Delivery' } : d));
    setDrivers(prev => prev.map(dr => dr.id === driverId ? { ...dr, status: 'On Delivery' } : dr));
  };
  const completeDelivery = (deliveryId) => {
    let assignedDriverId = null;
    setDeliveries(prev => prev.map(d => {
      if(d.id === deliveryId) {
        assignedDriverId = d.driverId;
        return { ...d, status: 'Delivered' };
      }
      return d;
    }));
    // Re-avail driver
    if (assignedDriverId) {
      setDrivers(prev => prev.map(dr => dr.id === assignedDriverId ? { ...dr, status: 'Available' } : dr));
    }
  };

  const updateDriverStatus = (driverId, status) => setDrivers(prev => prev.map(d => d.id === driverId ? { ...d, status } : d));

  return (
    <DeliveryContext.Provider value={{ drivers, deliveries, addDelivery, updateDeliveryStatus, assignDriver, completeDelivery, updateDriverStatus }}>
      {children}
    </DeliveryContext.Provider>
  );
};

export const useDelivery = () => {
  const context = useContext(DeliveryContext);
  if (!context) throw new Error('useDelivery must be used within DeliveryProvider');
  return context;
};
