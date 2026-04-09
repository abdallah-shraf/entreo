import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';

// ============================================================
// CHART OF ACCOUNTS — Standard Double-Entry Accounting Structure
// Type: Asset/Liability/Equity/Revenue/Expense
// Normal Balance: 'debit' or 'credit'
// ============================================================
const defaultAccounts = [
  // Assets (1xxx) — Normal Debit
  { code: '1000', name: 'Cash on Hand',        nameAr: 'النقدية في الصندوق',      type: 'Asset',     normalBalance: 'debit', parent: null },
  { code: '1010', name: 'Bank Account',         nameAr: 'الحساب البنكي',           type: 'Asset',     normalBalance: 'debit', parent: null },
  { code: '1100', name: 'Accounts Receivable',  nameAr: 'العملاء (مدينون)',         type: 'Asset',     normalBalance: 'debit', parent: null },
  { code: '1200', name: 'Inventory',            nameAr: 'المخزون',                 type: 'Asset',     normalBalance: 'debit', parent: null },
  { code: '1300', name: 'Prepaid Expenses',     nameAr: 'مصروفات مقدمة',           type: 'Asset',     normalBalance: 'debit', parent: null },
  { code: '1500', name: 'Fixed Assets',         nameAr: 'أصول ثابتة',              type: 'Asset',     normalBalance: 'debit', parent: null },

  // Liabilities (2xxx) — Normal Credit
  { code: '2000', name: 'Accounts Payable',     nameAr: 'الموردين (دائنون)',        type: 'Liability', normalBalance: 'credit', parent: null },
  { code: '2100', name: 'Salaries Payable',     nameAr: 'رواتب مستحقة',            type: 'Liability', normalBalance: 'credit', parent: null },
  { code: '2200', name: 'Tax Payable',          nameAr: 'ضرائب مستحقة',            type: 'Liability', normalBalance: 'credit', parent: null },
  { code: '2300', name: 'Accrued Expenses',     nameAr: 'مصروفات مستحقة',          type: 'Liability', normalBalance: 'credit', parent: null },

  // Equity (3xxx) — Normal Credit
  { code: '3000', name: 'Owner\'s Equity',      nameAr: 'رأس المال',               type: 'Equity',    normalBalance: 'credit', parent: null },
  { code: '3100', name: 'Retained Earnings',    nameAr: 'أرباح محتجزة',            type: 'Equity',    normalBalance: 'credit', parent: null },

  // Revenue (4xxx) — Normal Credit
  { code: '4000', name: 'Sales Revenue',        nameAr: 'إيرادات المبيعات',         type: 'Revenue',   normalBalance: 'credit', parent: null },
  { code: '4100', name: 'Service Revenue',      nameAr: 'إيرادات الخدمات',          type: 'Revenue',   normalBalance: 'credit', parent: null },
  { code: '4200', name: 'Other Income',         nameAr: 'إيرادات أخرى',            type: 'Revenue',   normalBalance: 'credit', parent: null },

  // Expenses (5xxx) — Normal Debit
  { code: '5000', name: 'Cost of Goods Sold',   nameAr: 'تكلفة البضاعة المباعة',    type: 'Expense',   normalBalance: 'debit', parent: null },
  { code: '5100', name: 'Salaries Expense',     nameAr: 'مصروف الرواتب',           type: 'Expense',   normalBalance: 'debit', parent: null },
  { code: '5200', name: 'Rent Expense',         nameAr: 'مصروف الإيجار',           type: 'Expense',   normalBalance: 'debit', parent: null },
  { code: '5300', name: 'Marketing Expense',    nameAr: 'مصروف التسويق',           type: 'Expense',   normalBalance: 'debit', parent: null },
  { code: '5400', name: 'Utilities Expense',    nameAr: 'مصروف المرافق',           type: 'Expense',   normalBalance: 'debit', parent: null },
  { code: '5500', name: 'Office Supplies',      nameAr: 'مستلزمات مكتبية',          type: 'Expense',   normalBalance: 'debit', parent: null },
  { code: '5600', name: 'Depreciation Expense', nameAr: 'مصروف الإهلاك',           type: 'Expense',   normalBalance: 'debit', parent: null },
  { code: '5900', name: 'Other Expenses',       nameAr: 'مصروفات أخرى',            type: 'Expense',   normalBalance: 'debit', parent: null },
];

