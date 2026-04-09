import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import GlobalSearch from '../components/GlobalSearch';
import Breadcrumbs from '../components/Breadcrumbs';
import { PageSkeleton } from '../components/Skeletons';
import { useLanguage } from '../context/LanguageContext';
import AIChatbot from '../components/ai/AIChatbot';

export default function DashboardLayout() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false); // Mobile
  const [isCollapsed, setIsCollapsed] = useState(false); // Desktop
  const { isRTL } = useLanguage();
  const [isLoading, setIsLoading] = useState(false);

  // Fake loading effect on route change
  React.useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 600); // 600ms skeleton display
    return () => clearTimeout(timer);
  }, [location.pathname]);

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden relative">
      {/* Global Search Command Palette */}
      <GlobalSearch />
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden animate-fade"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <div className={`
        fixed inset-y-0 z-50 md:hidden
        transform transition-transform duration-300 ease-out
        ${isRTL ? 'right-0' : 'left-0'}
        ${sidebarOpen 
          ? 'translate-x-0' 
          : isRTL ? 'translate-x-full' : '-translate-x-full'
        }
      `}>
        <Sidebar onNavigate={() => setSidebarOpen(false)} />
      </div>

      {/* Desktop Sidebar */}
      <div className={`hidden md:flex flex-none transition-all duration-300 ease-in-out ${isCollapsed ? 'w-[80px]' : 'w-[260px]'}`}>
        <Sidebar 
           isCollapsed={isCollapsed} 
           onToggleCollapse={() => setIsCollapsed(!isCollapsed)} 
        />
      </div>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden w-full">
        <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        
        {/* Main scrollable view */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-background">
          <div className="mx-auto max-w-7xl">
            <Breadcrumbs />
            {isLoading ? <PageSkeleton /> : <Outlet />}
          </div>
        </main>
      </div>
      <AIChatbot />
    </div>
  );
}
