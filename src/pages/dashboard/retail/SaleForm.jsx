import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Textarea } from '../../../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Badge } from '../../../components/ui/badge';
import { Plus, Minus, X, ShoppingCart, Calendar, User, Phone, CreditCard, FileText, Building } from 'lucide-react';
import { retailsService } from '../../../services/retails.service';
import { formatCurrency as formatCurrencyAmount } from '../../../utils/currency';

// Common insurance companies in Rwanda
const RWANDA_INSURANCE_COMPANIES = [
  { id: 'rssb', name: 'RSSB (Rwanda Social Security Board)' },
  { id: 'mmi', name: 'MMI (Millennium Medical Insurance)' },
  { id: 'radi', name: 'RADI (Rwanda Allied Insurance)' },
  { id: 'soras', name: 'SORAS Insurance' },
  { id: 'prime', name: 'Prime Insurance' },
  { id: 'sonarwa', name: 'SONARWA General Insurance' },
  { id: 'uap', name: 'UAP Insurance Rwanda' },
  { id: 'sanlam', name: 'Sanlam Rwanda' },
  { id: 'radi_life', name: 'RADI Life Assurance' },
  { id: 'other', name: 'Other (Type manually)' }
];

const SaleForm = ({ medicines, currency, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    customer_name: '',
    customer_phone: '',
    payment_method: 'CASH',
    discount: '',
    insurance_company: '',
    insurance_number: '',
    insurance_coverage_percentage: '',
    insurance_claim_number: '',
    notes: ''
  });

  const [items, setItems] = useState([]);
  const [selectedMedicine, setSelectedMedicine] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [customPrice, setCustomPrice] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [customInsurance, setCustomInsurance] = useState('');

  // Generate initial invoice number
  useEffect(() => {
    const generateInvoiceNumber = () => {
      const today = new Date();
      const dateStr = today.toISOString().split('T')[0].replace(/-/g, '');
      const random = Math.floor(Math.random() * 9000) + 1000;
      return `INV-${dateStr}-${random}`;
    };
    
    setInvoiceNumber(generateInvoiceNumber());
  }, []);

  // Filter medicines that have stock
  const availableMedicines = medicines.filter(med => {
    const stock = med.quantity || (med.RetailStocks?.[0]?.quantity || 0);
    return med.has_stock && stock > 0;
  });

  // Calculate all totals
  const calculateTotals = () => {
    let subtotal = 0;
    items.forEach(item => {
      subtotal += (item.unit_price || 0) * item.quantity;
    });
  
    const discountAmount = parseFloat(formData.discount) || 0;
    const subtotalAfterDiscount = Math.max(0, subtotal - discountAmount);
  
    let insuranceAmount = 0;
    let customerAmount = subtotalAfterDiscount;
    
    if (formData.payment_method === 'INSURANCE' && formData.insurance_coverage_percentage) {
      const coverage = Math.min(Math.max(parseFloat(formData.insurance_coverage_percentage), 0), 100);
      insuranceAmount = (subtotalAfterDiscount * coverage) / 100;
      customerAmount = subtotalAfterDiscount - insuranceAmount;
    }
  
    // Calculate what customer should pay based on payment method
    let paidAmount = 0;
    if (formData.payment_method === 'CASH') {
      paidAmount = customerAmount;
    } else if (formData.payment_method === 'INSURANCE') {
      const coverage = parseFloat(formData.insurance_coverage_percentage) || 0;
      paidAmount = coverage === 100 ? 0 : customerAmount;
    } else {
      paidAmount = customerAmount;
    }
  
    const dueAmount = Math.max(0, customerAmount - paidAmount);
  
    return {
      subtotal,
      discount: discountAmount,
      subtotalAfterDiscount,
      insuranceAmount,
      customerAmount,
      paidAmount,
      dueAmount
    };
  };

  const handleInsuranceCompanyChange = (value) => {
    if (value === 'other') {
      setFormData(prev => ({ ...prev, insurance_company: '' }));
      setCustomInsurance('');
    } else {
      const selectedCompany = RWANDA_INSURANCE_COMPANIES.find(company => company.id === value);
      if (selectedCompany) {
        setFormData(prev => ({ ...prev, insurance_company: selectedCompany.name }));
        setCustomInsurance('');
      }
    }
  };

  const handleCustomInsuranceChange = (value) => {
    setCustomInsurance(value);
    setFormData(prev => ({ ...prev, insurance_company: value }));
  };

  const handleAddItem = () => {
    if (!selectedMedicine || quantity <= 0) {
      setError('Please select a medicine and quantity');
      return;
    }

    const medicine = availableMedicines.find(m => m.id === selectedMedicine);
    if (!medicine) {
      setError('Selected medicine not found');
      return;
    }

    const availableStock = medicine.quantity || medicine.RetailStocks?.[0]?.quantity || 0;
    if (quantity > availableStock) {
      setError(`Only ${availableStock} units available in stock`);
      return;
    }

    // Use custom price if provided, otherwise use default selling price
    let unit_price = customPrice ? parseFloat(customPrice) : (medicine.selling_price || medicine.RetailStocks?.[0]?.selling_price || 0);
    
    if (customPrice && (unit_price <= 0 || isNaN(unit_price))) {
      setError('Please enter a valid price');
      return;
    }

    const existingItemIndex = items.findIndex(item => item.medicine_id === selectedMedicine);
    
    if (existingItemIndex >= 0) {
      const updatedItems = [...items];
      const newQuantity = updatedItems[existingItemIndex].quantity + quantity;
      
      if (newQuantity > availableStock) {
        setError(`Cannot add ${quantity} more units. Total would exceed available stock of ${availableStock}`);
        return;
      }
      
      updatedItems[existingItemIndex].quantity = newQuantity;
      setItems(updatedItems);
    } else {
      const defaultPrice = medicine.selling_price || medicine.RetailStocks?.[0]?.selling_price || 0;
      setItems(prev => [...prev, {
        medicine_id: selectedMedicine,
        medicine_name: medicine.name,
        medicine_category: medicine.category,
        unit_price: unit_price,
        quantity,
        available_stock: availableStock,
        subtotal: unit_price * quantity,
        original_price: defaultPrice // Store original price for reference
      }]);
    }

    setSelectedMedicine('');
    setQuantity(1);
    setCustomPrice('');
    setError('');
  };

  const handleRemoveItem = (index) => {
    setItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpdateQuantity = (index, newQuantity) => {
    if (newQuantity <= 0) {
      handleRemoveItem(index);
      return;
    }

    const item = items[index];
    if (newQuantity > item.available_stock) {
      setError(`Cannot update to ${newQuantity} units. Only ${item.available_stock} available in stock`);
      return;
    }

    const updatedItems = [...items];
    updatedItems[index] = {
      ...item,
      quantity: newQuantity,
      subtotal: item.unit_price * newQuantity
    };
    setItems(updatedItems);
    setError('');
  };

  const handleUpdatePrice = (index, newPrice) => {
    if (newPrice < 0) return;
    
    const updatedItems = [...items];
    updatedItems[index] = {
      ...updatedItems[index],
      unit_price: newPrice,
      subtotal: newPrice * updatedItems[index].quantity
    };
    setItems(updatedItems);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
  
    if (items.length === 0) {
      setError('Please add at least one medicine to the sale');
      return;
    }

    if (formData.payment_method === 'INSURANCE') {
      if (!formData.insurance_company?.trim()) {
        setError('Please select or enter an insurance company');
        return;
      }
      if (!formData.insurance_coverage_percentage) {
        setError('Please enter insurance coverage percentage');
        return;
      }
      const coverage = parseFloat(formData.insurance_coverage_percentage);
      if (coverage < 0 || coverage > 100) {
        setError('Insurance coverage must be between 0% and 100%');
        return;
      }
    }
  
    const totals = calculateTotals();
  
    setLoading(true);
    try {
      let paidAmountValue;
      if (formData.payment_method === 'CASH') {
        paidAmountValue = totals.customerAmount;
      } else if (formData.payment_method === 'INSURANCE') {
        const coverage = parseFloat(formData.insurance_coverage_percentage) || 0;
        if (coverage === 100) {
          paidAmountValue = 0;
        } else {
          paidAmountValue = totals.customerAmount;
        }
      } else {
        paidAmountValue = totals.customerAmount;
      }
  
      const payload = {
        invoice_number: invoiceNumber,
        customer_name: formData.customer_name || 'Walk-in Customer',
        customer_phone: formData.customer_phone || '',
        payment_method: formData.payment_method,
        items: items.map(item => ({
          medicine_id: item.medicine_id,
          quantity: item.quantity,
          unit_price: item.unit_price // Send custom price to backend
        })),
        discount: totals.discount > 0 ? totals.discount : undefined,
        paid_amount: paidAmountValue,
        notes: formData.notes || undefined,
        ...(formData.payment_method === 'INSURANCE' && {
          insurance_company: formData.insurance_company.trim(),
          insurance_number: formData.insurance_number?.trim() || undefined,
          insurance_coverage_percentage: formData.insurance_coverage_percentage,
          insurance_claim_number: formData.insurance_claim_number?.trim() || undefined
        })
      };
  
      Object.keys(payload).forEach(key => {
        if (payload[key] === undefined) {
          delete payload[key];
        }
      });
  
      const response = await retailsService.createSale(payload);
      
      if (response.success) {
        onSuccess();
      } else {
        throw new Error(response.error || 'Failed to create sale');
      }
    } catch (error) {
      console.error('Error creating sale:', error);
      setError(error.response?.data?.error || error.message || 'Failed to create sale');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return formatCurrencyAmount(amount, currency);
  };

  const totals = calculateTotals();

  const showCustomInsurance = formData.payment_method === 'INSURANCE' && 
    (formData.insurance_company === '' || 
     !RWANDA_INSURANCE_COMPANIES.some(company => company.name === formData.insurance_company));

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <Card className="w-full max-w-6xl max-h-[95vh] overflow-y-auto">
        <CardHeader className="sticky top-0 bg-white z-10 border-b">
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-2xl">New Sale Invoice</CardTitle>
              <div className="flex items-center gap-4 mt-1">
                <Badge variant="outline" className="flex items-center gap-1">
                  <FileText className="w-3 h-3" />
                  Invoice: {invoiceNumber}
                </Badge>
                <span className="text-sm text-gray-500">
                  {new Date().toLocaleDateString()}
                </span>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose} disabled={loading}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <input type="hidden" name="invoice_number" value={invoiceNumber} />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column: Customer Details */}
              <div className="space-y-6">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center">
                      <User className="w-4 h-4 mr-2" />
                      Customer Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="customer_name">Customer Name</Label>
                      <Input
                        id="customer_name"
                        value={formData.customer_name}
                        onChange={(e) => setFormData(prev => ({ ...prev, customer_name: e.target.value }))}
                        placeholder="Walk-in Customer"
                        disabled={loading}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="customer_phone">Phone Number</Label>
                      <Input
                        id="customer_phone"
                        value={formData.customer_phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, customer_phone: e.target.value }))}
                        placeholder="Customer phone (optional)"
                        disabled={loading}
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center">
                      <CreditCard className="w-4 h-4 mr-2" />
                      Payment Method
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Select Payment Method</Label>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { value: 'CASH', label: 'Cash', icon: '💵' },
                          { value: 'CARD', label: 'Card', icon: '💳' },
                          { value: 'MOBILE', label: 'Mobile', icon: '📱' },
                          { value: 'INSURANCE', label: 'Insurance', icon: '🏥' }
                        ].map(method => (
                          <Button
                            key={method.value}
                            type="button"
                            variant={formData.payment_method === method.value ? 'default' : 'outline'}
                            onClick={() => setFormData(prev => ({ ...prev, payment_method: method.value }))}
                            className="h-auto py-3 flex flex-col items-center justify-center"
                            disabled={loading}
                          >
                            <span className="text-lg mb-1">{method.icon}</span>
                            <span className="text-xs">{method.label}</span>
                          </Button>
                        ))}
                      </div>
                    </div>

                    {formData.payment_method === 'INSURANCE' && (
                      <div className="space-y-4 p-4 border rounded-lg bg-blue-50">
                        <h4 className="font-medium text-blue-800 flex items-center gap-2">
                          <Building className="w-4 h-4" />
                          Insurance Details
                        </h4>
                        
                        <div className="space-y-3">
                          <div className="space-y-2">
                            <Label htmlFor="insurance_company_select" className="text-sm">
                              Insurance Company *
                            </Label>
                            <Select
                              value={
                                RWANDA_INSURANCE_COMPANIES.find(
                                  company => company.name === formData.insurance_company
                                )?.id || (showCustomInsurance ? 'other' : '')
                              }
                              onValueChange={handleInsuranceCompanyChange}
                              disabled={loading}
                            >
                              <SelectTrigger id="insurance_company_select">
                                <SelectValue placeholder="Select insurance company" />
                              </SelectTrigger>
                              <SelectContent>
                                {RWANDA_INSURANCE_COMPANIES.map(company => (
                                  <SelectItem key={company.id} value={company.id}>
                                    {company.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          {showCustomInsurance && (
                            <div className="space-y-2">
                              <Label htmlFor="custom_insurance" className="text-sm">
                                Enter Insurance Company Name *
                              </Label>
                              <Input
                                id="custom_insurance"
                                value={customInsurance}
                                onChange={(e) => handleCustomInsuranceChange(e.target.value)}
                                placeholder="Enter insurance company name"
                                required
                                disabled={loading}
                              />
                            </div>
                          )}

                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                              <Label htmlFor="insurance_number" className="text-sm">
                                Policy/Member Number
                              </Label>
                              <Input
                                id="insurance_number"
                                value={formData.insurance_number}
                                onChange={(e) => setFormData(prev => ({ ...prev, insurance_number: e.target.value }))}
                                placeholder="e.g., 123456789"
                                disabled={loading}
                              />
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor="insurance_coverage_percentage" className="text-sm">
                                Coverage % *
                              </Label>
                              <Input
                                id="insurance_coverage_percentage"
                                type="number"
                                min="0"
                                max="100"
                                value={formData.insurance_coverage_percentage}
                                onChange={(e) => setFormData(prev => ({ ...prev, insurance_coverage_percentage: e.target.value }))}
                                placeholder="0-100"
                                required
                                disabled={loading}
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="insurance_claim_number" className="text-sm">
                              Claim/Authorization Number
                            </Label>
                            <Input
                              id="insurance_claim_number"
                              value={formData.insurance_claim_number}
                              onChange={(e) => setFormData(prev => ({ ...prev, insurance_claim_number: e.target.value }))}
                              placeholder="Claim number (if available)"
                              disabled={loading}
                            />
                          </div>

                          {formData.insurance_coverage_percentage && (
                            <div className="p-3 bg-white border rounded-md">
                              <div className="text-sm font-medium text-blue-700 mb-1">
                                Insurance Coverage Preview
                              </div>
                              <div className="text-xs text-gray-600 space-y-1">
                                <div>Coverage: {formData.insurance_coverage_percentage}%</div>
                                <div>Insurance pays: {formatCurrency(totals.insuranceAmount)}</div>
                                <div>Customer pays: {formatCurrency(totals.customerAmount)}</div>
                                {parseFloat(formData.insurance_coverage_percentage) === 100 && (
                                  <div className="text-green-600 font-medium">
                                    ✓ Insurance covers 100% of the bill
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {formData.payment_method !== 'INSURANCE' && (
                      <div className="space-y-2">
                        <Label htmlFor="paid_amount">Amount to be Paid</Label>
                        <div className="relative">
                          <Input
                            id="paid_amount"
                            type="text"
                            value={formatCurrency(totals.customerAmount)}
                            className="bg-gray-50 font-bold text-lg"
                            disabled
                            readOnly
                          />
                          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-green-600 font-medium">
                            Full Payment
                          </div>
                        </div>
                        <p className="text-xs text-gray-500">
                          Customer will pay full amount via {formData.payment_method.toLowerCase()}
                        </p>
                      </div>
                    )}

                    {formData.payment_method === 'INSURANCE' && (
                      <div className="space-y-2 p-3 bg-blue-50 rounded-md">
                        <Label className="text-blue-700">Payment Summary</Label>
                        <div className="text-sm text-blue-600 space-y-1">
                          <div className="flex justify-between">
                            <span>Insurance Coverage:</span>
                            <span className="font-medium">
                              {formatCurrency(totals.insuranceAmount)} ({formData.insurance_coverage_percentage || 0}%)
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Customer Portion:</span>
                            <span className="font-medium">{formatCurrency(totals.customerAmount)}</span>
                          </div>
                          {parseFloat(formData.insurance_coverage_percentage) === 100 ? (
                            <div className="text-green-600 font-medium mt-2">
                              ✓ Insurance covers entire bill
                            </div>
                          ) : (
                            <div className="text-amber-600 mt-2">
                              ✓ Customer will pay: {formatCurrency(totals.paidAmount)}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Right Column: Medicine Selection & Cart */}
              <div className="space-y-6">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center">
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Add Medicines
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      <Select 
                        value={selectedMedicine} 
                        onValueChange={setSelectedMedicine}
                        disabled={loading}
                      >
                        <SelectTrigger className="flex-1 min-w-[200px]">
                          <SelectValue placeholder="Select medicine" />
                        </SelectTrigger>
                        <SelectContent>
                          {availableMedicines.map(medicine => {
                            const stock = medicine.quantity || medicine.RetailStocks?.[0]?.quantity || 0;
                            const defaultPrice = medicine.selling_price || medicine.RetailStocks?.[0]?.selling_price || 0;
                            return (
                              <SelectItem key={medicine.id} value={medicine.id}>
                                <div className="flex justify-between items-center">
                                  <span>{medicine.name}</span>
                                  <span className="text-xs text-gray-500 ml-2">
                                    Stock: {stock} • Default: {formatCurrency(defaultPrice)}
                                  </span>
                                </div>
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>

                      {/* Custom Price Input */}
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="Price"
                          value={customPrice}
                          onChange={(e) => setCustomPrice(e.target.value)}
                          className="w-28"
                          disabled={!selectedMedicine || loading}
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                          disabled={loading}
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                        <Input
                          type="number"
                          min="1"
                          value={quantity}
                          onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                          className="w-20 text-center"
                          disabled={loading}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => setQuantity(quantity + 1)}
                          disabled={loading}
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>

                      <Button 
                        type="button" 
                        onClick={handleAddItem}
                        disabled={!selectedMedicine || loading}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add
                      </Button>
                    </div>

                    {/* Cart Items */}
                    <div className="border rounded-lg">
                      {items.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          <ShoppingCart className="h-12 w-12 mx-auto text-gray-300" />
                          <p className="mt-2">No medicines added yet</p>
                          <p className="text-sm">Select medicines from the list above</p>
                        </div>
                      ) : (
                        <div className="divide-y">
                          {items.map((item, index) => (
                            <div key={index} className="flex items-center justify-between p-4 hover:bg-gray-50">
                              <div className="flex-1">
                                <div className="font-medium">{item.medicine_name}</div>
                                <div className="text-sm text-gray-500">
                                  {item.medicine_category}
                                  {item.original_price && item.unit_price !== item.original_price && (
                                    <span className="ml-2 text-xs line-through text-gray-400">
                                      {formatCurrency(item.original_price)}
                                    </span>
                                  )}
                                </div>
                              </div>
                              
                              <div className="flex items-center gap-4">
                                <div className="text-right">
                                  <div className="font-medium">
                                    {formatCurrency(item.unit_price * item.quantity)}
                                  </div>
                                  <div className="text-xs text-gray-500 flex items-center gap-1">
                                    <input
                                      type="number"
                                      step="0.01"
                                      value={item.unit_price}
                                      onChange={(e) => handleUpdatePrice(index, parseFloat(e.target.value) || 0)}
                                      className="w-24 text-right border rounded px-1 text-sm"
                                      disabled={loading}
                                    />
                                    {' × '}{item.quantity}
                                  </div>
                                </div>
                                
                                <div className="flex items-center gap-2">
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleUpdateQuantity(index, item.quantity - 1)}
                                    disabled={loading}
                                  >
                                    <Minus className="w-3 h-3" />
                                  </Button>
                                  <span className="w-8 text-center font-medium">{item.quantity}</span>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleUpdateQuantity(index, item.quantity + 1)}
                                    disabled={loading || item.quantity >= item.available_stock}
                                  >
                                    <Plus className="w-3 h-3" />
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleRemoveItem(index)}
                                    disabled={loading}
                                    className="text-red-500 hover:text-red-700"
                                  >
                                    <X className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Additional Options */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">Additional Options</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="discount">Discount Amount</Label>
                      <Input
                        id="discount"
                        type="number"
                        min="0"
                        value={formData.discount}
                        onChange={(e) => setFormData(prev => ({ ...prev, discount: e.target.value }))}
                        placeholder="Enter discount amount"
                        disabled={loading}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="notes">Sale Notes</Label>
                      <Textarea
                        id="notes"
                        value={formData.notes}
                        onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                        placeholder="Additional notes for this sale..."
                        rows={2}
                        disabled={loading}
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Order Summary & Actions */}
            <Card className="border-primary border-2">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Summary */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Order Summary</h3>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Subtotal ({items.length} items):</span>
                        <span>{formatCurrency(totals.subtotal)}</span>
                      </div>
                      
                      {totals.discount > 0 && (
                        <div className="flex justify-between text-amber-600">
                          <span>Discount:</span>
                          <span>-{formatCurrency(totals.discount)}</span>
                        </div>
                      )}

                      <div className="flex justify-between font-medium border-t pt-2">
                        <span>Total After Discount:</span>
                        <span>{formatCurrency(totals.subtotalAfterDiscount)}</span>
                      </div>

                      {formData.payment_method === 'INSURANCE' && totals.insuranceAmount > 0 && (
                        <>
                          <div className="flex justify-between text-blue-600">
                            <span>Insurance Coverage ({formData.insurance_coverage_percentage || 0}%):</span>
                            <span>-{formatCurrency(totals.insuranceAmount)}</span>
                          </div>
                          <div className="flex justify-between font-medium">
                            <span>Customer Portion:</span>
                            <span>{formatCurrency(totals.customerAmount)}</span>
                          </div>
                        </>
                      )}

                      <div className="flex justify-between text-lg font-bold border-t pt-2">
                        <span>Final Amount:</span>
                        <span>{formatCurrency(totals.customerAmount)}</span>
                      </div>

                      <div className="flex justify-between pt-2 border-t">
                        <span className="font-medium">Payment Method:</span>
                        <Badge variant="outline" className="capitalize">
                          {formData.payment_method.toLowerCase()}
                        </Badge>
                      </div>

                      {formData.payment_method === 'INSURANCE' && formData.insurance_company && (
                        <div className="flex justify-between">
                          <span className="font-medium">Insurance Company:</span>
                          <span className="text-blue-600 font-medium">
                            {formData.insurance_company}
                          </span>
                        </div>
                      )}

                      <div className="flex justify-between">
                        <span className="font-medium">Amount to Receive:</span>
                        <span className={`font-bold ${
                          formData.payment_method === 'INSURANCE' ? 'text-blue-600' : 'text-green-600'
                        }`}>
                          {formatCurrency(totals.paidAmount)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-4">
                    <div className="text-center">
                      <div className="text-3xl font-bold mb-2">
                        {formatCurrency(totals.paidAmount)}
                      </div>
                      <div className="text-sm text-gray-500 mb-4">
                        {formData.payment_method === 'INSURANCE' ? 
                          `${formData.insurance_coverage_percentage || 0}% covered by ${formData.insurance_company || 'insurance'}` : 
                          `Payment via ${formData.payment_method.toLowerCase()}`
                        }
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={onClose}
                        className="flex-1"
                        disabled={loading}
                      >
                        Cancel
                      </Button>
                      <Button 
                        type="submit" 
                        className="flex-1"
                        size="lg"
                        disabled={loading || items.length === 0}
                      >
                        {loading ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Processing...
                          </>
                        ) : (
                          `Complete Sale - ${formatCurrency(totals.paidAmount)}`
                        )}
                      </Button>
                    </div>
                    
                    <div className="text-xs text-gray-500 text-center">
                      <p>Invoice: {invoiceNumber}</p>
                      <p>Stock will be updated immediately after sale</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default SaleForm;