#!/bin/bash
# Migration script to update all dashboard pages to use useTenantData hook
# This is a guide - review each change before applying

echo "=== Tenant Switch Migration Guide ==="
echo ""
echo "This script will help you update all dashboard pages to automatically"
echo "refetch data when tenant switches."
echo ""
echo "For each file, you need to:"
echo "1. Add import: import { useTenantData } from '../../../hooks/useTenantData';"
echo "2. Replace useEffect(() => { loadData(); }, []) with useTenantData(loadData)"
echo ""
echo "Files to update:"
echo ""

# Owner pages
echo "OWNER PAGES:"
echo "  - src/pages/dashboard/owner/SalesPage.jsx"
echo "  - src/pages/dashboard/owner/ReportsPage.jsx"
echo "  - src/pages/dashboard/owner/UsersPage.jsx"
echo "  - src/pages/dashboard/owner/ExpiryPage.jsx"
echo "  - src/pages/dashboard/owner/LowStockPage.jsx"
echo "  - src/pages/dashboard/owner/SettingsPage.jsx"
echo "  - src/pages/dashboard/owner/Invoices.jsx"
echo "  - src/pages/dashboard/owner/Notifications.jsx"
echo "  - src/pages/dashboard/owner/SubscriptionPage.jsx"
echo ""

# Accountant pages
echo "ACCOUNTANT PAGES:"
echo "  - src/pages/dashboard/accountant/AccountantDashboard.jsx"
echo "  - src/pages/dashboard/accountant/SalesPage.jsx"
echo "  - src/pages/dashboard/accountant/ReportsPage.jsx"
echo "  - src/pages/dashboard/accountant/AnalyticsPage.jsx"
echo "  - src/pages/dashboard/accountant/BillingPage.jsx"
echo "  - src/pages/dashboard/accountant/ExpensesPage.jsx"
echo "  - src/pages/dashboard/accountant/History.jsx"
echo "  - src/pages/dashboard/accountant/Invoices.jsx"
echo ""

# Cashier pages
echo "CASHIER PAGES:"
echo "  - src/pages/dashboard/cashier/CashierDashboard.jsx"
echo "  - src/pages/dashboard/cashier/NewSalePage.jsx"
echo "  - src/pages/dashboard/cashier/SalesListPage.jsx"
echo "  - src/pages/dashboard/cashier/History.jsx"
echo "  - src/pages/dashboard/cashier/Inventory.jsx"
echo ""

# Store Keeper pages
echo "STORE KEEPER PAGES:"
echo "  - src/pages/dashboard/storekeeper/StoreKeeperDashboard.jsx"
echo "  - src/pages/dashboard/storekeeper/StoreKeeperInventoryPage.jsx"
echo "  - src/pages/dashboard/storekeeper/AddStockPage.jsx"
echo "  - src/pages/dashboard/storekeeper/ExpiryAlertsPage.jsx"
echo "  - src/pages/dashboard/storekeeper/PendingRequest.jsx"
echo ""

# Pharmacist pages
echo "PHARMACIST PAGES:"
echo "  - src/pages/dashboard/pharmacist/PharmacistDashboard.jsx"
echo "  - src/pages/dashboard/pharmacist/PrescriptionsPage.jsx"
echo "  - src/pages/dashboard/pharmacist/DispensingPage.jsx"
echo "  - src/pages/dashboard/pharmacist/HistoryPage.jsx"
echo "  - src/pages/dashboard/pharmacist/ApprovalRequest.jsx"
echo ""

# Retail pages
echo "RETAIL PAGES:"
echo "  - src/pages/dashboard/retail/RetailDashboard.jsx"
echo "  - src/pages/dashboard/retail/RetailMedicines.jsx"
echo "  - src/pages/dashboard/retail/RetailSales.jsx"
echo "  - src/pages/dashboard/retail/RetailStock.jsx"
echo "  - src/pages/dashboard/retail/RetailExpenses.jsx"
echo "  - src/pages/dashboard/retail/RetailReports.jsx"
echo ""

echo "=== Example Migration ==="
echo ""
echo "BEFORE:"
echo "----------------------------------------"
cat << 'EOF'
import { useState, useEffect } from 'react';
import { myService } from '../../../services/my.service';

export const MyPage = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const response = await myService.getData();
    setData(response);
  };

  return <div>{/* UI */}</div>;
};
EOF

echo ""
echo "AFTER:"
echo "----------------------------------------"
cat << 'EOF'
import { useState } from 'react';
import { myService } from '../../../services/my.service';
import { useTenantData } from '../../../hooks/useTenantData';

export const MyPage = () => {
  const [data, setData] = useState([]);

  const loadData = async () => {
    const response = await myService.getData();
    setData(response);
  };

  // Auto-refetch when tenant switches
  useTenantData(loadData);

  return <div>{/* UI */}</div>;
};
EOF

echo ""
echo "=== Changes Summary ==="
echo "1. Add import for useTenantData"
echo "2. Remove useEffect import if only used for initial data load"
echo "3. Replace useEffect with useTenantData"
echo "4. Add comment for clarity"
echo ""
echo "Done! Review TENANT_SWITCH_PATTERN.md for more details."
