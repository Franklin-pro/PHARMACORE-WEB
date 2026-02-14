import { useState, useEffect } from 'react';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Alert, AlertDescription } from '../ui/Alert';
import { AlertCircle } from 'lucide-react';
import { useCurrency } from '../../hooks/useCurrency';

export const SaleForm = ({ medicines, onSubmit }) => {
  const { formatCurrency } = useCurrency();
  const [formData, setFormData] = useState({
    medicineId: '',
    quantity: '',
    customerName: '',
  });
  
  const [errors, setErrors] = useState({});
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [maxQuantity, setMaxQuantity] = useState(0);

  // Update selected medicine when medicineId changes
  useEffect(() => {
    if (formData.medicineId) {
      const medicine = medicines.find(m => m.id === formData.medicineId);
      setSelectedMedicine(medicine);
      setMaxQuantity(medicine?.quantity || 0);
      
      // Clear quantity error when medicine changes
      if (errors.quantity) {
        setErrors(prev => ({ ...prev, quantity: '' }));
      }
      
      // Reset quantity if it exceeds new medicine's stock
      if (parseInt(formData.quantity) > (medicine?.quantity || 0)) {
        setFormData(prev => ({ ...prev, quantity: '' }));
      }
    } else {
      setSelectedMedicine(null);
      setMaxQuantity(0);
    }
  }, [formData.medicineId, medicines]);

  // Validate form
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.medicineId) {
      newErrors.medicineId = 'Please select a medicine';
    }
    
    if (!formData.quantity) {
      newErrors.quantity = 'Quantity is required';
    } else if (isNaN(formData.quantity) || parseInt(formData.quantity) <= 0) {
      newErrors.quantity = 'Quantity must be a positive number';
    } else if (parseInt(formData.quantity) > maxQuantity) {
      newErrors.quantity = `Only ${maxQuantity} units available in stock`;
    }
    
    return newErrors;
  };

  const handleQuantityChange = (e) => {
    const value = e.target.value;
    
    // Allow empty string or numbers
    if (value === '' || /^\d*$/.test(value)) {
      setFormData({ ...formData, quantity: value });
      
      // Clear error when user types
      if (errors.quantity) {
        setErrors(prev => ({ ...prev, quantity: '' }));
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    // Additional check for stock
    const selectedMed = medicines.find(m => m.id === formData.medicineId);
    const requestedQuantity = parseInt(formData.quantity);
    
    if (selectedMed && requestedQuantity > selectedMed.quantity) {
      setErrors({ 
        quantity: `Cannot sell ${requestedQuantity} units. Only ${selectedMed.quantity} available.` 
      });
      return;
    }
    
    setErrors({});
    onSubmit(formData);
    setFormData({ medicineId: '', quantity: '', customerName: '' });
    setSelectedMedicine(null);
  };

  // Get low stock medicines (less than 10)
  const lowStockMedicines = medicines.filter(med => med.quantity > 0 && med.quantity < 10);

  return (
    <Card>
      <CardHeader>
        <CardTitle>New Sale</CardTitle>
        <p className="text-sm text-muted-foreground">
          Select medicine and quantity to complete sale
        </p>
      </CardHeader>
      <CardContent>
        {lowStockMedicines.length > 0 && (
          <Alert variant="warning" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <span className="font-semibold">Low Stock Alert:</span> {lowStockMedicines.length} 
              {lowStockMedicines.length === 1 ? ' medicine' : ' medicines'} have less than 10 units
            </AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Medicine *
            </label>
            <select
              className={`flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm ${
                errors.medicineId ? 'border-red-500' : 'border-input'
              }`}
              value={formData.medicineId}
              onChange={(e) => setFormData({ ...formData, medicineId: e.target.value })}
              required
            >
              <option value="">Select medicine</option>
              {medicines
                .filter(med => med.quantity > 0) // Only show medicines with stock
                .sort((a, b) => a.name.localeCompare(b.name)) // Sort alphabetically
                .map((med) => {
                  const isLowStock = med.quantity < 10;
                  const isOutOfStock = med.quantity === 0;
                  
                  return (
                    <option 
                      key={med.id} 
                      value={med.id}
                      disabled={isOutOfStock}
                      className={isLowStock ? 'text-orange-600' : ''}
                    >
                      {med.name} 
                      {med.generic_name && ` (${med.generic_name})`}
                      {med.unit && ` - ${med.unit}`}
                      {` - ${formatCurrency(med.selling_price || 0)}`}
                      {` - Stock: ${med.quantity}`}
                      {isLowStock && ' ⚠️'}
                      {isOutOfStock && ' (Out of Stock)'}
                    </option>
                  );
                })}
            </select>
            {errors.medicineId && (
              <p className="text-red-500 text-sm mt-1">{errors.medicineId}</p>
            )}
          </div>

          {selectedMedicine && (
            <div className="p-3 bg-green-50 rounded-md border border-green-200">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Selected Medicine:</span>
                <span className="text-sm font-semibold">{selectedMedicine.name}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Price:</span>
                  <span className="ml-2 font-medium">
                    {formatCurrency(selectedMedicine.selling_price || 0)}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Available Stock:</span>
                  <span className={`ml-2 font-medium ${
                    selectedMedicine.quantity < 10 ? 'text-orange-600' : 'text-green-600'
                  }`}>
                    {selectedMedicine.quantity} {selectedMedicine.unit || 'units'}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="text-muted-foreground">Total Value:</span>
                  <span className="ml-2 font-bold text-lg">
                    {formatCurrency((selectedMedicine.selling_price || 0) * selectedMedicine.quantity)}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium">Quantity *</label>
              {maxQuantity > 0 && (
                <span className="text-xs text-muted-foreground">
                  Max: {maxQuantity} units
                </span>
              )}
            </div>
            <Input
              type="number"
              min="1"
              max={maxQuantity}
              value={formData.quantity}
              onChange={handleQuantityChange}
              className={errors.quantity ? 'border-red-500' : ''}
              required
              placeholder={`Enter quantity (1-${maxQuantity})`}
            />
            {errors.quantity && (
              <p className="text-red-500 text-sm mt-1">{errors.quantity}</p>
            )}
            {formData.quantity && selectedMedicine && !errors.quantity && (
              <div className="mt-2 p-2 bg-green-50 rounded border border-green-200">
                <div className="flex justify-between text-sm">
                  <span>Subtotal:</span>
                  <span className="font-semibold">
                    {formatCurrency((selectedMedicine.selling_price || 0) * parseInt(formData.quantity))}
                  </span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span>Remaining Stock:</span>
                  <span className={`font-semibold ${
                    (selectedMedicine.quantity - parseInt(formData.quantity)) < 10 
                      ? 'text-orange-600' 
                      : 'text-green-600'
                  }`}>
                    {selectedMedicine.quantity - parseInt(formData.quantity)} units
                  </span>
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Customer Name (Optional)
            </label>
            <Input
              type="text"
              value={formData.customerName}
              onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
              placeholder="Enter customer name for receipt"
            />
          </div>

          <div className="pt-4">
            <Button 
              type="submit" 
              className="w-full"
              disabled={!formData.medicineId || !formData.quantity}
            >
              Complete Sale
            </Button>
            <p className="text-xs text-center text-muted-foreground mt-2">
              {formData.medicineId && formData.quantity && !errors.quantity 
                ? `Total: ${formatCurrency((selectedMedicine?.selling_price || 0) * parseInt(formData.quantity))}`
                : 'Fill all required fields to complete sale'}
            </p>
          </div>
        </form>

        {/* Quick Actions */}
        {medicines.filter(m => m.quantity > 0).length > 0 && (
          <div className="mt-6 pt-4 border-t">
            <h4 className="text-sm font-medium mb-2">Quick Select</h4>
            <div className="flex flex-wrap gap-2">
              {medicines
                .filter(m => m.quantity > 0)
                .slice(0, 5) // Show only 5 for quick access
                .map(med => (
                  <Button
                    key={med.id}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setFormData(prev => ({ 
                        ...prev, 
                        medicineId: med.id,
                        quantity: '1'
                      }));
                    }}
                    className="text-xs"
                  >
                    {med.name.split(' ')[0]} ({med.quantity})
                  </Button>
                ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};