# Tenant Switch Data Refetch Pattern

## Overview
When a tenant switches, data is automatically refetched without a full page reload using `navigate(0)` which reloads the current route.

## How It Works

1. **Auth Store**: `tenantSwitchVersion` increments when tenant switches
2. **Header Component**: Uses `navigate(0)` instead of `window.location.reload()`
3. **Components**: Watch `tenantSwitchVersion` to refetch data

## Usage in Components

### Option 1: Using `useTenantData` Hook (Recommended)

```jsx
import { useTenantData } from '../../../hooks/useTenantData';

export const MyComponent = () => {
  const [data, setData] = useState([]);

  const fetchData = async () => {
    const response = await myService.getData();
    setData(response);
  };

  // Automatically refetch when tenant switches
  useTenantData(fetchData);

  return <div>{/* Your component */}</div>;
};
```

### Option 2: Manual useEffect with tenantSwitchVersion

```jsx
import { useAuth } from '../../../hooks/useAuth';

export const MyComponent = () => {
  const { tenantSwitchVersion } = useAuth();
  const [data, setData] = useState([]);

  useEffect(() => {
    fetchData();
  }, [tenantSwitchVersion]); // Refetch when tenant switches

  const fetchData = async () => {
    const response = await myService.getData();
    setData(response);
  };

  return <div>{/* Your component */}</div>;
};
```

### Option 3: With Additional Dependencies

```jsx
import { useTenantData } from '../../../hooks/useTenantData';

export const MyComponent = () => {
  const [data, setData] = useState([]);
  const [filter, setFilter] = useState('all');

  const fetchData = async () => {
    const response = await myService.getData(filter);
    setData(response);
  };

  // Refetch when tenant switches OR filter changes
  useTenantData(fetchData, [filter]);

  return <div>{/* Your component */}</div>;
};
```

## Updated Components

- ✅ `Header.jsx` - Uses `navigate(0)` for page reload
- ✅ `useAuth.js` - Exposes `tenantSwitchVersion`
- ✅ `OwnerDashboard.jsx` - Uses `useTenantData` hook

## Components to Update

Apply this pattern to all dashboard pages:

### Owner Dashboard Pages
- ✅ `OwnerDashboard.jsx`
- `InventoryPage.jsx`
- `SalesPage.jsx`
- `ReportsPage.jsx`
- `UsersPage.jsx`
- `ExpiryPage.jsx`
- `LowStockPage.jsx`
- `SettingsPage.jsx`
- `Invoices.jsx`
- `Notifications.jsx`

### Accountant Dashboard Pages
- `AccountantDashboard.jsx`
- `SalesPage.jsx`
- `ReportsPage.jsx`
- `AnalyticsPage.jsx`
- `BillingPage.jsx`
- `ExpensesPage.jsx`
- `History.jsx`
- `Invoices.jsx`

### Cashier Dashboard Pages
- `CashierDashboard.jsx`
- `NewSalePage.jsx`
- `SalesListPage.jsx`
- `History.jsx`
- `Inventory.jsx`

### Store Keeper Dashboard Pages
- `StoreKeeperDashboard.jsx`
- `StoreKeeperInventoryPage.jsx`
- `AddStockPage.jsx`
- `ExpiryAlertsPage.jsx`
- `PendingRequest.jsx`

### Pharmacist Dashboard Pages
- `PharmacistDashboard.jsx`
- `PrescriptionsPage.jsx`
- `DispensingPage.jsx`
- `HistoryPage.jsx`
- `ApprovalRequest.jsx`

### Retail Dashboard Pages
- `RetailDashboard.jsx`
- `RetailMedicines.jsx`
- `RetailSales.jsx`
- `RetailStock.jsx`
- `RetailExpenses.jsx`
- `RetailReports.jsx`

## Benefits

1. ✅ No full page reload (`window.location.reload()`)
2. ✅ Preserves React state where needed
3. ✅ Cleaner, more maintainable code
4. ✅ Automatic data refresh on tenant switch
5. ✅ Reusable pattern across all components
