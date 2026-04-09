import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Mock Users Database
const MOCK_USERS = {
  'admin@erp.com': { id: 1, name: 'Admin User', role: 'admin', password: 'password123', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin' },
  'sales@erp.com': { id: 2, name: 'Sales Rep', role: 'sales', password: 'password123', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sales' },
  'inventory@erp.com': { id: 3, name: 'Inventory Manager', role: 'inventory', password: 'password123', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Inventory' },
  'test@erp.com': { id: 4, name: 'Test User', role: 'cashier', password: 'password123', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Test' },
};

const defaultRolesConfig = {
  admin: ['*'], // Total access
  sales: ['sales', 'customers', 'invoices', 'delivery', 'reports'], // Sales modules
  inventory: ['inventory', 'suppliers', 'stock-movement'] // Inventory modules
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Dynamic RBAC State
  const [rolesConfig, setRolesConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('erp_roles_config');
      return saved ? JSON.parse(saved) : defaultRolesConfig;
    } catch {
      return defaultRolesConfig;
    }
  });

  useEffect(() => {
    localStorage.setItem('erp_roles_config', JSON.stringify(rolesConfig));
  }, [rolesConfig]);

  const addOrUpdateRole = (roleName, permissions) => {
    setRolesConfig(prev => ({ ...prev, [roleName]: permissions }));
  };

  const deleteRole = (roleName) => {
    setRolesConfig(prev => {
      const newRoles = { ...prev };
      delete newRoles[roleName];
      return newRoles;
    });
  };

  useEffect(() => {
    // Check local storage for persistent login
    const storedUser = localStorage.getItem('erp_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (email, password) => {
    // Simulate API call
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const mockUser = MOCK_USERS[email];
        if (mockUser && mockUser.password === password) {
          const { password: _, ...userData } = mockUser; // Omitting password
          setUser(userData);
          localStorage.setItem('erp_user', JSON.stringify(userData));
          resolve(userData);
        } else {
          reject(new Error('Invalid email or password'));
        }
      }, 800);
    });
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('erp_user');
  };

  const hasRole = (allowedRolesOrModules) => {
    if (!user) return false;
    if (user.role === 'admin') return true; // admin overrides everything
    
    // Strict string role matching (for backwards compatibility)
    if (allowedRolesOrModules.includes(user.role)) return true;

    // Advanced dynamic mapping: Check if user's role array includes ANY of the required modules
    const userPermissions = rolesConfig[user.role] || [];
    if (userPermissions.includes('*')) return true;

    return allowedRolesOrModules.some(module => userPermissions.includes(module));
  };

  const value = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    hasRole,
    rolesConfig,
    addOrUpdateRole,
    deleteRole
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
