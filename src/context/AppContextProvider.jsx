import React from 'react';
import { AuthProvider } from './AuthContext';
import { AuditProvider } from './AuditContext';
import { LanguageProvider } from './LanguageContext';
import { ThemeProvider } from './ThemeContext';
import { NotificationProvider } from './NotificationContext';
import { HRProvider } from './HRContext';
import { InventoryProvider } from './InventoryContext';
import { SuppliersProvider } from './SuppliersContext';
import { CustomersProvider } from './CustomersContext';
import { InvoicesProvider } from './InvoicesContext';
import { DeliveryProvider } from './DeliveryContext';
import { FinanceProvider } from './FinanceContext';
import { SettingsProvider } from './SettingsContext';
import { PurchaseOrdersProvider } from './PurchaseOrdersContext';
import { AccountingProvider } from './AccountingContext';

// Combine all context providers to clean up App.jsx
export function AppContextProvider({ children }) {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <AuditProvider>
            <NotificationProvider>
              <HRProvider>
                <InventoryProvider>
                  <PurchaseOrdersProvider>
                    <SuppliersProvider>
                      <CustomersProvider>
                        <InvoicesProvider>
                          <DeliveryProvider>
                            <FinanceProvider>
                              <AccountingProvider>
                                <SettingsProvider>
                                  {children}
                                </SettingsProvider>
                              </AccountingProvider>
                            </FinanceProvider>
                          </DeliveryProvider>
                        </InvoicesProvider>
                      </CustomersProvider>
                    </SuppliersProvider>
                  </PurchaseOrdersProvider>
                </InventoryProvider>
              </HRProvider>
            </NotificationProvider>
          </AuditProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
