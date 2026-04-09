import React, { useState } from 'react';
import { Shield, Clock, User, FileText, Search, Download } from 'lucide-react';
import { useAudit } from '../context/AuditContext';
import { useLanguage } from '../context/LanguageContext';

export default function AuditLogs() {
  const { logs } = useAudit();
  const [searchTerm, setSearchTerm] = useState('');
  const { t } = useLanguage();

  const filteredLogs = logs.filter(log => 
    log.action.toLowerCase().includes(searchTerm.toLowerCase()) || 
    log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.details.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const exportToCSV = () => {
    const headers = 'ID,Date,User,Role,Action,Details\n';
    const csvData = filteredLogs.map(l => `${l.id},${new Date(l.date).toLocaleString()},${l.user},${l.role},${l.action},"${l.details}"`).join('\n');
    const blob = new Blob([headers + csvData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-logs-${new Date().toLocaleDateString()}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-page-enter">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Shield className="h-8 w-8 text-primary" />
            {t('audit.title')}
          </h1>
          <p className="text-muted-foreground mt-1 text-base">{t('audit.subtitle')}</p>
        </div>
        
        <div className="flex gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <input type="text" placeholder={t('audit.searchPlaceholder')} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-input bg-card text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all shadow-sm" />
          </div>
          <button onClick={exportToCSV}
            className="flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground hover:bg-muted font-medium text-sm rounded-lg border border-border transition-colors shadow-sm">
            <Download className="h-4 w-4" /> {t('audit.exportCSV')}
          </button>
        </div>
      </div>

      <div className="bg-card border border-border shadow-sm rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/50 text-muted-foreground border-b border-border text-xs uppercase font-semibold">
              <tr>
                <th className="px-6 py-4">{t('audit.action')}</th>
                <th className="px-6 py-4">{t('audit.user')}</th>
                <th className="px-6 py-4">{t('audit.dateTime')}</th>
                <th className="px-6 py-4">{t('audit.details')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredLogs.map(log => (
                <tr key={log.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2 font-medium text-foreground">
                      <FileText className="h-4 w-4 text-muted-foreground" /> {log.action}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-primary border border-primary/20"><User className="h-3 w-3" /></div>
                      <div className="flex flex-col">
                        <span className="font-medium text-foreground">{log.user}</span>
                        <span className="text-[10px] text-muted-foreground uppercase tracking-wider">{log.role}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" /> {new Date(log.date).toLocaleString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">{log.details}</td>
                </tr>
              ))}
              {filteredLogs.length === 0 && (
                <tr><td colSpan="4" className="px-6 py-12 text-center text-muted-foreground">{t('audit.noLogs')}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
