# Owner Service - Developer Quick Reference

## Import
```javascript
import { ownerService } from '../../../services/owner.service';
```

## Common Patterns

### 1. Load Data Pattern
```javascript
const loadData = async () => {
  try {
    setLoading(true);
    const response = await ownerService.getMethod();
    const data = response?.data || response || [];
    setData(data);
  } catch (error) {
    console.error('Error:', error);
    toast.error('Failed to load data');
  } finally {
    setLoading(false);
  }
};
```

### 2. Create/Update Pattern
```javascript
const handleSubmit = async (formData) => {
  try {
    await ownerService.createMethod(formData);
    toast.success('Success!');
    loadData(); // Refresh
  } catch (error) {
    toast.error(error.response?.data?.error || 'Failed');
  }
};
```

### 3. Approve/Reject Pattern
```javascript
const handleApprove = async (id) => {
  try {
    await ownerService.approveMethod(id, data);
    toast.success('Approved successfully');
    loadData();
  } catch (error) {
    toast.error('Failed to approve');
  }
};
```

## Page-Specific Usage

### Dashboard
```javascript
const response = await ownerService.getDashboard();
// Returns: { totalMedicines, lowStock, totalSales, expiring, salesData, ... }
```

### Inventory
```javascript
const response = await ownerService.getInventory();
// Returns: Array of medicines with stock info
```

### Sales
```javascript
const response = await ownerService.getSalesDashboard();
// Returns: Array of sales transactions
```

### Users
```javascript
// List users
const users = await ownerService.getUsers();

// Create user
await ownerService.createUser({
  name: 'John Doe',
  email: 'john@example.com',
  password: 'password',
  role: 'CASHIER'
});

// Update user
await ownerService.updateUser(userId, userData);
```

### Invoices
```javascript
// List invoices
const invoices = await ownerService.getInvoices();

// Approve invoice
await ownerService.approveInvoice(invoiceId, {
  amount: 1000,
  payment_type: 'FULL',
  payment_method: 'CASH'
});

// Reject invoice
await ownerService.rejectInvoice(invoiceId, {
  reason: 'Invalid'
});
```

### Notifications
```javascript
const notifications = await ownerService.getNotifications();
```

### Reports
```javascript
const reports = await ownerService.getReportsDashboard();
```

### Settings
```javascript
// Get tenants
const tenants = await ownerService.getTenants();

// Get pharmacy settings
const settings = await ownerService.getPharmacySettings();

// Update pharmacy settings
await ownerService.updatePharmacySettings({
  name: 'Pharmacy Name',
  address: 'Address',
  phone: '+123456789'
});
```

## Client-Side Filtering Examples

### Low Stock Filter
```javascript
const response = await ownerService.getInventory();
const allMedicines = response.data || [];
const lowStock = allMedicines.filter(
  med => (med.quantity || 0) <= threshold
);
```

### Expiry Filter
```javascript
const response = await ownerService.getInventory();
const allMedicines = response.data || [];

const today = new Date();
const futureDate = new Date();
futureDate.setDate(today.getDate() + days);

const expiring = allMedicines.filter(med => {
  if (!med.expiry_date) return false;
  const expiryDate = new Date(med.expiry_date);
  return expiryDate >= today && expiryDate <= futureDate;
});
```

## Error Handling

### Standard Pattern
```javascript
try {
  const response = await ownerService.method();
  // Success handling
} catch (error) {
  console.error('Error:', error);
  toast.error(error.response?.data?.error || 'Operation failed');
}
```

### With Loading State
```javascript
const [loading, setLoading] = useState(false);

try {
  setLoading(true);
  await ownerService.method();
  toast.success('Success');
} catch (error) {
  toast.error('Failed');
} finally {
  setLoading(false);
}
```

## Response Handling

### Safe Data Access
```javascript
// Handle different response structures
const data = response?.data || response || [];

// For arrays
const items = Array.isArray(data) ? data : [];

// For objects
const info = data || {};
```

## Important Notes

1. ✅ No `tenantId` or `tenantName` parameters needed
2. ✅ JWT token handles tenant isolation automatically
3. ✅ Always use try-catch for error handling
4. ✅ Show user feedback with toast notifications
5. ✅ Refresh data after mutations (create/update/delete)
6. ✅ Handle loading states for better UX
7. ✅ Validate data before sending to API

## Common Mistakes to Avoid

❌ Don't pass tenantId in API calls
❌ Don't use other services (medicineService, invoiceService, etc.) in owner pages
❌ Don't forget error handling
❌ Don't forget to refresh data after mutations
❌ Don't assume response structure - use safe access

✅ Use ownerService exclusively
✅ Handle all error cases
✅ Provide user feedback
✅ Use loading states
✅ Safe data access with optional chaining

## Quick Checklist for New Features

- [ ] Import ownerService
- [ ] Add loading state
- [ ] Add error handling with try-catch
- [ ] Show toast notifications
- [ ] Refresh data after mutations
- [ ] Handle empty/null responses
- [ ] Test with different user roles
- [ ] Verify no console errors
