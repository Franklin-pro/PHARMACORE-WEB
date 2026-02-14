# Owner Service Quick Reference

## Import Statement
```javascript
import { ownerService } from '../../../services/owner.service';
```

## Available Methods

### Dashboard
```javascript
// Get main dashboard data
const response = await ownerService.getDashboard();
// Returns: { totalMedicines, lowStock, totalSales, expiring, salesData, lowStockMedicines, expiringMedicines, partiallyPaidInvoices }

// Get dashboard summary
const summary = await ownerService.getDashboardSummary();

// Get sales trend
const trend = await ownerService.getDashboardSalesTrend();

// Get partial invoices
const partialInvoices = await ownerService.getDashboardPartialInvoices();
```

### Inventory Management
```javascript
// Get all inventory
const inventory = await ownerService.getInventory();

// Get inventory summary
const summary = await ownerService.getInventorySummary();

// Get medicine detail
const medicine = await ownerService.getInventoryMedicineDetail(medicineId);
```

### Sales Management
```javascript
// Get sales dashboard
const sales = await ownerService.getSalesDashboard();

// Get sales summary
const summary = await ownerService.getSalesSummary();

// Get daily trend
const trend = await ownerService.getSalesDailyTrend();

// Get payment distribution
const distribution = await ownerService.getSalesPaymentDistribution();

// Export sales
const exportData = await ownerService.exportSales(filters);
```

### User Management
```javascript
// Get all users
const users = await ownerService.getUsers();

// Get users dashboard
const dashboard = await ownerService.getUsersDashboard();

// Create user
const newUser = await ownerService.createUser({
  name: 'John Doe',
  email: 'john@example.com',
  password: 'password123',
  role: 'CASHIER'
});

// Update user
const updated = await ownerService.updateUser(userId, userData);

// Update user status
const status = await ownerService.updateUserStatus(userId, { is_active: true });

// Reset user password
const reset = await ownerService.resetUserPassword(userId);

// Get users summary
const summary = await ownerService.getUsersSummary();
```

### Invoice Management
```javascript
// Get all invoices
const invoices = await ownerService.getInvoices();

// Get invoices dashboard
const dashboard = await ownerService.getInvoicesDashboard();

// Get invoices summary
const summary = await ownerService.getInvoicesSummary();

// Get invoice detail
const invoice = await ownerService.getInvoiceDetail(invoiceId);

// Approve invoice
const approved = await ownerService.approveInvoice(invoiceId, {
  amount: 1000,
  payment_type: 'FULL',
  payment_method: 'CASH',
  notes: 'Approved'
});

// Reject invoice
const rejected = await ownerService.rejectInvoice(invoiceId, {
  reason: 'Invalid payment'
});
```

### Notifications
```javascript
// Get all notifications
const notifications = await ownerService.getNotifications();

// Get notifications dashboard
const dashboard = await ownerService.getNotificationsDashboard();

// Get notification detail
const notification = await ownerService.getNotificationDetail(notificationId);
```

### Reports
```javascript
// Get reports dashboard
const reports = await ownerService.getReportsDashboard();

// Get user management report
const userReport = await ownerService.getUserManagementReport();

// Get user management report summary
const summary = await ownerService.getUserManagementReportSummary();
```

### Partial Payments
```javascript
// Get partial payments
const payments = await ownerService.getPartialPayments();

// Get partial payments summary
const summary = await ownerService.getPartialPaymentsSummary();

// Approve partial payment
const approved = await ownerService.approvePartialPayment(invoiceId, approvalData);

// Reject partial payment
const rejected = await ownerService.rejectPartialPayment(invoiceId, rejectData);
```

### Settings
```javascript
// Get settings overview
const settings = await ownerService.getSettingsOverview();

// Get consolidated settings
const consolidated = await ownerService.getSettingsConsolidated();

// Get pharmacy settings
const pharmacy = await ownerService.getPharmacySettings();

// Update pharmacy settings
const updated = await ownerService.updatePharmacySettings({
  name: 'My Pharmacy',
  address: '123 Main St',
  phone: '+1234567890',
  email: 'pharmacy@example.com'
});

// Get pharmacies
const pharmacies = await ownerService.getPharmacies();
```

### Tenants
```javascript
// Get tenants
const tenants = await ownerService.getTenants();

// Switch tenant
const switched = await ownerService.switchTenant({ tenant_id: 'new-tenant-id' });
```