// ============================================================
// SEED JOURNAL ENTRIES — Demonstrates the system with real data
// Each entry MUST balance: total debits === total credits
// ============================================================
const seedJournalEntries = [
  {
    id: 'JE-001',
    date: '2026-03-01',
    description: 'Owner capital investment',
    descriptionAr: 'استثمار رأس المال من المالك',
    source: 'manual',
    lines: [
      { accountCode: '1010', type: 'debit',  amount: 100000 },
      { accountCode: '3000', type: 'credit', amount: 100000 },
    ]
  },
  {
    id: 'JE-002',
    date: '2026-03-05',
    description: 'Purchased initial inventory',
    descriptionAr: 'شراء مخزون أولي',
    source: 'auto:purchase',
    lines: [
      { accountCode: '1200', type: 'debit',  amount: 25000 },
      { accountCode: '1010', type: 'credit', amount: 25000 },
    ]
  },
  {
    id: 'JE-003',
    date: '2026-03-10',
    description: 'Cash sale — Invoice INV-2026-001',
    descriptionAr: 'بيع نقدي — فاتورة INV-2026-001',
    source: 'auto:sale',
    lines: [
      { accountCode: '1000', type: 'debit',  amount: 1647.40 },
      { accountCode: '4000', type: 'credit', amount: 1647.40 },
    ]
  },
  {
    id: 'JE-004',
    date: '2026-03-12',
    description: 'Cash sale — Invoice INV-2026-005',
    descriptionAr: 'بيع نقدي — فاتورة INV-2026-005',
    source: 'auto:sale',
    lines: [
      { accountCode: '1000', type: 'debit',  amount: 2194.85 },
      { accountCode: '4000', type: 'credit', amount: 2194.85 },
    ]
  },
  {
    id: 'JE-005',
    date: '2026-03-15',
    description: 'Paid office rent — March',
    descriptionAr: 'دفع إيجار المكتب — مارس',
    source: 'auto:expense',
    lines: [
      { accountCode: '5200', type: 'debit',  amount: 8500 },
      { accountCode: '1010', type: 'credit', amount: 8500 },
    ]
  },
  {
    id: 'JE-006',
    date: '2026-03-17',
    description: 'Google Ads marketing campaign',
    descriptionAr: 'حملة جوجل إعلانية',
    source: 'auto:expense',
    lines: [
      { accountCode: '5300', type: 'debit',  amount: 3200 },
      { accountCode: '1010', type: 'credit', amount: 3200 },
    ]
  },
  {
    id: 'JE-007',
    date: '2026-03-19',
    description: 'Paid software subscriptions',
    descriptionAr: 'دفع اشتراكات البرامج',
    source: 'auto:expense',
    lines: [
      { accountCode: '5400', type: 'debit',  amount: 1850 },
      { accountCode: '1010', type: 'credit', amount: 1850 },
    ]
  },
  {
    id: 'JE-008',
    date: '2026-03-20',
    description: 'Client consulting revenue',
    descriptionAr: 'إيرادات استشارات عميل',
    source: 'auto:income',
    lines: [
      { accountCode: '1010', type: 'debit',  amount: 5000 },
      { accountCode: '4100', type: 'credit', amount: 5000 },
    ]
  },
  {
    id: 'JE-009',
    date: '2026-03-21',
    description: 'Paid office supplies',
    descriptionAr: 'شراء مستلزمات مكتبية',
    source: 'auto:expense',
    lines: [
      { accountCode: '5500', type: 'debit',  amount: 2100 },
      { accountCode: '1010', type: 'credit', amount: 2100 },
    ]
  },
  {
    id: 'JE-010',
    date: '2026-03-25',
    description: 'Paid electricity & water bills',
    descriptionAr: 'دفع فواتير الكهرباء والمياه',
    source: 'auto:expense',
    lines: [
      { accountCode: '5400', type: 'debit',  amount: 1350 },
      { accountCode: '1010', type: 'credit', amount: 1350 },
    ]
  },
  {
    id: 'JE-011',
    date: '2026-03-28',
    description: 'March payroll — all employees',
    descriptionAr: 'كشف رواتب مارس — جميع الموظفين',
    source: 'auto:payroll',
    lines: [
      { accountCode: '5100', type: 'debit',  amount: 85500 },
      { accountCode: '2100', type: 'credit', amount: 85500 },
    ]
  },
];

const AccountingContext = createContext(null);

