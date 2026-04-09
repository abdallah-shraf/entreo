import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, ChevronLeft, Home } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const nameKeyMap = {
  '': 'nav.dashboard',
  'inventory': 'nav.products',
  'suppliers': 'nav.suppliers',
  'stock-movement': 'nav.stockMovement',
  'sales': 'nav.pos',
  'customers': 'nav.customers',
  'invoices': 'nav.invoices',
  'delivery': 'nav.delivery',
  'hr': 'nav.hr',
  'finance': 'nav.finance',
  'reports': 'nav.reports',
  'automation-settings': 'nav.automation',
  'data-center': 'nav.dataCenter',
  'roles-permissions': 'nav.roles',
  'audit': 'nav.audit',
  'settings': 'nav.settings',
};

export default function Breadcrumbs() {
  const location = useLocation();
  const { isRTL, t } = useLanguage();
  
  const segments = location.pathname.split('/').filter(Boolean);
  const Separator = isRTL ? ChevronLeft : ChevronRight;

  // Don't show breadcrumbs on dashboard (home)
  if (segments.length === 0) return null;

  return (
    <nav className="flex items-center gap-1.5 text-xs mb-4 animate-fade">
      <Link
        to="/"
        className="flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors font-medium"
      >
        <Home className="h-3.5 w-3.5" />
        <span>{t('breadcrumb.home')}</span>
      </Link>
      {segments.map((segment, idx) => {
        const path = '/' + segments.slice(0, idx + 1).join('/');
        const isLast = idx === segments.length - 1;
        const name = nameKeyMap[segment] ? t(nameKeyMap[segment]) : segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ');
        return (
          <React.Fragment key={path}>
            <Separator className="h-3 w-3 text-muted-foreground/40 shrink-0" />
            {isLast ? (
              <span className="font-semibold text-foreground">{name}</span>
            ) : (
              <Link to={path} className="text-muted-foreground hover:text-primary transition-colors font-medium">
                {name}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
