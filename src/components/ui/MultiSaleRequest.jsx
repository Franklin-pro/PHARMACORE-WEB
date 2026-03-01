import { MultiMedicineRequest } from './MultiMedicineRequest';

// Alias component to keep retail request flow aligned with "multi sale request" naming.
export const MultiSaleRequest = ({ availableMedicines, onSubmit, onCancel }) => {
  return (
    <MultiMedicineRequest
      availableMedicines={availableMedicines}
      onSubmit={onSubmit}
      onCancel={onCancel}
    />
  );
};

export default MultiSaleRequest;