export const AccountingProvider = ({ children }) => {
  const [accounts, setAccounts] = useState(defaultAccounts);
  const [journalEntries, setJournalEntries] = useState(seedJournalEntries);

  // ------ ADD A NEW ACCOUNT ------
  const addAccount = useCallback((account) => {
    setAccounts(prev => [...prev, account]);
  }, []);

  // ------ ADD A JOURNAL ENTRY (with balance validation) ------
  const addJournalEntry = useCallback((entry) => {
    const totalDebit  = entry.lines.filter(l => l.type === 'debit').reduce((s, l) => s + l.amount, 0);
    const totalCredit = entry.lines.filter(l => l.type === 'credit').reduce((s, l) => s + l.amount, 0);
    
    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      console.error('Journal entry does not balance!', { totalDebit, totalCredit, entry });
      return false;
    }

    const newEntry = {
      ...entry,
      id: entry.id || `JE-${Date.now()}`,
      date: entry.date || new Date().toISOString().split('T')[0],
    };
    setJournalEntries(prev => [...prev, newEntry]);
    return true;
  }, []);

  // ------ COMPUTE GENERAL LEDGER (per-account transaction history) ------
  const generalLedger = useMemo(() => {
    const ledger = {};
    accounts.forEach(acc => {
      ledger[acc.code] = { account: acc, entries: [], balance: 0 };
    });

    // Process all journal lines chronologically
    const sortedEntries = [...journalEntries].sort((a, b) => a.date.localeCompare(b.date));
    
    sortedEntries.forEach(je => {
      je.lines.forEach(line => {
        if (!ledger[line.accountCode]) return;
        const acc = ledger[line.accountCode].account;
        
        let balanceChange;
        if (acc.normalBalance === 'debit') {
          balanceChange = line.type === 'debit' ? line.amount : -line.amount;
        } else {
          balanceChange = line.type === 'credit' ? line.amount : -line.amount;
        }

        ledger[line.accountCode].balance += balanceChange;
        ledger[line.accountCode].entries.push({
          ...line,
          journalId: je.id,
          date: je.date,
          description: je.description,
          descriptionAr: je.descriptionAr,
          runningBalance: ledger[line.accountCode].balance,
        });
      });
    });

    return ledger;
  }, [accounts, journalEntries]);

  // ------ TRIAL BALANCE ------
  const trialBalance = useMemo(() => {
    let totalDebits = 0;
    let totalCredits = 0;
    const rows = [];

    accounts.forEach(acc => {
      const ledgerEntry = generalLedger[acc.code];
      if (!ledgerEntry || ledgerEntry.balance === 0) return;
      
      const bal = ledgerEntry.balance;
      const debit  = acc.normalBalance === 'debit'  ? Math.abs(bal) : (bal < 0 ? Math.abs(bal) : 0);
      const credit = acc.normalBalance === 'credit' ? Math.abs(bal) : (bal < 0 ? Math.abs(bal) : 0);
      
      if (bal > 0) {
        if (acc.normalBalance === 'debit') {
          totalDebits += bal;
          rows.push({ account: acc, debit: bal, credit: 0 });
        } else {
          totalCredits += bal;
          rows.push({ account: acc, debit: 0, credit: bal });
        }
      } else if (bal < 0) {
        // Opposite of normal balance
        if (acc.normalBalance === 'debit') {
          totalCredits += Math.abs(bal);
          rows.push({ account: acc, debit: 0, credit: Math.abs(bal) });
        } else {
          totalDebits += Math.abs(bal);
          rows.push({ account: acc, debit: Math.abs(bal), credit: 0 });
        }
      }
    });

    return { rows, totalDebits, totalCredits, isBalanced: Math.abs(totalDebits - totalCredits) < 0.01 };
  }, [accounts, generalLedger]);

  // ------ BALANCE SHEET ------
  const balanceSheet = useMemo(() => {
    const assets = [];
    const liabilities = [];
    const equity = [];
    let totalAssets = 0, totalLiabilities = 0, totalEquity = 0;

    // Revenue - Expense = Net Income (goes to Retained Earnings)
    let totalRevenue = 0, totalExpenses = 0;

    accounts.forEach(acc => {
      const bal = generalLedger[acc.code]?.balance || 0;
      if (bal === 0) return;

      switch (acc.type) {
        case 'Asset':
          assets.push({ account: acc, balance: bal });
          totalAssets += bal;
          break;
        case 'Liability':
          liabilities.push({ account: acc, balance: bal });
          totalLiabilities += bal;
          break;
        case 'Equity':
          equity.push({ account: acc, balance: bal });
          totalEquity += bal;
          break;
        case 'Revenue':
          totalRevenue += bal;
          break;
        case 'Expense':
          totalExpenses += bal;
          break;
      }
    });

    const netIncome = totalRevenue - totalExpenses;
    totalEquity += netIncome;

    return {
      assets, liabilities, equity,
      totalAssets, totalLiabilities, totalEquity,
      netIncome,
      isBalanced: Math.abs(totalAssets - (totalLiabilities + totalEquity)) < 0.01,
    };
  }, [accounts, generalLedger]);

  // ------ INCOME STATEMENT ------
  const incomeStatement = useMemo(() => {
    const revenueItems = [];
    const expenseItems = [];
    let totalRevenue = 0;
    let totalExpenses = 0;

    accounts.forEach(acc => {
      const bal = generalLedger[acc.code]?.balance || 0;
      if (bal === 0) return;

      if (acc.type === 'Revenue') {
        revenueItems.push({ account: acc, balance: bal });
        totalRevenue += bal;
      } else if (acc.type === 'Expense') {
        expenseItems.push({ account: acc, balance: bal });
        totalExpenses += bal;
      }
    });

    return {
      revenueItems, expenseItems,
      totalRevenue, totalExpenses,
      netIncome: totalRevenue - totalExpenses,
    };
  }, [accounts, generalLedger]);

  // ------ AI INSIGHTS & FORECASTING ------
  const aiInsights = useMemo(() => {
    const anomalies = [];
    
    // 1. Negative Balance Detection (The most critical accounting anomaly)
    accounts.forEach(acc => {
      const bal = generalLedger[acc.code]?.balance || 0;
      if (bal < 0) {
        anomalies.push({
          id: `anomaly-bal-${acc.code}`,
          type: 'danger',
          code: 'NEGATIVE_BALANCE',
          accountCode: acc.code,
          accountType: acc.type,
          severity: 'Critical',
          amount: bal
        });
      }
    });

    // 2. Expense Spike Detection (Looking for unusually high expense entries)
    // Gather average expense per account
    const expenseAverages = {};
    accounts.filter(a => a.type === 'Expense').forEach(acc => {
      const entries = generalLedger[acc.code]?.entries || [];
      if (entries.length > 0) {
        const total = entries.reduce((s, e) => s + e.amount, 0);
        expenseAverages[acc.code] = total / entries.length;
      }
    });

    // Scan for spikes
    journalEntries.forEach(je => {
      je.lines.forEach(line => {
        const acc = accounts.find(a => a.code === line.accountCode);
        if (acc && acc.type === 'Expense') {
          const avg = expenseAverages[acc.code];
          // If the entry is more than 150% of the average and the amount is significant
          if (avg && line.amount > avg * 1.5 && line.amount > 1000) {
            // Check if already exist to prevent duplicates if multiple lines
            if (!anomalies.find(a => a.jeId === je.id && a.code === 'EXPENSE_SPIKE')) {
              anomalies.push({
                id: `anomaly-spike-${je.id}-${acc.code}`,
                type: 'warning',
                code: 'EXPENSE_SPIKE',
                jeId: je.id,
                date: je.date,
                accountCode: acc.code,
                amount: line.amount,
                average: avg,
                severity: 'Medium'
              });
            }
          }
        }
      });
    });

    // 3. Simple Cash Flow Forecasting based on historical averages
    // Assume 1 month is roughly the span of our seed data
    // Calculate total net cash from operations (Revenue - Expenses)
    const monthlyNetOperatingCash = incomeStatement.totalRevenue - incomeStatement.totalExpenses;
    
    // Find liquid cash (Cash + Bank)
    const liquidCash = accounts
      .filter(a => a.code === '1000' || a.code === '1010')
      .reduce((sum, acc) => sum + (generalLedger[acc.code]?.balance || 0), 0);
    
    // Forecast next 3 months
    const today = new Date();
    const forecast = [];
    let projectedCash = liquidCash;

    for (let i = 1; i <= 3; i++) {
        const forecastDate = new Date(today.getFullYear(), today.getMonth() + i, 1);
        const monthNameString = forecastDate.toISOString().slice(0, 7); // YYYY-MM
        projectedCash += monthlyNetOperatingCash;
        forecast.push({
            month: monthNameString,
            projectedCashFlow: projectedCash > 0 ? projectedCash : 0,
            status: projectedCash < 0 ? 'Negative' : (projectedCash < 10000 ? 'Warning' : 'Healthy')
        });
    }

    return { anomalies, forecast, currentLiquidCash: liquidCash, monthlyNetOperatingCash };
  }, [accounts, generalLedger, journalEntries, incomeStatement]);

  return (
    <AccountingContext.Provider value={{
      accounts, addAccount,
      journalEntries, addJournalEntry,
      generalLedger,
      trialBalance,
      balanceSheet,
      incomeStatement,
      aiInsights,
    }}>
      {children}
    </AccountingContext.Provider>
  );
};

export const useAccounting = () => {
  const context = useContext(AccountingContext);
  if (!context) throw new Error('useAccounting must be used within AccountingProvider');
  return context;
};
