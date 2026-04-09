import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useLanguage } from './LanguageContext';

const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  const { t } = useLanguage();

  const initialNotifications = useMemo(() => [
    { id: 1, title: t('notif.lowStock.title'), message: t('notif.lowStock.message'), type: 'warning', read: false, time: t('notif.time.2m') },
    { id: 2, title: t('notif.newSale.title'), message: t('notif.newSale.message'), type: 'success', read: false, time: t('notif.time.15m') },
    { id: 3, title: t('notif.leave.title'), message: t('notif.leave.message'), type: 'info', read: false, time: t('notif.time.1h') },
    { id: 4, title: t('notif.payment.title'), message: t('notif.payment.message'), type: 'success', read: true, time: t('notif.time.3h') },
    { id: 5, title: t('notif.system.title'), message: t('notif.system.message'), type: 'info', read: true, time: t('notif.time.1d') },
    { id: 6, title: t('notif.expense.title'), message: t('notif.expense.message'), type: 'warning', read: true, time: t('notif.time.2d') },
  ], [t]);

  const [notifications, setNotifications] = useState(initialNotifications);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAsRead = useCallback((id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const addNotification = useCallback((notification) => {
    setNotifications(prev => [{ ...notification, id: Date.now(), read: false, time: 'Just now' }, ...prev]);
  }, []);

  // Simulate a live smart alert coming in after 10 seconds of app load
  useEffect(() => {
    const timer = setTimeout(() => {
      // Check if we already have it to avoid duplicates during strict mode
      setNotifications(prev => {
        if (prev.some(n => n.title === t('notif.liveAlert.title'))) return prev;
        
        toast.error(t('notif.liveAlert.message'), { 
          icon: '🚨',
          style: { borderRadius: '10px', background: 'var(--color-card)', color: 'var(--color-foreground)', border: '1px solid var(--border)' }
        });

        return [{
          id: Date.now(),
          title: t('notif.liveAlert.title'),
          message: t('notif.liveAlert.message'),
          type: 'warning',
          read: false,
          time: 'Just now'
        }, ...prev];
      });
    }, 12000); // 12 seconds
    
    return () => clearTimeout(timer);
  }, [t]);

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, markAsRead, markAllRead, clearAll, addNotification }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider');
  return ctx;
}
