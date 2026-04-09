import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AppContextProvider } from './context/AppContextProvider';
import ProtectedRoute from './components/ProtectedRoute';
import ModuleGuard from './components/ModuleGuard';
import DashboardLayout from './layouts/DashboardLayout';
import PageLoader from './components/PageLoader';

// Lazy load all pages
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Inventory = lazy(() => import('./pages/Inventory'));
const POS = lazy(() => import('./pages/POS'));
const AuditLogs = lazy(() => import('./pages/AuditLogs'));
const HR = lazy(() => import('./pages/HR'));
const Accounting = lazy(() => import('./pages/Accounting'));
const Settings = lazy(() => import('./pages/Settings'));
const Login = lazy(() => import('./pages/Login'));
const Unauthorized = lazy(() => import('./pages/Unauthorized'));
const Suppliers = lazy(() => import('./pages/Suppliers'));
const StockMovement = lazy(() => import('./pages/StockMovement'));
const Customers = lazy(() => import('./pages/Customers'));
const Invoices = lazy(() => import('./pages/Invoices'));
const Reports = lazy(() => import('./pages/Reports'));
const Delivery = lazy(() => import('./pages/Delivery'));
const AutomationSettings = lazy(() => import('./pages/AutomationSettings'));
const DataCenter = lazy(() => import('./pages/DataCenter'));
const RolesPermissions = lazy(() => import('./pages/RolesPermissions'));
const KanbanBoard = lazy(() => import('./pages/KanbanBoard'));
const PurchaseOrders = lazy(() => import('./pages/PurchaseOrders'));
const SubscriptionHub = lazy(() => import('./pages/SubscriptionHub'));
const AIAdvisor = lazy(() => import('./pages/AIAdvisor'));

function App() {
  return (
    <AppContextProvider>
      <Router>
        <Toaster 
          position="bottom-right"
          toastOptions={{
            className: 'glass !bg-card/80 !border !border-border !text-foreground !backdrop-blur-md shadow-soft',
            style: { borderRadius: '16px', padding: '16px' },
            success: { iconTheme: { primary: '#10b981', secondary: '#ffffff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#ffffff' } },
          }}
        />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/unauthorized" element={<Unauthorized />} />
          
            <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
              {/* Core — Always accessible */}
              <Route path="/" element={<Dashboard />} />

              {/* Inventory Module */}
              <Route path="/inventory" element={<ProtectedRoute allowedRoles={['admin', 'inventory']}><ModuleGuard module="inventory"><Inventory /></ModuleGuard></ProtectedRoute>} />
              <Route path="/suppliers" element={<ProtectedRoute allowedRoles={['admin', 'inventory']}><ModuleGuard module="inventory"><Suppliers /></ModuleGuard></ProtectedRoute>} />
              <Route path="/stock-movement" element={<ProtectedRoute allowedRoles={['admin', 'inventory']}><ModuleGuard module="inventory"><StockMovement /></ModuleGuard></ProtectedRoute>} />
              <Route path="/purchase-orders" element={<ProtectedRoute allowedRoles={['admin', 'inventory']}><ModuleGuard module="inventory"><PurchaseOrders /></ModuleGuard></ProtectedRoute>} />

              {/* Sales Module */}
              <Route path="/sales" element={<ProtectedRoute allowedRoles={['admin', 'sales']}><ModuleGuard module="sales"><POS /></ModuleGuard></ProtectedRoute>} />
              <Route path="/customers" element={<ProtectedRoute allowedRoles={['admin', 'sales']}><ModuleGuard module="sales"><Customers /></ModuleGuard></ProtectedRoute>} />
              <Route path="/invoices" element={<ProtectedRoute allowedRoles={['admin', 'sales']}><ModuleGuard module="sales"><Invoices /></ModuleGuard></ProtectedRoute>} />
              <Route path="/delivery" element={<ProtectedRoute allowedRoles={['admin', 'sales']}><ModuleGuard module="sales"><Delivery /></ModuleGuard></ProtectedRoute>} />

              {/* HR Module */}
              <Route path="/hr" element={<ProtectedRoute allowedRoles={['admin']}><ModuleGuard module="hr"><HR /></ModuleGuard></ProtectedRoute>} />

              {/* Reports Module */}
              <Route path="/reports" element={<ProtectedRoute allowedRoles={['admin', 'sales']}><ModuleGuard module="reports"><Reports /></ModuleGuard></ProtectedRoute>} />

              {/* Accounting Module */}
              <Route path="/finance" element={<ProtectedRoute allowedRoles={['admin']}><ModuleGuard module="accounting"><Accounting /></ModuleGuard></ProtectedRoute>} />

              {/* Automation Module */}
              <Route path="/automation-settings" element={<ProtectedRoute allowedRoles={['admin']}><ModuleGuard module="automation"><AutomationSettings /></ModuleGuard></ProtectedRoute>} />

              {/* Core Management — Always accessible */}
              <Route path="/ai-advisor" element={<ProtectedRoute allowedRoles={['admin']}><ModuleGuard module="ai"><AIAdvisor /></ModuleGuard></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute allowedRoles={['admin']}><Settings /></ProtectedRoute>} />
              <Route path="/subscription" element={<ProtectedRoute allowedRoles={['admin']}><SubscriptionHub /></ProtectedRoute>} />
              <Route path="/kanban" element={<ProtectedRoute allowedRoles={['admin', 'sales', 'inventory']}><KanbanBoard /></ProtectedRoute>} />
              <Route path="/audit" element={<ProtectedRoute allowedRoles={['admin']}><AuditLogs /></ProtectedRoute>} />
              <Route path="/data-center" element={<ProtectedRoute allowedRoles={['admin']}><DataCenter /></ProtectedRoute>} />
              <Route path="/roles-permissions" element={<ProtectedRoute allowedRoles={['admin']}><RolesPermissions /></ProtectedRoute>} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </Router>
    </AppContextProvider>
  );
}

export default App;
