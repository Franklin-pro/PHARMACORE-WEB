/**
 * EXAMPLE: Complete Integration of DeleteModal with a Table
 * 
 * This example shows how to properly integrate the DeleteModal component
 * with your table components. Copy this pattern to your existing pages.
 */

import { useState, useEffect } from 'react';
import { DeleteModal } from '../ui';
import { StockTable } from '../tables/StockTable';
import { toast } from 'sonner'; // or your notification library
import * as medicineService from '../../services/medicine.service';

export const StockPageWithDeleteExample = () => {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Delete modal state
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    item: null
  });

  // Fetch medicines on mount
  useEffect(() => {
    fetchMedicines();
  }, []);

  const fetchMedicines = async () => {
    try {
      setLoading(true);
      const data = await medicineService.getAllMedicines();
      setMedicines(data);
    } catch (error) {
      toast.error('Failed to fetch medicines');
    } finally {
      setLoading(false);
    }
  };

  // Handle delete button click - opens modal
  const handleDeleteClick = (medicine) => {
    setDeleteModal({
      isOpen: true,
      item: medicine
    });
  };

  // Handle delete confirmation - actually deletes the item
  const handleConfirmDelete = async (medicine) => {
    try {
      await medicineService.deleteMedicine(medicine.id);
      
      // Remove from local state
      setMedicines(medicines.filter(m => m.id !== medicine.id));
      
      // Show success message
      toast.success(`${medicine.name} deleted successfully`);
      
      // Modal will close automatically via onClose callback
      setDeleteModal({ isOpen: false, item: null });
    } catch (error) {
      console.error('Delete error:', error);
      toast.error(`Failed to delete ${medicine.name}`);
      // Keep modal open so user can retry
    }
  };

  const handleCloseModal = () => {
    setDeleteModal({ isOpen: false, item: null });
  };

  return (
    <div className="space-y-4">
      {/* Your table component */}
      <StockTable
        medicines={medicines}
        onEdit={(medicine) => {
          // Handle edit
        }}
        onDelete={handleDeleteClick}
        showActions={true}
      />

      {/* Delete confirmation modal */}
      <DeleteModal
        isOpen={deleteModal.isOpen}
        onClose={handleCloseModal}
        onDelete={handleConfirmDelete}
        item={deleteModal.item}
        title="Delete Medicine"
        description="Are you sure you want to delete this medicine? This action cannot be undone. Any related transactions will remain in your records."
        entityName="Medicine"
      />
    </div>
  );
};

export default StockPageWithDeleteExample;
