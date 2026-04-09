import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

// ============================================================
// MODULE CATALOG — Defines all available ERP modules with pricing
// ============================================================
export const MODULE_CATALOG = [
  { id: 'inventory',   nameKey: 'mod.inventory',   icon: 'Package',      price: 29,  color: '#f59e0b', descKey: 'mod.inventoryDesc',   routes: ['/inventory', '/suppliers', '/stock-movement', '/purchase-orders'] },
  { id: 'sales',       nameKey: 'mod.sales',       icon: 'ShoppingCart',  price: 39,  color: '#10b981', descKey: 'mod.salesDesc',       routes: ['/sales', '/customers', '/invoices', '/delivery'] },
  { id: 'accounting',  nameKey: 'mod.accounting',  icon: 'BookOpen',      price: 49,  color: '#3b82f6', descKey: 'mod.accountingDesc',  routes: ['/finance'] },
  { id: 'hr',          nameKey: 'mod.hr',          icon: 'Users',         price: 35,  color: '#8b5cf6', descKey: 'mod.hrDesc',          routes: ['/hr'] },
  { id: 'reports',     nameKey: 'mod.reports',     icon: 'BarChart3',     price: 19,  color: '#ec4899', descKey: 'mod.reportsDesc',     routes: ['/reports'] },
  { id: 'automation',  nameKey: 'mod.automation',  icon: 'Clock',         price: 25,  color: '#06b6d4', descKey: 'mod.automationDesc',  routes: ['/automation-settings'] },
  { id: 'ai',          nameKey: 'mod.ai',          icon: 'Brain',         price: 59,  color: '#a855f7', descKey: 'mod.aiDesc',          routes: [] },
];

// ============================================================
// INDUSTRY PRESETS — AI-powered recommendations by business type
// ============================================================
export const INDUSTRY_PRESETS = [
  { id: 'retail',       nameKey: 'industry.retail',       icon: '🏪', modules: ['inventory', 'sales', 'reports'] },
  { id: 'restaurant',   nameKey: 'industry.restaurant',   icon: '🍽️', modules: ['inventory', 'sales', 'hr'] },
  { id: 'pharmacy',     nameKey: 'industry.pharmacy',     icon: '💊', modules: ['inventory', 'sales', 'reports', 'accounting'] },
  { id: 'construction', nameKey: 'industry.construction', icon: '🏗️', modules: ['inventory', 'hr', 'accounting', 'reports'] },
  { id: 'tech',         nameKey: 'industry.tech',         icon: '💻', modules: ['hr', 'accounting', 'reports', 'automation', 'ai'] },
  { id: 'wholesale',    nameKey: 'industry.wholesale',    icon: '📦', modules: ['inventory', 'sales', 'accounting', 'reports'] },
  { id: 'healthcare',   nameKey: 'industry.healthcare',   icon: '🏥', modules: ['hr', 'inventory', 'accounting', 'reports', 'automation'] },
  { id: 'enterprise',   nameKey: 'industry.enterprise',   icon: '🏢', modules: ['inventory', 'sales', 'accounting', 'hr', 'reports', 'automation', 'ai'] },
];

// All modules active by default for existing users
const ALL_MODULE_IDS = MODULE_CATALOG.map(m => m.id);

const initialSettings = {
  storeName: 'Smart ERP System',
  taxRate: 14,
  vatNumber: '',
  commercialRegister: '',
  eInvoiceStandard: 'ETA',
  eInvoiceEnabled: true,
  currency: '$',
  language: 'en',
  contactEmail: 'admin@erp.com',
  contactPhone: '+1 234 567 8900',
  address: '123 Business Road, Corporate City',
  receiptHeader: 'Thank you for your business!',
  receiptFooter: 'Visit us again soon.',
  geminiApiKey: '',
  primaryColorHex: '#10b981',
  logoUrl: '',
  activeModules: ALL_MODULE_IDS,
  selectedIndustry: null,
};

const SettingsContext = createContext(null);

export const SettingsProvider = ({ children }) => {
  const [settings, setSettingsState] = useState(() => {
    try {
      const saved = localStorage.getItem('erp_global_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Ensure activeModules exists for legacy users
        if (!parsed.activeModules) parsed.activeModules = ALL_MODULE_IDS;
        return parsed;
      }
      return initialSettings;
    } catch {
      return initialSettings;
    }
  });

  useEffect(() => {
    localStorage.setItem('erp_global_settings', JSON.stringify(settings));
    
    if (settings.primaryColorHex) {
      document.documentElement.style.setProperty('--color-primary', settings.primaryColorHex);
      const hex = settings.primaryColorHex.replace('#', '');
      const r = parseInt(hex.substr(0, 2), 16);
      const g = parseInt(hex.substr(2, 2), 16);
      const b = parseInt(hex.substr(4, 2), 16);
      const darken = (color, amount) => Math.max(0, color - amount).toString(16).padStart(2, '0');
      const hoverHex = `#${darken(r, 30)}${darken(g, 30)}${darken(b, 30)}`;
      document.documentElement.style.setProperty('--color-primary-hover', hoverHex);
    }
  }, [settings]);

  const updateSettings = useCallback((newSettings) => {
    setSettingsState(prev => ({ ...prev, ...newSettings }));
  }, []);

  // Check if a specific module is active
  const isModuleActive = useCallback((moduleId) => {
    return (settings.activeModules || ALL_MODULE_IDS).includes(moduleId);
  }, [settings.activeModules]);

  // Check if a specific route is allowed
  const isRouteAllowed = useCallback((path) => {
    // Core routes always allowed
    const coreRoutes = ['/', '/settings', '/kanban', '/data-center', '/roles-permissions', '/audit'];
    if (coreRoutes.includes(path)) return true;
    
    const activeModules = settings.activeModules || ALL_MODULE_IDS;
    return MODULE_CATALOG.some(mod => 
      activeModules.includes(mod.id) && mod.routes.includes(path)
    );
  }, [settings.activeModules]);

  // Calculate monthly subscription price
  const getMonthlyPrice = useMemo(() => {
    const activeModules = settings.activeModules || [];
    return MODULE_CATALOG
      .filter(m => activeModules.includes(m.id))
      .reduce((sum, m) => sum + m.price, 0);
  }, [settings.activeModules]);

  const value = useMemo(() => ({
    settings, updateSettings, isModuleActive, isRouteAllowed, getMonthlyPrice
  }), [settings, updateSettings, isModuleActive, isRouteAllowed, getMonthlyPrice]);

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used within a SettingsProvider');
  return context;
};
