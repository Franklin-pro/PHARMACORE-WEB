# API Methods Integration Guide

## Summary of Added API Methods

This document outlines all the new API methods added for notifications, inventory management, and expenses.

---

## 1. Notification Service

### Endpoints Added:

#### Mark Notification as Read (PATCH)

```javascript
// POST: PATCH /api/owner/notifications/{notification_id}/
// Payload: { isRead: true }

await notificationService.markNotificationAsRead(notificationId);
// or
await ownerService.markNotificationAsRead(notificationId);
```

#### Delete Notification (DELETE)

```javascript
// DELETE: /api/owner/notifications/{notification_id}/

await notificationService.deleteNotification(notificationId);
// or
await ownerService.deleteNotification(notificationId);
```

### Usage Example in Components:

```jsx
import { notificationService } from "../../services/notification.service";
import { ownerService } from "../../services/owner.service";

const handleMarkAsRead = async (notificationId) => {
  try {
    // For owners
    await ownerService.markNotificationAsRead(notificationId);

    // For other roles
    await notificationService.markNotificationAsRead(notificationId);

    // Update UI
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, is_read: true } : n)),
    );
  } catch (error) {
    console.error("Failed to mark as read:", error);
  }
};

const handleDeleteNotification = async (notificationId) => {
  try {
    await ownerService.deleteNotification(notificationId);

    // Remove from UI
    setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
  } catch (error) {
    console.error("Failed to delete notification:", error);
  }
};
```

---

## 2. Owner Service - Inventory Management

### Endpoints Added:

#### Update Medicine/Inventory (PATCH)

```javascript
// PATCH: /api/owner/inventory/{medicine_id}/
// Payload: { medicineData }

await ownerService.updateMedicine(medicineId, {
  name: "Updated Name",
  selling_price: 1000,
  // ... other fields
});
```

#### Delete Medicine/Inventory (DELETE)

```javascript
// DELETE: /api/owner/inventory/{medicine_id}/

await ownerService.deleteMedicine(medicineId);
```

### Usage Example in Inventory Management:

```jsx
import { ownerService } from "../../services/owner.service";
import { DeleteModal } from "../ui/DeleteModal";
import { toast } from "sonner";

const InventoryPage = () => {
  const [medicines, setMedicines] = useState([]);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, item: null });

  // Edit medicine
  const handleUpdateMedicine = async (medicineId, updates) => {
    try {
      await ownerService.updateMedicine(medicineId, updates);
      setMedicines(
        medicines.map((m) => (m.id === medicineId ? { ...m, ...updates } : m)),
      );
      toast.success("Medicine updated successfully");
    } catch (error) {
      toast.error("Failed to update medicine");
    }
  };

  // Delete medicine
  const handleConfirmDelete = async (medicine) => {
    try {
      await ownerService.deleteMedicine(medicine.id);
      setMedicines(medicines.filter((m) => m.id !== medicine.id));
      toast.success(`${medicine.name} deleted successfully`);
    } catch (error) {
      toast.error("Failed to delete medicine");
    }
  };

  const handleDeleteClick = (medicine) => {
    setDeleteModal({ isOpen: true, item: medicine });
  };

  return (
    <>
      {/* Your inventory table with delete button */}
      <table>
        <tbody>
          {medicines.map((medicine) => (
            <tr key={medicine.id}>
              <td>{medicine.name}</td>
              <td>
                <button onClick={() => handleDeleteClick(medicine)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Delete confirmation modal */}
      <DeleteModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, item: null })}
        onDelete={handleConfirmDelete}
        item={deleteModal.item}
        title="Delete Medicine"
        entityName="Medicine"
      />
    </>
  );
};
```

---

## 3. Accountant Service - Expenses

### Endpoints (Already Implemented):

The following methods already exist in `accountantService`:

#### Create Expense (POST)

```javascript
await accountantService.createExpense(expenseData);
```

#### Get Expenses

```javascript
await accountantService.getExpenses();
```

#### Get Expense Detail

```javascript
await accountantService.getExpenseDetail(expenseId);
```

#### Update Expense (PUT)

```javascript
// PUT: /api/accountant/expenses/{expense_id}/
await accountantService.updateExpense(expenseId, {
  category: "Updated Category",
  amount: 5000,
  // ... other fields
});
```

#### Delete Expense (DELETE)

```javascript
// DELETE: /api/accountant/expenses/{expense_id}/
await accountantService.deleteExpense(expenseId);
```

### Usage Example:

```jsx
import { accountantService } from "../../services/accountant.service";
import { DeleteModal } from "../ui/DeleteModal";
import { toast } from "sonner";

const ExpensesPage = () => {
  const [expenses, setExpenses] = useState([]);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, item: null });

  // Edit expense
  const handleUpdateExpense = async (expenseId, updates) => {
    try {
      await accountantService.updateExpense(expenseId, updates);
      setExpenses(
        expenses.map((e) => (e.id === expenseId ? { ...e, ...updates } : e)),
      );
      toast.success("Expense updated successfully");
    } catch (error) {
      toast.error("Failed to update expense");
    }
  };

  // Delete expense
  const handleConfirmDelete = async (expense) => {
    try {
      await accountantService.deleteExpense(expense.id);
      setExpenses(expenses.filter((e) => e.id !== expense.id));
      toast.success("Expense deleted successfully");
    } catch (error) {
      toast.error("Failed to delete expense");
    }
  };

  const handleDeleteClick = (expense) => {
    setDeleteModal({ isOpen: true, item: expense });
  };

  return (
    <>
      {/* Expenses table */}
      <table>
        <tbody>
          {expenses.map((expense) => (
            <tr key={expense.id}>
              <td>{expense.category}</td>
              <td>{expense.amount}</td>
              <td>
                <button onClick={() => handleDeleteClick(expense)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Delete confirmation modal */}
      <DeleteModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, item: null })}
        onDelete={handleConfirmDelete}
        item={deleteModal.item}
        title="Delete Expense"
        entityName="Expense"
      />
    </>
  );
};
```

---

## 4. Retails Service - Expenses

### Endpoints Added:

#### Create Expense (POST)

```javascript
await retailsService.createExpense(expenseData);
```

#### Get Expenses (GET)

```javascript
await retailsService.getExpenses();
```

#### Get Expense Detail (GET)

```javascript
await retailsService.getExpenseDetail(expenseId);
```

#### Update Expense (PUT)

```javascript
// PUT: /api/retails/expenses/{expense_id}/
await retailsService.updateExpense(expenseId, expenseData);
```

#### Delete Expense (DELETE)

```javascript
// DELETE: /api/retails/expenses/{expense_id}/
await retailsService.deleteExpense(expenseId);
```

### Usage Example for Retail Expenses:

```jsx
import { retailsService } from "../../services/retails.service";
import { DeleteModal } from "../ui/DeleteModal";
import { toast } from "sonner";

const RetailExpensesPage = () => {
  const [expenses, setExpenses] = useState([]);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, item: null });

  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = async () => {
    try {
      const data = await retailsService.getExpenses();
      setExpenses(Array.isArray(data) ? data : data?.results || []);
    } catch (error) {
      toast.error("Failed to load expenses");
    }
  };

  // Edit expense
  const handleUpdateExpense = async (expenseId, updates) => {
    try {
      await retailsService.updateExpense(expenseId, updates);
      setExpenses(
        expenses.map((e) => (e.id === expenseId ? { ...e, ...updates } : e)),
      );
      toast.success("Expense updated successfully");
    } catch (error) {
      toast.error("Failed to update expense");
    }
  };

  // Delete expense
  const handleConfirmDelete = async (expense) => {
    try {
      await retailsService.deleteExpense(expense.id);
      setExpenses(expenses.filter((e) => e.id !== expense.id));
      toast.success("Expense deleted successfully");
    } catch (error) {
      toast.error("Failed to delete expense");
    }
  };

  const handleDeleteClick = (expense) => {
    setDeleteModal({ isOpen: true, item: expense });
  };

  return (
    <>
      {/* Retail expenses table */}
      <table>
        <tbody>
          {expenses.map((expense) => (
            <tr key={expense.id}>
              <td>{expense.category}</td>
              <td>{expense.amount}</td>
              <td>
                <button onClick={() => handleDeleteClick(expense)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Delete confirmation modal */}
      <DeleteModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, item: null })}
        onDelete={handleConfirmDelete}
        item={deleteModal.item}
        title="Delete Expense"
        entityName="Retail Expense"
      />
    </>
  );
};
```

---

## Summary of HTTP Methods

| Resource            | GET | POST | PATCH           | PUT | DELETE |
| ------------------- | --- | ---- | --------------- | --- | ------ |
| Notifications       | ✅  | -    | ✅ Mark as Read | -   | ✅     |
| Inventory           | ✅  | -    | ✅ Update       | -   | ✅     |
| Accountant Expenses | ✅  | ✅   | -               | ✅  | ✅     |
| Retail Expenses     | ✅  | ✅   | -               | ✅  | ✅     |

---

## Integration Checklist

- [x] Notification Service - Added `markNotificationAsRead` and `deleteNotification`
- [x] Owner Service - Added `markNotificationAsRead`, `deleteNotification`, `updateMedicine`, `deleteMedicine`
- [x] Accountant Service - Already has `updateExpense` and `deleteExpense`
- [x] Retails Service - Added `getExpenseDetail`, `updateExpense`, `deleteExpense`
- [x] Header Component - Updated to use new notification APIs with UI delete button
- [x] DeleteModal Component - Ready to use for all delete operations

## Files Modified

1. `src/services/notification.service.js` - Added notification management methods
2. `src/services/owner.service.js` - Added inventory and notification management methods
3. `src/services/retails.service.js` - Added retail expense management methods
4. `src/components/layout/Header.jsx` - Integrated notification APIs with UI updates

## Next Steps

1. Update all pages that use inventory management to use `ownerService.updateMedicine` and `ownerService.deleteMedicine`
2. Update all expense pages to use the respective delete and update methods
3. Use the `DeleteModal` component for all delete confirmations
4. Test all API calls in development environment
