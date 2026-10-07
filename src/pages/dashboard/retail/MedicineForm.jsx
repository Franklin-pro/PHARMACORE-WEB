import React, { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/select';
import { retailsService } from '../../../services/retails.service';
import { useAuth } from '../../../hooks/useAuth';
import { hasPermission } from '../../../utils/permissions';

const MedicineForm = ({ medicine, onClose, onSuccess }) => {
  const { user } = useAuth();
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
    manufacture_date: '',
    expiry_date: '',
    batch_number: ''
  });
  const [loading, setLoading] = useState(false);
  const isEditing = Boolean(medicine?.id);
  const canSubmit = isEditing
    ? hasPermission(user, 'medicine.edit')
    : hasPermission(user, 'medicine.add') && hasPermission(user, 'inventory.receive');

  const MEDICINE_CATEGORIES = [
  'Analgesics (Pain Relievers)',
  'Antibiotics',
  'Antimalarials',
  'Antivirals',
  'Antifungals',
  'Antihistamines',
  'Anti-inflammatory',
  'Antipyretics (Fever)',
  'Antidiabetics',
  'Antihypertensives',
  'Cardiovascular',
  'Respiratory',
  'Gastrointestinal',
  'Neurological',
  'Psychiatric',
  'Endocrine',
  'Dermatological',
  'Ophthalmic (Eye)',
  'Otic (Ear)',
  'Urological',
  'Gynecological',
  'Pediatric',
  'Geriatric',
  'Oncology',
  'Immunological',
  'Vaccines'
];

const MEDICINE_UNITS = [
  'tablet',
  'capsule',
  'bottle',
  'vial',
  'sachet',
  'ml',
  'tube',
  'strip',
  'box'
];

  useEffect(() => {
    if (!medicine) return;

    const stock = medicine.RetailStocks?.[0] || {};

    setFormData({
      name: medicine.name || '',
      wholesale_name: medicine.wholesale_name || '',
      generic_name: medicine.generic_name || '',
      manufacturer: medicine.manufacturer || '',
      category: medicine.category || '',
      unit: medicine.unit || '',
      description: medicine.description || '',
      quantity: stock.quantity?.toString() || '',
      purchase_price: stock.purchase_price?.toString() || '',
      selling_price: (medicine.selling_price || stock.selling_price || '').toString(),
      manufacture_date: stock.manufacture_date || '',
      expiry_date: stock.expiry_date || '',
      batch_number: stock.batch_number || '',
    });
  }, [medicine]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;

    if (
      formData.expiry_date &&
      formData.manufacture_date &&
      new Date(formData.expiry_date) <= new Date(formData.manufacture_date)
    ) {
      alert('Expiry date must be after manufacture date');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: formData.name,
        wholesaleName: formData.wholesale_name,
        wholesale_name: formData.wholesale_name,
        generic_name: formData.generic_name,
        manufacturer: formData.manufacturer,
        category: formData.category,
        unit: formData.unit,
        description: formData.description,
        manufacture_date: formData.manufacture_date,
        expiry_date: formData.expiry_date,
        batch_number: formData.batch_number,
      };

      if (formData.quantity !== '') {
        payload.quantity = parseFloat(formData.quantity);
      }
      if (formData.purchase_price !== '') {
        payload.purchase_price = parseFloat(formData.purchase_price);
      }
      if (formData.selling_price !== '') {
        payload.selling_price = parseFloat(formData.selling_price);
      }
      
      if (isEditing) {
        await retailsService.updateMedicine(medicine.id, payload);
      } else {
        await retailsService.createMedicine(payload);
      }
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
          <CardTitle>{isEditing ? 'Edit Medicine' : 'Add New Medicine'}</CardTitle>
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
                <Select
                  name="category"
                  value={formData.category}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                  required
                >
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {MEDICINE_CATEGORIES.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="unit">Unit *</Label>
                <Select
                  name="unit"
                  value={formData.unit}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, unit: value }))}
                  required
                >
                  <SelectTrigger id="unit">
                    <SelectValue placeholder="Select unit" />
                  </SelectTrigger>
                  <SelectContent>
                    {MEDICINE_UNITS.map((unit) => (
                      <SelectItem key={unit} value={unit}>
                        {unit}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                  required={!isEditing}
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
                  required={!isEditing}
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
                  required={!isEditing}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="manufacture_date">Manufacture Date *</Label>
                <Input
                  id="manufacture_date"
                  name="manufacture_date"
                  type="date"
                  value={formData.manufacture_date}
                  onChange={handleChange}
                  required={!isEditing}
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
                  required={!isEditing}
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
                {loading
                  ? (isEditing ? 'Updating...' : 'Creating...')
                  : (isEditing ? 'Update Medicine' : 'Add Medicine')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default MedicineForm;
