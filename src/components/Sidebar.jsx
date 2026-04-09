import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Users, 
  Wallet,
  Settings,
  LogOut,
  Shield,
  ChevronRight,
  ChevronLeft,
  Truck,
  ArrowLeftRight,
  UserCheck,
  FileText,
  BarChart3,
  MapPin,
  Clock,
  Database,
  Key,
  Menu,
  PanelLeftClose,
  PanelRightClose,
  Trello,
  PackageOpen,
  BookOpen,
  CreditCard,
  Brain
} from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import { clsx } from 'clsx';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useSettings } from '../context/SettingsContext';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const navGroups = [
  {
    labelKey: 'nav.overview',
    items: [
      { nameKey: 'nav.dashboard', href: '/', icon: LayoutDashboard, roles: ['admin', 'sales', 'inventory'] },
    ]
  },
  {
    labelKey: 'nav.inventory',
    module: 'inventory',
    items: [
      { nameKey: 'nav.products', href: '/inventory', icon: Package, roles: ['admin', 'inventory'] },
      { nameKey: 'nav.purchaseOrders', href: '/purchase-orders', icon: PackageOpen, roles: ['admin', 'inventory'] },
      { nameKey: 'nav.suppliers', href: '/suppliers', icon: Truck, roles: ['admin', 'inventory'] },
      { nameKey: 'nav.stockMovement', href: '/stock-movement', icon: ArrowLeftRight, roles: ['admin', 'inventory'] },
    ]
  },
  {
    labelKey: 'nav.salesCrm',
    module: 'sales',
    items: [
      { nameKey: 'nav.pos', href: '/sales', icon: ShoppingCart, roles: ['admin', 'sales'] },
      { nameKey: 'nav.customers', href: '/customers', icon: UserCheck, roles: ['admin', 'sales'] },
      { nameKey: 'nav.invoices', href: '/invoices', icon: FileText, roles: ['admin', 'sales'] },
      { nameKey: 'nav.delivery', href: '/delivery', icon: MapPin, roles: ['admin', 'sales'] },
    ]
  },
  {
    labelKey: 'nav.management',
    items: [
      { nameKey: 'nav.kanban', href: '/kanban', icon: Trello, roles: ['admin', 'sales', 'inventory'] },
      { nameKey: 'nav.hr', href: '/hr', icon: Users, roles: ['admin'], module: 'hr' },
      { nameKey: 'nav.finance', href: '/finance', icon: BookOpen, roles: ['admin'], module: 'accounting' },
      { nameKey: 'nav.aiAdvisor', href: '/ai-advisor', icon: Brain, roles: ['admin'], module: 'ai' },
      { nameKey: 'nav.reports', href: '/reports', icon: BarChart3, roles: ['admin', 'sales'], module: 'reports' },
      { nameKey: 'nav.automation', href: '/automation-settings', icon: Clock, roles: ['admin'], module: 'automation' },
      { nameKey: 'nav.dataCenter', href: '/data-center', icon: Database, roles: ['admin'] },
      { nameKey: 'nav.roles', href: '/roles-permissions', icon: Key, roles: ['admin'] },
      { nameKey: 'nav.audit', href: '/audit', icon: Shield, roles: ['admin'] },
    ]
  }
];

