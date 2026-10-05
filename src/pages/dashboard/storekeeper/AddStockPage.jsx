import { useState } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Textarea } from '../../../components/ui/textarea';
import { Package, Plus, ArrowRight, ArrowLeft, Check } from 'lucide-react';
import { toast } from 'sonner';
import useAuthStore from '../../../store/auth.store';
import { storekeeperService } from '../../../services/storekeeper.service';
import { formatCurrency } from '../../../utils/currency';

export const AddStockPage = () => {
  const tenantId = useAuthStore((state) => state.tenantId);
  const [submitting, setSubmitting] = useState(false);
  const [batchCounter, setBatchCounter] = useState(1);
  const [currentStep, setCurrentStep] = useState(1);
  const [showCustomCategory, setShowCustomCategory] = useState(false);
  const [showCustomUnit, setShowCustomUnit] = useState(false);
  
  // Predefined medicine categories
  const medicineCategories = [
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
  
  // Predefined units
  const medicineUnits = [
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
  
  const [formData, setFormData] = useState({
    name: '',
    generic_name: '',
    manufacturer: '',
    category: '',
    unit: '',
    description: '',
    batch_number: 'BATCH-01',
    quantity: '',
    purchase_price: '',
    selling_price: '',
    manufacture_date: '',
    expiry_date: '',
    supplier_name: '',
    supplier_phone: '',
    supplier_address: '',
    supplier_email: ''
  });

  const steps = [
    { number: 1, title: 'Medicine Info', description: 'Basic details' },
    { number: 2, title: 'Stock Details', description: 'Pricing & quantity' },
    { number: 3, title: 'Supplier Info', description: 'Supplier details' }
  ];

  // Build the request body in the nested format expected by the API
  const buildRequestBody = () => {
    const requestBody = {
      tenantId: tenantId,
      medicine: {
        brandName: formData.name,
        genericName: formData.generic_name,
        manufacturer: formData.manufacturer,
        category: formData.category,
        unit: formData.unit,
        description: formData.description
      },
      stock: {
        batchNumber: formData.batch_number,
        quantity: parseInt(formData.quantity) || 0,
        purchasePrice: formData.purchase_price,
        sellingPrice: formData.selling_price,
        manufactureDate: formData.manufacture_date,
        expiryDate: formData.expiry_date,
        supplierName: formData.supplier_name,
        supplierPhone: formData.supplier_phone,
        supplierEmail: formData.supplier_email,
        supplierAddress: formData.supplier_address
      }
    };
    
    // Log the request body for debugging
    console.log('Submitting request body:', JSON.stringify(requestBody, null, 2));
    
    return requestBody;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate required fields - ALL FIELDS REQUIRED NOW
    if (!formData.name) {
      toast.error('Medicine name is required');
      setCurrentStep(1);
      return;
    }
    if (!formData.category) {
      toast.error('Please select a category');
      setCurrentStep(1);
      return;
    }
    if (!formData.unit) {
      toast.error('Please select a unit');
      setCurrentStep(1);
      return;
    }
    if (!formData.quantity) {
      toast.error('Quantity is required');
      setCurrentStep(2);
      return;
    }
    if (!formData.purchase_price) {
      toast.error('Purchase price is required');
      setCurrentStep(2);
      return;
    }
    if (!formData.selling_price) {
      toast.error('Selling price is required');
      setCurrentStep(2);
      return;
    }
    if (!formData.manufacture_date) {
      toast.error('Manufacture date is required');
      setCurrentStep(2);
      return;
    }
    if (!formData.expiry_date) {
      toast.error('Expiry date is required');
      setCurrentStep(2);
      return;
    }
    // Supplier fields are now required
    if (!formData.supplier_name) {
      toast.error('Supplier name is required');
      setCurrentStep(3);
      return;
    }
    if (!formData.supplier_phone) {
      toast.error('Supplier phone is required');
      setCurrentStep(3);
      return;
    }
    if (!formData.supplier_email) {
      toast.error('Supplier email is required');
      setCurrentStep(3);
      return;
    }
    if (!formData.supplier_address) {
      toast.error('Supplier address is required');
      setCurrentStep(3);
      return;
    }
    
    setSubmitting(true);
    try {
      const requestBody = buildRequestBody();
      const response = await storekeeperService.recordMedicine(requestBody);
      
      console.log('API Response:', response);
      
      toast.success('Medicine and stock added successfully');
      
      const nextCounter = batchCounter + 1;
      setBatchCounter(nextCounter);
      
      resetForm(nextCounter);
      setCurrentStep(1);
    } catch (error) {
      console.error('Error:', error);
      const errorMsg = error.response?.data?.error || 
                       error.response?.data?.message ||
                       error.message ||
                       'Failed to add medicine and stock';
      toast.error(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCategoryChange = (value) => {
    if (value === 'custom') {
      setShowCustomCategory(true);
      setFormData({...formData, category: ''});
    } else {
      setShowCustomCategory(false);
      setFormData({...formData, category: value});
    }
  };

  const handleUnitChange = (value) => {
    if (value === 'custom') {
      setShowCustomUnit(true);
      setFormData({...formData, unit: ''});
    } else {
      setShowCustomUnit(false);
      setFormData({...formData, unit: value});
    }
  };

  const resetForm = (nextCounter = batchCounter) => {
    const batchNumber = `BATCH-${String(nextCounter).padStart(2, '0')}`;
    
    setFormData({
      name: '',
      generic_name: '',
      manufacturer: '',
      category: '',
      unit: '',
      description: '',
      batch_number: batchNumber,
      quantity: '',
      purchase_price: '',
      selling_price: '',
      manufacture_date: '',
      expiry_date: '',
      supplier_name: '',
      supplier_phone: '',
      supplier_address: '',
      supplier_email: ''
    });
    
    setShowCustomCategory(false);
    setShowCustomUnit(false);
  };

  const nextStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const validateStep = () => {
    if (currentStep === 1) {
      if (!formData.name) {
        toast.error('Medicine name is required');
        return false;
      }
      if (!formData.category) {
        toast.error('Please select a category');
        return false;
      }
      if (!formData.unit) {
        toast.error('Please select a unit');
        return false;
      }
      return true;
    }
    
    if (currentStep === 2) {
      if (!formData.quantity) {
        toast.error('Quantity is required');
        return false;
      }
      if (!formData.purchase_price) {
        toast.error('Purchase price is required');
        return false;
      }
      if (!formData.selling_price) {
        toast.error('Selling price is required');
        return false;
      }
      if (!formData.manufacture_date) {
        toast.error('Manufacture date is required');
        return false;
      }
      if (!formData.expiry_date) {
        toast.error('Expiry date is required');
        return false;
      }
      if (new Date(formData.expiry_date) <= new Date(formData.manufacture_date)) {
        toast.error('Expiry date must be after manufacture date');
        return false;
      }
      return true;
    }
    
    if (currentStep === 3) {
      if (!formData.supplier_name) {
        toast.error('Supplier name is required');
        return false;
      }
      if (!formData.supplier_phone) {
        toast.error('Supplier phone is required');
        return false;
      }
      if (!formData.supplier_email) {
        toast.error('Supplier email is required');
        return false;
      }
      if (!formData.supplier_address) {
        toast.error('Supplier address is required');
        return false;
      }
      return true;
    }
    
    return true;
  };

  const handleNext = () => {
    if (validateStep()) {
      nextStep();
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Package className="h-8 w-8" />
          <h1 className="text-3xl font-bold">Add Medicine & Stock</h1>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          {steps.map((step, index) => (
            <div key={step.number} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors ${
                    currentStep > step.number
                      ? 'bg-green-500 text-white'
                      : currentStep === step.number
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {currentStep > step.number ? <Check className="h-5 w-5" /> : step.number}
                </div>
                <div className="text-center mt-2">
                  <div className={`text-sm font-medium ${
                    currentStep >= step.number ? 'text-gray-900' : 'text-gray-500'
                  }`}>
                    {step.title}
                  </div>
                  <div className="text-xs text-gray-500">{step.description}</div>
                </div>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`h-1 flex-1 mx-2 transition-colors ${
                    currentStep > step.number ? 'bg-green-500' : 'bg-gray-200'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              Step {currentStep}: {steps[currentStep - 1].title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Step 1: Medicine Information */}
              {currentStep === 1 && (
                <div className="space-y-4">
                  <div>
                    <Label>Medicine Name *</Label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="e.g., Paracetamol"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Generic Name</Label>
                      <Input
                        value={formData.generic_name}
                        onChange={(e) => setFormData({...formData, generic_name: e.target.value})}
                        placeholder="e.g., Acetaminophen"
                      />
                    </div>
                    <div>
                      <Label>Manufacturer</Label>
                      <Input
                        value={formData.manufacturer}
                        onChange={(e) => setFormData({...formData, manufacturer: e.target.value})}
                        placeholder="e.g., Pfizer"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Category *</Label>
                      {showCustomCategory ? (
                        <div className="space-y-2">
                          <Input
                            value={formData.category}
                            onChange={(e) => setFormData({...formData, category: e.target.value})}
                            placeholder="Enter custom category"
                            autoFocus
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setShowCustomCategory(false);
                              setFormData({...formData, category: ''});
                            }}
                            className="text-xs"
                          >
                            ← Back to list
                          </Button>
                        </div>
                      ) : (
                        <Select
                          value={formData.category}
                          onValueChange={handleCategoryChange}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            {medicineCategories.map((cat) => (
                              <SelectItem key={cat} value={cat}>
                                {cat}
                              </SelectItem>
                            ))}
                            <SelectItem value="custom" className="text-blue-600 font-medium">
                              + Add Custom Category
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                    <div>
                      <Label>Unit *</Label>
                      {showCustomUnit ? (
                        <div className="space-y-2">
                          <Input
                            value={formData.unit}
                            onChange={(e) => setFormData({...formData, unit: e.target.value})}
                            placeholder="Enter custom unit"
                            autoFocus
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setShowCustomUnit(false);
                              setFormData({...formData, unit: ''});
                            }}
                            className="text-xs"
                          >
                            ← Back to list
                          </Button>
                        </div>
                      ) : (
                        <Select
                          value={formData.unit}
                          onValueChange={handleUnitChange}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select unit" />
                          </SelectTrigger>
                          <SelectContent>
                            {medicineUnits.map((unit) => (
                              <SelectItem key={unit} value={unit}>
                                {unit}
                              </SelectItem>
                            ))}
                            <SelectItem value="custom" className="text-blue-600 font-medium">
                              + Add Custom Unit
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                  </div>

                  <div>
                    <Label>Description</Label>
                    <Textarea
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      placeholder="Additional information about the medicine"
                      rows={3}
                    />
                  </div>
                </div>
              )}

              {/* Step 2: Stock Information */}
              {currentStep === 2 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Batch Number</Label>
                      <Input
                        value={formData.batch_number}
                        readOnly
                        className="bg-gray-50 dark:bg-gray-900"
                      />
                      <p className="text-xs text-gray-500 mt-1">Auto-generated sequentially</p>
                    </div>
                    <div>
                      <Label>Quantity *</Label>
                      <Input
                        type="number"
                        value={formData.quantity}
                        onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                        placeholder="Enter quantity"
                        min="1"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Purchase Price *</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={formData.purchase_price}
                        onChange={(e) => setFormData({...formData, purchase_price: e.target.value})}
                        placeholder="0.00"
                        min="0"
                        required
                      />
                    </div>
                    <div>
                      <Label>Selling Price *</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={formData.selling_price}
                        onChange={(e) => setFormData({...formData, selling_price: e.target.value})}
                        placeholder="0.00"
                        min="0"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Manufacture Date *</Label>
                      <Input
                        type="date"
                        value={formData.manufacture_date}
                        onChange={(e) => setFormData({...formData, manufacture_date: e.target.value})}
                        required
                      />
                    </div>
                    <div>
                      <Label>Expiry Date *</Label>
                      <Input
                        type="date"
                        value={formData.expiry_date}
                        onChange={(e) => setFormData({...formData, expiry_date: e.target.value})}
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Supplier Information - ALL FIELDS REQUIRED NOW */}
              {currentStep === 3 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Supplier Name *</Label>
                      <Input
                        value={formData.supplier_name}
                        onChange={(e) => setFormData({...formData, supplier_name: e.target.value})}
                        placeholder="Supplier name"
                        required
                      />
                    </div>
                    <div>
                      <Label>Supplier Phone *</Label>
                      <Input
                        value={formData.supplier_phone}
                        onChange={(e) => setFormData({...formData, supplier_phone: e.target.value})}
                        placeholder="Contact number"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Supplier Email *</Label>
                      <Input
                        type="email"
                        value={formData.supplier_email}
                        onChange={(e) => setFormData({...formData, supplier_email: e.target.value})}
                        placeholder="supplier@example.com"
                        required
                      />
                    </div>
                    <div>
                      <Label>Supplier Address *</Label>
                      <Input
                        value={formData.supplier_address}
                        onChange={(e) => setFormData({...formData, supplier_address: e.target.value})}
                        placeholder="Address"
                        required
                      />
                    </div>
                  </div>

                  {/* Summary Card */}
                  <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                    <h3 className="font-semibold mb-3">Summary</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Medicine:</span>
                        <span className="font-medium">{formData.name || '-'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Generic Name:</span>
                        <span>{formData.generic_name || '-'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Manufacturer:</span>
                        <span>{formData.manufacturer || '-'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Category:</span>
                        <span>{formData.category || '-'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Unit:</span>
                        <span>{formData.unit || '-'}</span>
                      </div>
                      <div className="border-t my-2"></div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Batch Number:</span>
                        <span>{formData.batch_number}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Quantity:</span>
                        <span>{formData.quantity || '0'} units</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Purchase Price:</span>
                        <span>{formatCurrency(formData.purchase_price || '0')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Selling Price:</span>
                        <span>{formatCurrency(formData.selling_price || '0')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Manufacture Date:</span>
                        <span>{formData.manufacture_date || '-'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Expiry Date:</span>
                        <span>{formData.expiry_date || '-'}</span>
                      </div>
                      <div className="border-t my-2"></div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Supplier Name:</span>
                        <span className="font-medium">{formData.supplier_name || '-'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Supplier Phone:</span>
                        <span>{formData.supplier_phone || '-'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Supplier Email:</span>
                        <span>{formData.supplier_email || '-'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Supplier Address:</span>
                        <span>{formData.supplier_address || '-'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex gap-4 pt-4">
                {currentStep > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={prevStep}
                    disabled={submitting}
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Previous
                  </Button>
                )}
                
                {currentStep < steps.length ? (
                  <Button
                    type="button"
                    onClick={handleNext}
                    className="flex-1"
                    disabled={submitting}
                  >
                    Next
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="flex-1"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    {submitting ? 'Adding...' : 'Add Medicine & Stock'}
                  </Button>
                )}
                
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    resetForm();
                    setCurrentStep(1);
                  }}
                  disabled={submitting}
                >
                  Reset
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};