## Usage Examples

### Example 1: Loading Dashboard Data
```javascript
const loadDashboardData = async () => {
  try {
    setLoading(true);
    const response = await ownerService.getDashboard();
    const data = response?.data || response || {};
    
    setStats({
      totalMedicines: data.totalMedicines || 0,
      lowStock: data.lowStock || 0,
      totalSales: data.totalSales || 0,
      expiring: data.expiring || 0,
    });
  } catch (error) {
    console.error('Failed to load dashboard:', error);
    toast.error('Failed to load dashboard data');
  } finally {
    setLoading(false);
  }
};
```

### Example 2: Creating a User
```javascript
const handleCreateUser = async (formData) => {
  try {
    await ownerService.createUser({
      name: formData.name,
      email: formData.email,
      password: formData.password,
      role: formData.role
    });
    toast.success('User created successfully');
    loadUsers();
  } catch (error) {
    toast.error('Failed to create user');
  }
};
```

### Example 3: Approving an Invoice
```javascript
const handleApproveInvoice = async (invoice) => {
  try {
    await ownerService.approveInvoice(invoice.id, {
      amount: invoice.remaining_amount,
      payment_type: 'FULL',
      payment_method: invoice.payment_method,
      notes: 'Approved by owner'
    });
    toast.success('Invoice approved successfully');
    loadInvoices();
  } catch (error) {
    toast.error('Failed to approve invoice');
  }
};
```

### Example 4: Filtering Low Stock Items
```javascript
const loadLowStockMedicines = async () => {
  try {
    const response = await ownerService.getInventory();
    const allMedicines = response.data || response || [];
    
    // Filter medicines with quantity below threshold
    const lowStock = allMedicines.filter(
      med => (med.quantity || 0) <= thresholdFilter
    );
    
    setLowStockMedicines(lowStock);
  } catch (error) {
    toast.error('Failed to load low stock medicines');
  }
};
```

### Example 5: Filtering Expiring Medicines
```javascript
const loadExpiringMedicines = async () => {
  try {
    const response = await ownerService.getInventory();
    const allMedicines = response.data || response || [];
    
    const today = new Date();
    const futureDate = new Date();
    futureDate.setDate(today.getDate() + daysFilter);
    
    const expiring = allMedicines.filter(med => {
      if (!med.expiry_date) return false;
      const expiryDate = new Date(med.expiry_date);
      return expiryDate >= today && expiryDate <= futureDate;
    });
    
    setExpiringMedicines(expiring);
  } catch (error) {
    toast.error('Failed to load expiring medicines');
  }
};
```

## Error Handling

Always wrap API calls in try-catch blocks:

```javascript
try {
  const response = await ownerService.someMethod();
  // Handle success
} catch (error) {
  console.error('Error:', error);
  toast.error(error.response?.data?.error || 'Operation failed');
}
```

## Response Structure

Most API responses follow this structure:

```javascript
{
  success: true,
  data: { /* actual data */ },
  message: 'Success message'
}
```

Access data safely:
```javascript
const data = response?.data || response || [];
```

## Best Practices

1. Always handle loading states
2. Use proper error handling with try-catch
3. Show user feedback with toast notifications
4. Validate data before sending to API
5. Handle empty/null responses gracefully
6. Use optional chaining for nested properties
7. Provide fallback values for missing data

## Common Patterns

### Loading Pattern
```javascript
const [loading, setLoading] = useState(true);

const loadData = async () => {
  try {
    setLoading(true);
    const response = await ownerService.getData();
    setData(response.data || []);
  } catch (error) {
    toast.error('Failed to load data');
  } finally {
    setLoading(false);
  }
};
```

### CRUD Pattern
```javascript
// Create
const create = async (data) => {
  await ownerService.create(data);
  toast.success('Created successfully');
  reload();
};

// Read
const read = async () => {
  const response = await ownerService.getAll();
  setItems(response.data);
};

// Update
const update = async (id, data) => {
  await ownerService.update(id, data);
  toast.success('Updated successfully');
  reload();
};

// Delete
const remove = async (id) => {
  if (confirm('Are you sure?')) {
    await ownerService.delete(id);
    toast.success('Deleted successfully');
    reload();
  }
};
```
