# DeleteModal Quick Reference

## One-Minute Setup

### 1. Add to your page (e.g., `MedicinePage.jsx`)

```jsx
import { DeleteModal } from "../ui";
import { useState } from "react";

export const MedicinePage = () => {
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, item: null });

  // ... rest of your code
};
```

### 2. Create handlers

```jsx
const handleDeleteClick = (item) => {
  setDeleteModal({ isOpen: true, item });
};

const handleConfirmDelete = async (item) => {
  await yourService.delete(item.id);
  setDeleteModal({ isOpen: false, item: null });
  // Refresh data...
};
```

### 3. Update your table to call handler

```jsx
// In StockTable (or your table component):
<Button size="sm" variant="ghost" onClick={() => onDelete(medicine)}>
  <Trash2 size={16} />
</Button>
```

### 4. Add the DeleteModal component to JSX

```jsx
return (
  <>
    <StockTable medicines={medicines} onDelete={handleDeleteClick} />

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
```

## Copy-Paste Template for Any Page

```jsx
import { useState } from "react";
import { DeleteModal } from "../ui";
import { YourTable } from "../tables/YourTable";
import * as yourService from "../services/your.service";
import { toast } from "sonner";

export const YourPage = () => {
  const [items, setItems] = useState([]);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, item: null });

  const handleDelete = (item) => {
    setDeleteModal({ isOpen: true, item });
  };

  const handleConfirmDelete = async (item) => {
    try {
      await yourService.delete(item.id);
      setItems(items.filter((i) => i.id !== item.id));
      toast.success("Deleted successfully");
      setDeleteModal({ isOpen: false, item: null });
    } catch (error) {
      toast.error("Failed to delete");
    }
  };

  return (
    <>
      <YourTable data={items} onDelete={handleDelete} />

      <DeleteModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, item: null })}
        onDelete={handleConfirmDelete}
        item={deleteModal.item}
        title="Delete Item"
        entityName="Item"
      />
    </>
  );
};
```

## Common Entity Names to Use

| Entity        | entityName Value |
| ------------- | ---------------- |
| Medicine/Drug | "Medicine"       |
| Stock Item    | "Stock"          |
| Sale          | "Sale"           |
| Invoice       | "Invoice"        |
| User          | "User"           |
| Customer      | "Customer"       |
| Supplier      | "Supplier"       |
| Payment       | "Payment"        |

## Features Included

✅ Automatic loading state with spinner  
✅ Displays item being deleted  
✅ Cancel button  
✅ Delete button (destructive variant)  
✅ Auto-closes after successful delete  
✅ Error handling support  
✅ Disabled buttons during loading  
✅ Smooth animations

## File Locations

- **Component**: `src/components/ui/DeleteModal.jsx`
- **Export**: `src/components/ui/index.js`
- **Usage Guide**: `src/components/ui/DELETE_MODAL_USAGE.md`
- **Example Integration**: `src/components/EXAMPLE_DELETE_MODAL_INTEGRATION.jsx`

## Common Patterns

### Pattern 1: Delete with Data Refresh

```jsx
const handleConfirmDelete = async (item) => {
  await service.delete(item.id);
  await fetchData(); // Refresh from API
};
```

### Pattern 2: Optimistic Delete (remove immediately)

```jsx
const handleConfirmDelete = async (item) => {
  setItems(items.filter((i) => i.id !== item.id)); // Remove immediately
  try {
    await service.delete(item.id);
  } catch {
    setItems([...items, item]); // Restore if fails
  }
};
```

### Pattern 3: With Permissions Check

```jsx
const handleDeleteClick = (item) => {
  if (!canDeleteItem(item)) {
    toast.error("You do not have permission");
    return;
  }
  setDeleteModal({ isOpen: true, item });
};
```

## Troubleshooting

**Modal won't close?**

- Make sure onClose updates the isOpen state to false

**Delete button not working?**

- Check that onDelete is an async function and returns properly

**Item name not showing?**

- Ensure your item object has either `name`, `title`, or use `item.toString()`

**Styling looks wrong?**

- Check if button variants are imported from the correct button component
