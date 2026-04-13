# DeleteModal Component - Usage Guide

## Overview

The `DeleteModal` component is a reusable confirmation dialog for delete actions across your application. It handles loading states, confirmation, and callbacks with a consistent UI.

## Features

- ✅ Reusable across all tables and components
- ✅ Built-in loading state with spinner animation
- ✅ Displays item information being deleted
- ✅ Confirmation dialog with cancel/delete buttons
- ✅ Error handling support
- ✅ Customizable titles and descriptions

## Import

```jsx
import { DeleteModal } from "../ui";
```

## Basic Usage in a Table Component

```jsx
import { useState } from "react";
import { DeleteModal } from "../ui";
import { StockTable } from "../tables/StockTable";

export const StockPage = () => {
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    item: null,
  });
  const [loading, setLoading] = useState(false);

  const handleDeleteClick = (item) => {
    setDeleteModal({
      isOpen: true,
      item: item,
    });
  };

  const handleConfirmDelete = async (item) => {
    try {
      // Call your API to delete
      await medicineService.delete(item.id);
      // Refresh your data
      fetchMedicines();
      // Close modal
      setDeleteModal({ isOpen: false, item: null });
    } catch (error) {
      console.error("Failed to delete:", error);
      // Show error toast/notification
    }
  };

  return (
    <>
      <StockTable
        medicines={medicines}
        onEdit={handleEdit}
        onDelete={handleDeleteClick}
      />

      <DeleteModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, item: null })}
        onDelete={handleConfirmDelete}
        item={deleteModal.item}
        title="Delete Medicine"
        description="Are you sure you want to delete this medicine? This action cannot be undone."
        entityName="Medicine"
      />
    </>
  );
};
```

## Props

| Prop              | Type          | Required | Default           | Description                                                                |
| ----------------- | ------------- | -------- | ----------------- | -------------------------------------------------------------------------- |
| `isOpen`          | Boolean       | Yes      | -                 | Controls modal visibility                                                  |
| `onClose`         | Function      | Yes      | -                 | Callback when modal closes                                                 |
| `onDelete`        | Function      | Yes      | -                 | Async function called when delete is confirmed. Receives item as parameter |
| `item`            | Object/String | No       | null              | The item being deleted. Displayed in the confirmation area                 |
| `title`           | String        | No       | "Delete Record"   | Modal title                                                                |
| `description`     | String        | No       | "Are you sure..." | Modal description                                                          |
| `entityName`      | String        | No       | "item"            | Display name for the entity type                                           |
| `loading`         | Boolean       | No       | false             | Manual loading state control (optional)                                    |
| `onLoadingChange` | Function      | No       | null              | Callback when loading state changes                                        |

## Advanced Examples

### Example 1: Deleting from a Sales Table

```jsx
const handleDeleteSale = (sale) => {
  setDeleteModal({
    isOpen: true,
    item: sale,
  });
};

const handleConfirmDelete = async (sale) => {
  try {
    await salesService.delete(sale.id);
    setSales(sales.filter((s) => s.id !== sale.id));
  } catch (error) {
    toast.error("Failed to delete sale");
  }
};

// In JSX:
<DeleteModal
  isOpen={deleteModal.isOpen}
  onClose={() => setDeleteModal({ isOpen: false, item: null })}
  onDelete={handleConfirmDelete}
  item={deleteModal.item}
  title="Delete Sale"
  description="This will remove the sale record. Inventory will not be affected."
  entityName="Sale"
/>;
```

### Example 2: Bulk Delete Handler

```jsx
const [selectedItems, setSelectedItems] = useState([]);
const [deleteModal, setDeleteModal] = useState(false);

const handleBulkDelete = async () => {
  for (const item of selectedItems) {
    await service.delete(item.id);
  }
  setSelectedItems([]);
};

<DeleteModal
  isOpen={deleteModal}
  onClose={() => setDeleteModal(false)}
  onDelete={handleBulkDelete}
  item={`${selectedItems.length} items`}
  title="Delete Multiple Items"
  description="Are you sure you want to delete these items?"
  entityName="Items"
/>;
```

### Example 3: With Toast Notifications

```jsx
import { toast } from "sonner";

const handleConfirmDelete = async (item) => {
  try {
    await service.delete(item.id);
    toast.success(`${item.name} deleted successfully`);
    // Refresh data
  } catch (error) {
    toast.error(`Failed to delete ${item.name}`);
  }
};
```

## Styling Customization

The DeleteModal uses standard Tailwind CSS classes. To customize:

- **Background warning color**: Edit the `bg-destructive/10` class in DeleteModal.jsx
- **Button styles**: Modify variant props (`variant="destructive"`, `variant="outline"`)
- **Modal size**: Adjust `sm:max-w-[425px]` in the DialogContent

## Best Practices

1. **Always pass the full item object** - This allows displaying meaningful information
2. **Handle errors gracefully** - Wrap onDelete in try/catch
3. **Close modal after success** - The component calls onClose() automatically
4. **Use consistent entity names** - "Medicine", "Sale", "User", etc.
5. **Provide clear descriptions** - Explain what will happen when deleted
6. **Disable buttons during loading** - Already handled in the component

## Integration Checklist

- [ ] Create state for modal visibility and current item
- [ ] Create handler for delete button clicks
- [ ] Create handler for confirming deletion
- [ ] Add DeleteModal component to your page
- [ ] Update table component to accept onDelete callback
- [ ] Test the delete flow end-to-end
- [ ] Add success/error notifications (optional)
