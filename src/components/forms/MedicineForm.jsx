// components/MedicineForm.jsx
import { useState, useEffect } from 'react';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Loader2 } from 'lucide-react';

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
  'Vaccines',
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
  'box',
];

export const MedicineForm = ({ medicine, onSubmit, onCancel, isLoading = false }) => {
  const [formData, setFormData] = useState({
    name: '',
    generic_name: '',
    manufacturer: '',
    category: '',
    unit: '',
    description: '',
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (medicine) {
      setFormData({
        name: medicine.name || '',
        generic_name: medicine.generic_name || '',
        manufacturer: medicine.manufacturer || '',
        category: medicine.category || '',
        unit: medicine.unit || '',
        description: medicine.description || '',
      });
    }
  }, [medicine]);

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) newErrors.name = 'Medicine name is required';
    if (!formData.generic_name.trim()) newErrors.generic_name = 'Generic name is required';
    if (!formData.manufacturer.trim()) newErrors.manufacturer = 'Manufacturer is required';
    if (!formData.category.trim()) newErrors.category = 'Category is required';
    if (!formData.unit.trim()) newErrors.unit = 'Unit is required';
    
    // Validate name length
    if (formData.name.length > 100) newErrors.name = 'Name must be less than 100 characters';
    
    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    setErrors({});
    onSubmit(formData);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{medicine ? 'Edit Medicine' : 'Add New Medicine'}</CardTitle>
        <p className="text-sm text-muted-foreground">
          Fields marked with * are required
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Medicine Name *
              </label>
              <Input
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                required
                placeholder="e.g., Paracetamol 500mg"
                disabled={isLoading}
                className={errors.name ? 'border-red-500' : ''}
              />
              {errors.name && (
                <p className="text-red-500 text-sm mt-1">{errors.name}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Generic Name *
              </label>
              <Input
                value={formData.generic_name}
                onChange={(e) => handleChange('generic_name', e.target.value)}
                required
                placeholder="e.g., Acetaminophen"
                disabled={isLoading}
                className={errors.generic_name ? 'border-red-500' : ''}
              />
              {errors.generic_name && (
                <p className="text-red-500 text-sm mt-1">{errors.generic_name}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Manufacturer *
              </label>
              <Input
                value={formData.manufacturer}
                onChange={(e) => handleChange('manufacturer', e.target.value)}
                required
                placeholder="e.g., ABC Pharmaceuticals"
                disabled={isLoading}
                className={errors.manufacturer ? 'border-red-500' : ''}
              />
              {errors.manufacturer && (
                <p className="text-red-500 text-sm mt-1">{errors.manufacturer}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Category *
              </label>
              <Select
                value={formData.category}
                onValueChange={(value) => handleChange('category', value)}
                disabled={isLoading}
              >
                <SelectTrigger className={errors.category ? 'border-red-500' : ''}>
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
              {errors.category && (
                <p className="text-red-500 text-sm mt-1">{errors.category}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Unit *
              </label>
              <Select
                value={formData.unit}
                onValueChange={(value) => handleChange('unit', value)}
                disabled={isLoading}
              >
                <SelectTrigger className={errors.unit ? 'border-red-500' : ''}>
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
              {errors.unit && (
                <p className="text-red-500 text-sm mt-1">{errors.unit}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Description (Optional)
            </label>
            <textarea
              className={`flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ${
                errors.description ? 'border-red-500' : ''
              }`}
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Enter any additional information, dosage instructions, or notes"
              disabled={isLoading}
              maxLength={500}
            />
            <p className="text-xs text-muted-foreground mt-1">
              {formData.description.length}/500 characters
            </p>
          </div>

          <div className="flex gap-2 pt-4">
            <Button 
              type="submit" 
              className="flex-1"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {medicine ? 'Updating...' : 'Creating...'}
                </>
              ) : (
                `${medicine ? 'Update' : 'Create'} Medicine`
              )}
            </Button>
            {onCancel && (
              <Button 
                type="button" 
                variant="outline" 
                onClick={onCancel}
                disabled={isLoading}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
