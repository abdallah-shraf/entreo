import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Search, Menu, User, Globe, Sun, Moon, Check, CheckCheck, Trash2, AlertTriangle, TrendingUp, Info, Settings, LogOut, ChevronDown, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useNotifications } from '../context/NotificationContext';

export default function Header({ onMenuClick }) {
  const { user, logout } = useAuth();
  const { language, toggleLanguage, t, isRTL } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { notifications, unreadCount, markAsRead, markAllRead, clearAll } = useNotifications();
  const [showNotif, setShowNotif] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showBranchSelector, setShowBranchSelector] = useState(false);
  
  const branches = ['Main Location - HQ', 'Branch A - Retail', 'Warehouse B - Distribution'];
  const [currentBranch, setCurrentBranch] = useState(branches[0]);

  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const navigate = useNavigate();

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotif(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false);
      if (!e.target.closest('.branch-selector')) setShowBranchSelector(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    setShowProfile(false);
    logout();
    navigate('/login');
  };

  const typeIcon = (type) => {
    if (type === 'warning') return <AlertTriangle className="h-4 w-4 text-amber-500" />;
    if (type === 'success') return <TrendingUp className="h-4 w-4 text-emerald-500" />;
    return <Info className="h-4 w-4 text-blue-500" />;
  };

  const typeBg = (type) => {
    if (type === 'warning') return 'bg-amber-500/10';
    if (type === 'success') return 'bg-emerald-500/10';
    return 'bg-blue-500/10';
  };

  return (
    <header className="flex h-14 w-full items-center justify-between border-b border-border bg-card/60 backdrop-blur-xl px-4 sm:px-6 animate-fade relative z-30">
      {/* Mobile */}
      <button onClick={onMenuClick} className="md:hidden p-2 text-muted-foreground hover:bg-secondary rounded-lg transition-colors">
        <Menu className="h-5 w-5" />
      </button>

      {/* Search - triggers GlobalSearch */}
      <div className="flex flex-1 items-center max-w-md px-2">
        <button
          onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }))}
          className="w-full flex items-center gap-2 rounded-xl border border-border bg-background/80 py-2 ps-3 pe-3 text-sm text-muted-foreground hover:border-primary/40 hover:bg-background transition-all cursor-pointer group"
        >
          <Search className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
          <span className="flex-1 text-start">{t('header.search')}</span>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 text-[10px] font-mono text-muted-foreground bg-secondary border border-border rounded px-1.5 py-0.5">
            Ctrl K
          </kbd>
        </button>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-1">
        {/* Branch Selector */}
        <div className="relative branch-selector mr-2 hidden sm:block">
          <button 
            onClick={() => setShowBranchSelector(!showBranchSelector)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-border bg-card hover:bg-muted transition-colors text-sm font-medium"
          >
            <MapPin className="h-4 w-4 text-primary" />
            <span className="truncate max-w-[120px]">{currentBranch}</span>
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
          
          {showBranchSelector && (
            <div className="absolute top-10 right-0 w-56 bg-card border border-border rounded-xl shadow-lg z-50 overflow-hidden animate-in fade-in zoom-in-95">
              <div className="px-3 py-2 border-b border-border bg-muted/30">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Select Location</p>
              </div>
              <div className="p-1">
                {branches.map(b => (
                  <button 
                    key={b} 
                    onClick={() => { setCurrentBranch(b); setShowBranchSelector(false); }}
                    className={`w-full text-left px-3 py-2 text-sm rounded-lg flex items-center justify-between ${currentBranch === b ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-muted text-foreground transition-colors'}`}
                  >
                    {b}
                    {currentBranch === b && <Check className="h-4 w-4" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Theme */}
        <button onClick={toggleTheme} className="p-2 text-muted-foreground hover:text-foreground hover:bg-secondary rounded-lg transition-all press" title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}>
          {theme === 'dark' ? <Sun className="h-[18px] w-[18px] text-amber-400" /> : <Moon className="h-[18px] w-[18px]" />}
        </button>

        {/* Language */}
        <button onClick={toggleLanguage} className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-secondary rounded-lg transition-all press">
          <Globe className="h-4 w-4" />
          <span className="uppercase">{language}</span>
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button 
            onClick={() => setShowNotif(!showNotif)}
            className="relative p-2 text-muted-foreground hover:text-foreground hover:bg-secondary rounded-lg transition-all press"
          >
            <Bell className="h-[18px] w-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute -top-0 -right-0 min-w-[18px] h-[18px] flex items-center justify-center px-1 rounded-full bg-emerald-500 text-[10px] font-bold text-white ring-2 ring-card animate-scale">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notification Dropdown */}
          {showNotif && (
            <div className={`absolute ${isRTL ? 'left-0' : 'right-0'} top-12 w-80 sm:w-96 bg-card border border-border rounded-2xl shadow-2xl shadow-black/10 z-[100] overflow-hidden animate-scale`} style={{ transformOrigin: isRTL ? 'top left' : 'top right' }}>
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <div>
                  <h3 className="text-sm font-bold text-foreground">{t('header.notifications')}</h3>
                  <p className="text-[10px] text-muted-foreground">{t('header.unread', { count: unreadCount })}</p>
                </div>
                <div className="flex gap-1">
                  <button onClick={markAllRead} className="p-1.5 text-xs text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-colors" title={t('header.markAllRead')}>
                    <CheckCheck className="h-4 w-4" />
                  </button>
                  <button onClick={() => { clearAll(); setShowNotif(false); }} className="p-1.5 text-xs text-muted-foreground hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors" title={t('header.clearAll')}>
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* List */}
              <div className="max-h-80 overflow-y-auto no-scrollbar">
                {notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
                    <Bell className="h-8 w-8 mb-2 opacity-30" />
                    <p className="text-sm">{t('header.noNotifications')}</p>
                  </div>
                ) : (
                  notifications.map(n => (
                    <button
                      key={n.id}
                      onClick={() => markAsRead(n.id)}
                      className={`w-full flex items-start gap-3 px-4 py-3 text-start hover:bg-muted/50 transition-colors border-b border-border/40 last:border-0 ${!n.read ? 'bg-primary/[0.03]' : ''}`}
                    >
                      <div className={`mt-0.5 p-1.5 rounded-lg shrink-0 ${typeBg(n.type)}`}>
                        {typeIcon(n.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className={`text-xs font-semibold truncate ${!n.read ? 'text-foreground' : 'text-muted-foreground'}`}>{n.title}</p>
                          {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>}
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">{n.message}</p>
                        <p className="text-[10px] text-muted-foreground/60 mt-1">{n.time}</p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="h-6 w-px bg-border mx-1"></div>

        {/* User Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setShowProfile(!showProfile)}
            className="flex items-center gap-2.5 hover:opacity-80 transition-opacity px-1 group"
          >
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-sm font-semibold text-foreground leading-tight">{user?.name || 'Guest'}</span>
              <span className="text-[10px] text-muted-foreground capitalize leading-tight">{user?.role || 'User'}</span>
            </div>
            <div className="h-8 w-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center overflow-hidden">
              {user?.avatar ? (
                <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <User className="h-4 w-4 text-emerald-600" />
              )}
            </div>
            <ChevronDown className={`h-3.5 w-3.5 text-muted-foreground transition-transform duration-200 ${showProfile ? 'rotate-180' : ''}`} />
          </button>

          {/* Profile Dropdown */}
          {showProfile && (
            <div className={`absolute ${isRTL ? 'left-0' : 'right-0'} top-12 w-64 bg-card border border-border rounded-2xl shadow-2xl shadow-black/10 z-[100] overflow-hidden animate-scale`} style={{ transformOrigin: isRTL ? 'top left' : 'top right' }}>
              {/* User Info */}
              <div className="px-4 py-4 border-b border-border bg-primary/[0.03]">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center overflow-hidden">
                    {user?.avatar ? (
                      <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <User className="h-5 w-5 text-emerald-600" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-foreground truncate">{user?.name || 'Guest'}</p>
                    <p className="text-[11px] text-muted-foreground truncate">{user?.email || 'user@erp.com'}</p>
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{t('profile.role')}:</span>
                  <span className="text-[10px] font-bold text-emerald-600 capitalize bg-emerald-500/10 px-2 py-0.5 rounded-full">{user?.role || 'User'}</span>
                </div>
              </div>

              {/* Menu Items */}
              <div className="p-2">
                <button
                  onClick={() => { setShowProfile(false); navigate('/settings'); }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-foreground hover:bg-secondary rounded-lg transition-colors group"
                >
                  <Settings className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:rotate-90 transition-all duration-300" />
                  {t('profile.settings')}
                </button>
                <div className="my-1 h-px bg-border/50" />
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-red-500 hover:bg-red-500/10 rounded-lg transition-colors group"
                >
                  <LogOut className="h-4 w-4 group-hover:-translate-x-1 transition-transform duration-300" />
                  {t('profile.signOut')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