export default function Sidebar({ onNavigate, isCollapsed, onToggleCollapse }) {
  const { hasRole, logout, user } = useAuth();
  const { t, isRTL } = useLanguage();
  const { settings, isModuleActive } = useSettings();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const Chevron = isRTL ? ChevronLeft : ChevronRight;
  const ToggleIcon = isRTL ? (isCollapsed ? PanelLeftClose : PanelRightClose) : (isCollapsed ? PanelRightClose : PanelLeftClose);

  return (
    <div className="flex h-full w-full flex-col transition-all duration-300" style={{ background: 'var(--sidebar-bg)' }}>
      {/* Logo Area */}
      <div className="flex h-16 items-center justify-between px-4 border-b relative" style={{ borderColor: 'var(--sidebar-border)' }}>
        <div className={cn("flex items-center gap-3 transition-opacity duration-300", isCollapsed ? "opacity-0 w-0 overflow-hidden" : "opacity-100")}>
          <div className="bg-primary text-primary-foreground p-2 rounded-xl shadow-glow flex items-center justify-center shrink-0 w-10 h-10 overflow-hidden">
            {settings?.logoUrl ? <img src={settings.logoUrl} className="w-full h-full object-contain" alt="Logo" /> : <LayoutDashboard size={22} />}
          </div>
          <div className="flex items-baseline truncate">
            <span className="font-heading text-lg font-bold text-white tracking-tight truncate">{settings?.storeName || 'ERP System'}</span>
          </div>
        </div>

        {/* Toggle Button for Desktop */}
        <button 
          onClick={onToggleCollapse} 
          className="hidden md:flex p-1.5 rounded-lg text-muted-foreground hover:bg-white/10 hover:text-white transition-colors absolute right-3 rtl:right-auto rtl:left-3 z-10"
          title={isCollapsed ? "توسيع" : "طي القائمة"}
        >
          {isCollapsed ? <Menu size={22} /> : <ToggleIcon size={20} />}
        </button>
      </div>

      {/* User Card */}
      <div className={cn("mt-4 mb-2 mx-3 transition-all duration-300", isCollapsed ? "px-0" : "p-3 rounded-xl bg-white/5 border border-white/5")}>
        <div className={cn("flex items-center gap-3", isCollapsed && "justify-center")}>
          <div className="w-10 h-10 rounded-full bg-primary/20 flex-shrink-0 flex items-center justify-center text-primary font-bold border border-primary/30 overflow-hidden shadow-sm">
            {user?.avatar ? (
              <img src={user.avatar} alt="User" className="w-full h-full object-cover" />
            ) : (
              user?.name?.charAt(0) || 'U'
            )}
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.name || 'User'}</p>
              <p className="text-[11px] capitalize text-muted-foreground truncate font-medium">{user?.role || 'Guest'}</p>
            </div>
          )}
        </div>
      </div>

      {/* Grouped Nav */}
      <nav className="flex-1 px-3 py-2 overflow-y-auto no-scrollbar space-y-4 mt-2">
        {navGroups.map((group) => {
          // If the entire group is tied to a module, check if that module is active
          if (group.module && !isModuleActive(group.module)) return null;
          
          const visibleItems = group.items.filter(item => {
            if (!hasRole(item.roles)) return false;
            // If item has a module requirement, check it
            if (item.module && !isModuleActive(item.module)) return false;
            return true;
          });
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.labelKey}>
              {!isCollapsed ? (
                <p className="sidebar-group-label text-[10px] text-muted-foreground uppercase tracking-widest font-semibold px-2 mb-2">
                  {t(group.labelKey)}
                </p>
              ) : (
                <div className="h-px w-8 mx-auto bg-white/10 mb-2 mt-4" />
              )}
              
              <div className="space-y-1">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.nameKey}
                      to={item.href}
                      onClick={onNavigate}
                      className={({ isActive }) =>
                        cn(
                          'group relative flex items-center text-[13px] font-medium rounded-xl transition-all duration-300 overflow-visible',
                          isCollapsed ? "justify-center p-3" : "px-3 py-2.5",
                          isActive
                            ? 'active text-primary-foreground shadow-sm bg-primary/20 backdrop-blur-md'
                            : 'text-muted-foreground hover:bg-white/5 hover:text-white'
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {/* Active Indicator Line */}
                          {isActive && !isCollapsed && (
                            <div className="absolute left-0 rtl:right-0 rtl:left-auto top-1/2 -translate-y-1/2 w-1 h-6 bg-primary rounded-r-md rtl:rounded-l-md rtl:rounded-r-none shadow-glow"></div>
                          )}
                          
                          <Icon className={cn("transition-transform duration-300 flex-shrink-0", isCollapsed ? "h-5 w-5" : "me-3 h-[18px] w-[18px]", isActive && "scale-110 text-primary")} />
                          
                          {!isCollapsed && (
                            <>
                              <span className="flex-1 truncate">{t(item.nameKey)}</span>
                              <Chevron className="h-3.5 w-3.5 opacity-0 rtl:-translate-x-2 ltr:translate-x-2 group-hover:opacity-60 rtl:translate-x-0 ltr:-translate-x-0 transition-all duration-300" />
                            </>
                          )}

                          {/* Tooltip for collapsed mode */}
                          {isCollapsed && (
                            <div className={cn(
                              "absolute pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity bg-popover text-popover-foreground text-xs font-semibold px-2.5 py-1.5 rounded-md shadow-lg border border-border z-50 whitespace-nowrap",
                              isRTL ? "right-full mr-3 border-r-transparent" : "left-full ml-3 border-l-transparent"
                            )}>
                              {t(item.nameKey)}
                            </div>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="p-3 space-y-1 border-t relative" style={{ borderColor: 'var(--sidebar-border)' }}>
        <NavLink 
          to="/subscription" 
          onClick={onNavigate} 
          className={({ isActive }) =>
            cn(
              "group relative flex items-center text-[13px] font-medium rounded-xl transition-all duration-300",
              isCollapsed ? "justify-center p-3" : "px-3 py-2.5 hover:translate-x-1 rtl:hover:-translate-x-1",
              isActive ? 'bg-violet-500/20 text-violet-300 shadow-sm' : 'text-muted-foreground hover:bg-white/5 hover:text-white'
            )
          }
        >
          <CreditCard className={cn("flex-shrink-0 transition-transform duration-300", isCollapsed ? "h-5 w-5" : "me-3 h-[18px] w-[18px]")} />
          {!isCollapsed && <span className="truncate">{t('nav.subscription') || 'Subscription'}</span>}
          {isCollapsed && (
            <div className={cn("absolute pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity bg-popover text-popover-foreground text-xs font-semibold px-2.5 py-1.5 rounded-md shadow-lg border border-border z-50 whitespace-nowrap", isRTL ? "right-full mr-3" : "left-full ml-3")}>
               {t('nav.subscription') || 'Subscription'}
            </div>
          )}
        </NavLink>
        <NavLink 
          to="/settings" 
          onClick={onNavigate} 
          className={({ isActive }) =>
            cn(
              "group relative flex items-center text-[13px] font-medium rounded-xl transition-all duration-300",
              isCollapsed ? "justify-center p-3" : "px-3 py-2.5 hover:translate-x-1 rtl:hover:-translate-x-1",
              isActive ? 'bg-primary/20 text-primary-foreground shadow-sm' : 'text-muted-foreground hover:bg-white/5 hover:text-white'
            )
          }
        >
          <Settings className={cn("flex-shrink-0 transition-transform duration-500 group-hover:rotate-90", isCollapsed ? "h-5 w-5" : "me-3 h-[18px] w-[18px]")} />
          {!isCollapsed && <span className="truncate">{t('nav.settings')}</span>}
          {isCollapsed && (
            <div className={cn("absolute pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity bg-popover text-popover-foreground text-xs font-semibold px-2.5 py-1.5 rounded-md shadow-lg border border-border z-50 whitespace-nowrap", isRTL ? "right-full mr-3" : "left-full ml-3")}>
               {t('nav.settings')}
            </div>
          )}
        </NavLink>
        
        <button 
          onClick={handleLogout}
          className={cn(
             "group relative flex items-center w-full text-[13px] font-medium rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all duration-300",
             isCollapsed ? "justify-center p-3" : "px-3 py-2.5 hover:translate-x-1 rtl:hover:-translate-x-1"
          )}
        >
          <LogOut className={cn("flex-shrink-0 transition-transform duration-300 group-hover:-translate-x-1 rtl:group-hover:translate-x-1", isCollapsed ? "h-5 w-5" : "me-3 h-[18px] w-[18px]")} />
          {!isCollapsed && <span className="truncate">{t('nav.signOut')}</span>}
          {isCollapsed && (
            <div className={cn("absolute pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity bg-red-950 text-red-200 text-xs font-semibold px-2.5 py-1.5 rounded-md shadow-lg border border-red-900 z-50 whitespace-nowrap", isRTL ? "right-full mr-3" : "left-full ml-3")}>
               {t('nav.signOut')}
            </div>
          )}
        </button>
      </div>
    </div>
  );
}
