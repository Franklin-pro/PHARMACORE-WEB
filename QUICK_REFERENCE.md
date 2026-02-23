# Quick Reference: Tenant Switch Data Refetch

## 🎯 Goal
Fetch new tenant data when switching tenants WITHOUT full page reload.

## ✅ What's Done
- ✅ Auth store tracks tenant switches via `tenantSwitchVersion`
- ✅ Header uses `navigate(0)` instead of `window.location.reload()`
- ✅ `useTenantData` hook created for easy implementation
- ✅ Examples: OwnerDashboard.jsx, InventoryPage.jsx

## 🚀 Quick Implementation (3 Steps)

### Step 1: Add Import
```jsx
import { useTenantData } from '../../../hooks/useTenantData';
```

### Step 2: Replace useEffect
```jsx
// ❌ OLD - Remove this
useEffect(() => {
  loadData();
}, []);

// ✅ NEW - Add this
useTenantData(loadData);
```

### Step 3: Done! 🎉
That's it! Your component now auto-refetches on tenant switch.

## 📋 Common Patterns

### Pattern 1: Simple Data Fetch
```jsx
const [data, setData] = useState([]);

const loadData = async () => {
  const response = await service.getData();
  setData(response);
};

useTenantData(loadData);
```

### Pattern 2: Multiple Data Sources
```jsx
const loadAllData = async () => {
  await Promise.all([
    loadSales(),
    loadInventory(),
    loadReports()
  ]);
};

useTenantData(loadAllData);
```

### Pattern 3: With Dependencies
```jsx
const [filter, setFilter] = useState('all');

const loadData = async () => {
  const response = await service.getData(filter);
  setData(response);
};

// Refetch on tenant switch OR filter change
useTenantData(loadData, [filter]);
```

### Pattern 4: Manual Control (Advanced)
```jsx
import { useAuth } from '../../../hooks/useAuth';

const { tenantSwitchVersion } = useAuth();

useEffect(() => {
  loadData();
}, [tenantSwitchVersion]); // Refetch when tenant switches
```

## 🔍 How to Test

1. **Login** as OWNER with multiple tenants
2. **Navigate** to a dashboard page
3. **Switch** tenant using header dropdown
4. **Verify** data updates without page flash
5. **Check** console for data fetch logs

## ⚠️ Common Mistakes

### ❌ Don't do this:
```jsx
// This won't refetch on tenant switch
useEffect(() => {
  loadData();
}, []); // Empty dependency array
```

### ✅ Do this instead:
```jsx
// This will refetch on tenant switch
useTenantData(loadData);
```

## 📁 Files to Update

See `migrate-tenant-switch.sh` for complete list of files.

Priority files:
- All `*Dashboard.jsx` files
- All pages that fetch tenant-specific data
- Inventory, Sales, Reports pages

## 🆘 Need Help?

1. Check `TENANT_SWITCH_PATTERN.md` for detailed guide
2. Check `IMPLEMENTATION_SUMMARY.md` for technical details
3. Look at `OwnerDashboard.jsx` or `InventoryPage.jsx` for examples

## 💡 Pro Tips

- Move data fetch logic outside useEffect for cleaner code
- Use `useTenantData` for all tenant-specific data
- Keep the fetch function async and handle errors
- Add loading states for better UX
- Test with multiple tenants to verify behavior

---

**Remember:** The goal is to make tenant switching seamless. Users should see updated data instantly without any page reload flash! ⚡
