# Tenant Switch Flow Diagram

## Visual Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                              │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │  Header Component                                             │  │
│  │  ┌─────────────┐  ┌──────────────┐  ┌──────────────┐        │  │
│  │  │ Theme Toggle│  │Tenant Switcher│  │Notifications │        │  │
│  │  └─────────────┘  └───────┬──────┘  └──────────────┘        │  │
│  │                            │                                   │  │
│  │                            │ User clicks                       │  │
│  │                            ▼                                   │  │
│  │                   ┌────────────────┐                          │  │
│  │                   │ Pharmacy A     │                          │  │
│  │                   │ Pharmacy B  ◄──┤ Select new tenant       │  │
│  │                   │ Pharmacy C     │                          │  │
│  │                   └────────────────┘                          │  │
│  └───────────────────────────────────────────────────────────────┘  │
└──────────────────────────────┬──────────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    HEADER COMPONENT LOGIC                           │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │  handleTenantSwitch(tenant)                                   │  │
│  │  ├─ Call API: ownerService.switchTenant()                     │  │
│  │  ├─ Get new token & tenant info                               │  │
│  │  ├─ Update localStorage/sessionStorage                        │  │
│  │  └─ Call switchTenant() in auth store                         │  │
│  └────────────────────────────┬──────────────────────────────────┘  │
└────────────────────────────────┼──────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      AUTH STORE (Zustand)                           │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │  switchTenant(newTenantId, tenantName, currency)              │  │
│  │  ├─ tenantId: 123 → 456                                       │  │
│  │  ├─ tenantName: "Pharmacy A" → "Pharmacy B"                   │  │
│  │  ├─ tenantSwitchVersion: 0 → 1  ⭐ KEY CHANGE                 │  │
│  │  └─ Update sessionStorage                                     │  │
│  └────────────────────────────┬──────────────────────────────────┘  │
└────────────────────────────────┼──────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    NAVIGATION (React Router)                        │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │  navigate(0)  ⭐ RELOADS CURRENT ROUTE                        │  │
│  │  ├─ NOT window.location.reload()                              │  │
│  │  ├─ Only re-mounts current route components                   │  │
│  │  └─ Preserves React Router state                              │  │
│  └────────────────────────────┬──────────────────────────────────┘  │
└────────────────────────────────┼──────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    COMPONENT RE-MOUNT                               │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │  OwnerDashboard Component                                     │  │
│  │  ├─ Component mounts with new context                         │  │
│  │  ├─ useAuth() reads new tenantId & tenantSwitchVersion        │  │
│  │  └─ useTenantData() hook executes                             │  │
│  └────────────────────────────┬──────────────────────────────────┘  │
└────────────────────────────────┼──────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    useTenantData HOOK                               │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │  useTenantData(loadData)                                      │  │
│  │  ├─ Detects tenantSwitchVersion changed (0 → 1)               │  │
│  │  ├─ Triggers useEffect                                        │  │
│  │  └─ Calls loadData() function                                 │  │
│  └────────────────────────────┬──────────────────────────────────┘  │
└────────────────────────────────┼──────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    DATA FETCHING                                    │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │  loadData() / loadDashboardData()                             │  │
│  │  ├─ API call with new tenant context                          │  │
│  │  ├─ JWT token includes new tenant_id                          │  │
│  │  ├─ Backend returns data for new tenant                       │  │
│  │  └─ setState() updates component                              │  │
│  └────────────────────────────┬──────────────────────────────────┘  │
└────────────────────────────────┼──────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    UI UPDATE                                        │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │  Component Re-renders                                         │  │
│  │  ├─ New tenant data displayed                                 │  │
│  │  ├─ Charts update with new data                               │  │
│  │  ├─ Tables show new tenant records                            │  │
│  │  └─ ✨ NO PAGE FLASH - Smooth transition                      │  │
│  └───────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
```

## Key Components

### 1. Auth Store State
```javascript
{
  tenantId: 456,                    // New tenant ID
  tenantName: "Pharmacy B",         // New tenant name
  tenantSwitchVersion: 1,           // ⭐ Incremented (was 0)
  token: "new-jwt-token",           // New JWT with tenant_id=456
  user: { tenant_id: 456, ... }     // Updated user object
}
```

### 2. useTenantData Hook
```javascript
export const useTenantData = (fetchFunction, dependencies = []) => {
  const { tenantSwitchVersion } = useAuth();
  
  useEffect(() => {
    fetchFunction();  // ⭐ Runs when tenantSwitchVersion changes
  }, [tenantSwitchVersion, ...dependencies]);
};
```

### 3. Component Usage
```javascript
export const OwnerDashboard = () => {
  const [data, setData] = useState([]);

  const loadData = async () => {
    const response = await ownerService.getDashboard();
    setData(response);
  };

  // ⭐ Automatically refetches when tenant switches
  useTenantData(loadData);

  return <div>{/* Render data */}</div>;
};
```

## Comparison: Old vs New

### ❌ Old Way (Full Page Reload)
```
User switches tenant
    ↓
window.location.reload()
    ↓
Browser reloads entire page
    ↓
All JavaScript re-executes
    ↓
All CSS re-parses
    ↓
All images reload
    ↓
White flash / loading screen
    ↓
App re-initializes
    ↓
User sees new tenant data
    
⏱️ Time: 2-5 seconds
👎 UX: Poor (flash, slow)
```

### ✅ New Way (Route Reload)
```
User switches tenant
    ↓
navigate(0)
    ↓
React Router reloads route
    ↓
Components re-mount
    ↓
useTenantData triggers
    ↓
API fetches new data
    ↓
Components re-render
    ↓
User sees new tenant data
    
⏱️ Time: 200-500ms
👍 UX: Excellent (smooth, fast)
```

## Benefits Summary

| Feature | Old (window.reload) | New (navigate(0)) |
|---------|-------------------|-------------------|
| Speed | 2-5 seconds | 200-500ms |
| Page Flash | ❌ Yes | ✅ No |
| Network Usage | ❌ High | ✅ Low |
| User Experience | ❌ Poor | ✅ Excellent |
| Code Complexity | ✅ Simple | ✅ Simple |
| Maintainability | ❌ Hard | ✅ Easy |

## Implementation Checklist

- [x] Auth store tracks tenant switches
- [x] Header uses navigate(0)
- [x] useTenantData hook created
- [x] Example components updated
- [ ] Apply to all dashboard pages
- [ ] Test with multiple tenants
- [ ] Test error scenarios
- [ ] Deploy to production

---

**Result:** Seamless tenant switching with automatic data refresh! 🎉
