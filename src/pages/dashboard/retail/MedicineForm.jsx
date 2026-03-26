import React, { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { retailsService } from '../../../services/retails.service';

const MedicineForm = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    wholesale_name: '',
    generic_name: '',
    manufacturer: '',
    category: '',
    unit: '',
    description: '',
    quantity: '',
    purchase_price: '',
    selling_price: '',
    expiry_date: '',
    batch_number: ''
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Convert numeric fields
      const payload = {
        ...formData,
        wholesaleName: formData.wholesale_name,
        quantity: parseFloat(formData.quantity),
        purchase_price: parseFloat(formData.purchase_price),
        selling_price: parseFloat(formData.selling_price)
      };
      
      await retailsService.createMedicine(payload);
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error creating medicine:', error);
      alert(error.response?.data?.error || 'Failed to create medicine');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle>Add New Medicine</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Required Fields */}
              <div className="space-y-2">
                <Label htmlFor="name">Medicine Name *</Label>
                <Input
                  id="name"
                  name="name"
                  placeholder="Brand name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="generic_name">Generic Name</Label>
                <Input
                  id="generic_name"
                  name="generic_name"
                  placeholder="Generic/chemical name"
                  value={formData.generic_name}
                  onChange={handleChange}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="wholesale_name">Wholesale Name</Label>
                <Input
                  id="wholesale_name"
                  name="wholesale_name"
                  placeholder="Name used in wholesale"
                  value={formData.wholesale_name}
                  onChange={handleChange}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="manufacturer">Manufacturer</Label>
                <Input
                  id="manufacturer"
                  name="manufacturer"
                  placeholder="Manufacturer company"
                  value={formData.manufacturer}
                  onChange={handleChange}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Input
                  id="category"
                  name="category"
                  placeholder="Category (e.g., Antibiotic, Analgesic)"
                  value={formData.category}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="unit">Unit *</Label>
                <Input
                  id="unit"
                  name="unit"
                  placeholder="Unit (e.g., tablets, ml, bottle)"
                  value={formData.unit}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity *</Label>
                <Input
                  id="quantity"
                  name="quantity"
                  type="number"
                  min="1"
                  step="1"
                  placeholder="Initial stock quantity"
                  value={formData.quantity}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="purchase_price">Purchase Price *</Label>
                <Input
                  id="purchase_price"
                  name="purchase_price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="Cost price per unit"
                  value={formData.purchase_price}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="selling_price">Selling Price *</Label>
                <Input
                  id="selling_price"
                  name="selling_price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="Selling price per unit"
                  value={formData.selling_price}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="expiry_date">Expiry Date *</Label>
                <Input
                  id="expiry_date"
                  name="expiry_date"
                  type="date"
                  value={formData.expiry_date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="batch_number">Batch Number</Label>
                <Input
                  id="batch_number"
                  name="batch_number"
                  placeholder="Leave empty for auto-generated"
                  value={formData.batch_number}
                  onChange={handleChange}
                />
                <p className="text-xs text-gray-500">
                  If empty, will be auto-generated as BATCH-{Date.now()}
                </p>
              </div>
            </div>

            {/* Description - Full width */}
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                name="description"
                placeholder="Additional details about the medicine"
                className="w-full p-2 border rounded-md min-h-[80px]"
                value={formData.description}
                onChange={handleChange}
              />
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-2 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={loading}
              >
                {loading ? 'Creating...' : 'Add Medicine'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default MedicineForm;
