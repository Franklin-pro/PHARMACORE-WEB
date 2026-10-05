import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Checkbox } from '../ui/checkbox';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { 
  ShoppingCart, 
  Search, 
  User, 
  Phone, 
  Tag,
  CreditCard,
  Receipt,
  Package,
  DollarSign,
  Trash2,
  Plus,
  Minus,
  AlertCircle,
  Calendar,
  Wallet,
  Clock,
  Percent
} from 'lucide-react';
import { useCurrency } from '../../hooks/useCurrency';
import { getBatchExpiryStatus, getBatchQuantity, sortBatchesByFefo } from '../../utils/inventoryBatches';

export const MultiMedicineSale = ({
  availableMedicines,
  batches = [],
  onSubmit,
  onCancel,
  requestOnly = false
}) => {
  const { formatCurrency } = useCurrency();
  const [selectedMedicines, setSelectedMedicines] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState(`INV-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [loading, setLoading] = useState(false);
  const [notes, setNotes] = useState('');
  const [medicineBatches, setMedicineBatches] = useState({});
  
  // Payment states
  const [paymentOption, setPaymentOption] = useState('FULL');
  const [paidAmount, setPaidAmount] = useState(0);
  const [dueDate, setDueDate] = useState('');
  const [accountantNumber,setAccountantNumber] = useState('')
  const [referenceNumber, setReferenceNumber] = useState('');

  // Use ref to track if this is the initial render
  const isInitialMount = useRef(true);

  // Group batches by medicine
  useEffect(() => {
    const grouped = {};
    batches.forEach(batch => {
      const medicineId = batch.medicine_id || batch.medicineId;
      if (!grouped[medicineId]) {
        grouped[medicineId] = [];
      }
      grouped[medicineId].push(batch);
    });
    Object.keys(grouped).forEach((medicineId) => {
      grouped[medicineId] = sortBatchesByFefo(grouped[medicineId]);
    });
    setMedicineBatches(grouped);
  }, [batches]);

  // Calculate totals
  const calculateSubtotal = useMemo(() => 
    selectedMedicines.reduce((total, medicine) => 
      total + medicine.subtotal, 0
    ),
    [selectedMedicines]
  );

  const calculateTotal = useMemo(() => 
    Math.max(0, calculateSubtotal - discount),
    [calculateSubtotal, discount]
  );

  // FIXED: Simplified effective paid amount calculation
  const effectivePaidAmount = useMemo(() => {
    if (paymentOption === 'FULL') {
      return calculateTotal;
    }
    return Math.max(0, Math.min(paidAmount, calculateTotal));
  }, [paymentOption, calculateTotal, paidAmount]);

  const calculateDueAmount = useMemo(() => 
    Math.max(0, calculateTotal - effectivePaidAmount),
    [calculateTotal, effectivePaidAmount]
  );

  // FIXED: Handle payment option changes without causing infinite loop
  const handlePaymentOptionChange = useCallback((newPaymentOption) => {
    if (newPaymentOption === 'FULL') {
      setPaymentOption('FULL');
    } else if (newPaymentOption === 'CREDIT') {
      setPaymentOption('CREDIT');
      setPaidAmount(0);
      // Set default due date to 30 days from now if not set
      if (!dueDate) {
        const defaultDueDate = new Date();
        defaultDueDate.setDate(defaultDueDate.getDate() + 30);
        setDueDate(defaultDueDate.toISOString().split('T')[0]);
      }
    } else if (newPaymentOption === 'PARTIAL') {
      setPaymentOption('PARTIAL');
      // Set default paid amount to 50% of total if not already set
      if (paidAmount === 0 || paidAmount >= calculateTotal) {
        setPaidAmount(calculateTotal * 0.5);
      }
      // Set default due date to 15 days from now if not set
      if (!dueDate) {
        const defaultDueDate = new Date();
        defaultDueDate.setDate(defaultDueDate.getDate() + 15);
        setDueDate(defaultDueDate.toISOString().split('T')[0]);
      }
    }
  }, [calculateTotal, paidAmount, dueDate]);

  // FIXED: Initialize paid amount on mount
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      // Initialize with full payment
      setPaymentOption('FULL');
    }
  }, []);

  // Filter medicines based on search
  const filteredMedicines = useMemo(() => 
    availableMedicines.filter(medicine =>
      medicine.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      medicine.generic_name?.toLowerCase().includes(searchTerm.toLowerCase())
    ),
    [availableMedicines, searchTerm]
  );

  // Get total stock for a medicine
  const getMedicineStock = useCallback((medicineId) => {
    const batchesForMedicine = medicineBatches[medicineId] || [];
    const batchStock = batchesForMedicine
      .filter((batch) => getBatchExpiryStatus(batch) !== 'Expired')
      .reduce((sum, batch) => sum + getBatchQuantity(batch), 0);
    
    if (batchesForMedicine.length > 0) {
      return batchStock;
    }
    
    const medicine = availableMedicines.find(m => m.id === medicineId);
    if (medicine && typeof medicine.quantity === 'number') {
      return medicine.quantity;
    }
    
    return batchStock;
  }, [medicineBatches, availableMedicines]);

  // Handle medicine selection
  const handleMedicineSelect = useCallback((medicine, isChecked) => {
    if (isChecked) {
      const batchesForMedicine = medicineBatches[medicine.id] || [];
      const firstBatch = batchesForMedicine.find(
        (batch) => getBatchQuantity(batch) > 0 && getBatchExpiryStatus(batch) !== 'Expired'
      ) || batchesForMedicine[0];
      
      const sellingPrice = firstBatch?.selling_price || firstBatch?.sellingPrice || medicine.selling_price || medicine.price || 0;
      const selectedMedicine = {
        ...medicine,
        id: medicine.id,
        name: medicine.name,
        generic_name: medicine.generic_name,
        selling_price: sellingPrice,
        saleQuantity: 1,
        subtotal: sellingPrice,
        batch_id: firstBatch?.id ? String(firstBatch.id) : null,
        batch_number: firstBatch?.batch_number || firstBatch?.batchNumber || 'N/A',
      };
      
      setSelectedMedicines(prev => [...prev, selectedMedicine]);
    } else {
      setSelectedMedicines(prev => prev.filter(m => m.id !== medicine.id));
    }
  }, [medicineBatches]);

  // Update quantity of selected medicine
  const updateQuantity = useCallback((medicineId, operation) => {
    setSelectedMedicines(prev =>
      prev.map(m => {
        if (m.id === medicineId) {
          const selectedBatch = (medicineBatches[m.id] || []).find(
            (batch) => String(batch.id) === String(m.batch_id)
          );
          const totalStock = selectedBatch ? getBatchQuantity(selectedBatch) : getMedicineStock(m.id);
          const sellingPrice = m.selling_price || 0;
          
          let newQuantity = m.saleQuantity;
          
          if (operation === 'increment') {
            newQuantity = Math.min(m.saleQuantity + 1, totalStock);
          } else if (operation === 'decrement') {
            newQuantity = Math.max(m.saleQuantity - 1, 1);
          } else {
            newQuantity = Math.max(1, Math.min(parseInt(operation) || 1, totalStock));
          }
          
          return { 
            ...m, 
            saleQuantity: newQuantity,
            subtotal: newQuantity * sellingPrice
          };
        }
        return m;
      })
    );
  }, [getMedicineStock, medicineBatches]);

  // Update batch selection
  const updateBatch = useCallback((medicineId, batchId) => {
    setSelectedMedicines(prev =>
      prev.map(m => {
        if (m.id === medicineId) {
          const batch = (medicineBatches[medicineId] || []).find(b => String(b.id) === String(batchId));
          if (!batch || getBatchQuantity(batch) <= 0 || getBatchExpiryStatus(batch) === 'Expired') {
            return m;
          }
          const sellingPrice = batch.selling_price || batch.sellingPrice || m.selling_price || 0;
          const saleQuantity = Math.min(m.saleQuantity, getBatchQuantity(batch));
          
          return {
            ...m,
            batch_id: batchId,
            batch_number: batch.batch_number || batch.batchNumber || 'N/A',
            saleQuantity,
            selling_price: sellingPrice,
            subtotal: saleQuantity * sellingPrice
          };
        }
        return m;
      })
    );
  }, [medicineBatches]);

  // Remove selected medicine
  const removeSelected = useCallback((medicineId) => {
    setSelectedMedicines(prev => prev.filter(m => m.id !== medicineId));
  }, []);

  // Handle quick percentage buttons for partial payment
  const handleQuickPayment = useCallback((percentage) => {
    const amount = calculateTotal * percentage;
    setPaidAmount(Math.round(amount * 100) / 100);
    setPaymentOption('PARTIAL');
  }, [calculateTotal]);

  // Handle form submission - FIXED VERSION
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (selectedMedicines.length === 0) {
      alert('Please select at least one medicine');
      return;
    }
    
    // Validate due date for partial/credit payments
    if (!requestOnly && (paymentOption === 'PARTIAL' || paymentOption === 'CREDIT') && !dueDate) {
      alert('Please select a due date for partial/credit payments');
      return;
    }
    
    setLoading(true);
    
    try {
      // Format items for backend - FIXED: Include unit_price and subtotal
      const items = selectedMedicines.map(medicine => ({
        medicine_id: medicine.id,
        quantity: medicine.saleQuantity,
        batch_id: medicine.batch_id,
        unit_price: medicine.selling_price || 0,
        subtotal: medicine.subtotal || (medicine.saleQuantity * (medicine.selling_price || 0)),
        discount: 0
      }));

      // Determine actual payment option based on amounts
      let actualPaymentOption = requestOnly ? 'CREDIT' : paymentOption;
      if (!requestOnly && effectivePaidAmount >= calculateTotal) {
        actualPaymentOption = 'FULL';
      } else if (!requestOnly && effectivePaidAmount > 0) {
        actualPaymentOption = 'PARTIAL';
      } else if (!requestOnly) {
        actualPaymentOption = 'CREDIT';
      }
      const submissionPaidAmount = requestOnly ? 0 : effectivePaidAmount;
      const submissionDueAmount = requestOnly ? calculateTotal : calculateDueAmount;

      const saleData = {
        invoice_number: invoiceNumber,
        customerName: customerName || 'Walk-in Customer',
        customerPhone: customerPhone,
        items: items,
        discount: parseFloat(discount) || 0,
        payment_method: paymentMethod,
        paidAmount: submissionPaidAmount,
        due_date: (actualPaymentOption === 'PARTIAL' || actualPaymentOption === 'CREDIT') && dueDate ? dueDate : null,
        accountantNumber: accountantNumber,
        notes: notes || `Invoice: ${invoiceNumber}`,
        payment_option: actualPaymentOption,
        payment_details: {
          reference_number: referenceNumber || undefined
        },
        // Also include calculated totals to ensure backend has correct values
        subtotal: calculateSubtotal,
        totalAmount: calculateTotal,
        dueAmount: submissionDueAmount
      };
      
      await onSubmit(saleData);
    } catch (error) {
      console.error('Error submitting sale:', error);
    } finally {
      setLoading(false);
    }
  };

  // Payment methods
  const paymentMethods = [
    { value: 'CASH', label: 'Cash', icon: DollarSign },
    { value: 'CARD', label: 'Card', icon: CreditCard },
    { value: 'UPI', label: 'UPI', icon: CreditCard },
    { value: 'MOBILE_MONEY', label: 'Mobile Money', icon: Phone },
    { value: 'BANK_TRANSFER', label: 'Bank Transfer', icon: Receipt },
  ];

  // Quick payment percentages
  const quickPercentages = [
    { label: '25%', value: 0.25 },
    { label: '50%', value: 0.5 },
    { label: '75%', value: 0.75 },
    { label: '100%', value: 1 }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left Column - Medicine Selection */}
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Package className="h-5 w-5" />
              Medicine Selection
            </CardTitle>
            <CardDescription>
              Search and select medicines from inventory
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search medicines by name or generic name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>

              {/* Medicine List */}
              <div className="border rounded-lg overflow-hidden">
                <div className="bg-gray-50 px-4 py-2 border-b">
                  <div className="grid grid-cols-12 gap-4 text-sm font-medium text-gray-600">
                    <div className="col-span-1"></div>
                    <div className="col-span-4">Medicine Name</div>
                    <div className="col-span-3">Generic Name</div>
                    <div className="col-span-2 text-right">Price</div>
                    <div className="col-span-2 text-right">Stock</div>
                  </div>
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {filteredMedicines.map((medicine) => {
                    const totalStock = getMedicineStock(medicine.id);
                    const isSelected = selectedMedicines.some(m => m.id === medicine.id);
                    
                    return (
                      <div
                        key={medicine.id}
                        className={`px-4 py-3 border-b hover:bg-gray-50 transition-colors ${
                          isSelected ? 'bg-blue-50' : ''
                        } ${totalStock === 0 ? 'opacity-60' : ''}`}
                      >
                        <div className="grid grid-cols-12 gap-4 items-center">
                          <div className="col-span-1">
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={(checked) => {
                                handleMedicineSelect(medicine, checked);
                              }}
                              disabled={totalStock === 0}
                            />
                          </div>
                          <div className="col-span-4">
                            <div className="font-medium text-sm">{medicine.name}</div>
                            <div className="text-xs text-gray-500">ID: {medicine.id?.slice(-8)}</div>
                          </div>
                          <div className="col-span-3">
                            <div className="text-sm text-gray-600">{medicine.generic_name}</div>
                          </div>
                          <div className="col-span-2 text-right font-medium">
                            {formatCurrency(medicine.selling_price || 0)}
                          </div>
                          <div className="col-span-2 text-right">
                            <Badge 
                              variant={
                                totalStock === 0 ? "destructive" :
                                totalStock < 10 ? "outline" : "default"
                              }
                              className="text-xs"
                            >
                              {totalStock}
                              {totalStock === 0 && <AlertCircle className="h-3 w-3 ml-1" />}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Selected Medicines */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Selected Medicines
              <Badge variant="secondary" className="ml-2">
                {selectedMedicines.length} items
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {selectedMedicines.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Package className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                <p>No medicines selected</p>
                <p className="text-sm">Search and select medicines from the list above</p>
              </div>
            ) : (
              <div className="space-y-3">
                {selectedMedicines.map((medicine) => {
                  const totalStock = getMedicineStock(medicine.id);
                  const batchesForMedicine = medicineBatches[medicine.id] || [];
                  const selectedBatch = batchesForMedicine.find(
                    (batch) => String(batch.id) === String(medicine.batch_id)
                  );
                  const quantityLimit = selectedBatch ? getBatchQuantity(selectedBatch) : totalStock;
                  const isLowStock = quantityLimit < medicine.saleQuantity;
                  
                  return (
                    <div
                      key={medicine.id}
                      className="p-3 bg-white border rounded-lg hover:shadow-sm transition-shadow"
                    >
                      <div className="flex items-start justify-between gap-4">
                        {/* Medicine Info */}
                        <div className="flex items-start gap-3 flex-1">
                          <div className="bg-blue-50 p-2 rounded">
                            <Package className="h-5 w-5 text-blue-600" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-medium">{medicine.name}</h4>
                              {isLowStock && (
                                <Badge variant="destructive" className="text-xs">
                                  Low Stock
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mb-2">{medicine.generic_name}</p>
                            
                            {/* Batch Selection */}
                            {batchesForMedicine.length > 0 && (
                              <div className="mb-2">
                                {(() => {
                                  const recommended = batchesForMedicine.find(
                                    (batch) => getBatchQuantity(batch) > 0 && getBatchExpiryStatus(batch) !== 'Expired'
                                  );
                                  return recommended ? (
                                    <p className="mb-1 text-xs font-medium text-green-700">
                                      Recommended (FEFO): {recommended.batch_number || recommended.batchNumber || 'Batch'} · Expires {recommended.expiry_date || recommended.expiryDate || '—'} · Available {getBatchQuantity(recommended)}
                                    </p>
                                  ) : null;
                                })()}
                                <Label className="text-xs text-gray-500 mb-1 block">
                                  Select Batch:
                                </Label>
                                <Select
                                  value={medicine.batch_id || ''}
                                  onValueChange={(value) => updateBatch(medicine.id, value)}
                                >
                                  <SelectTrigger className="h-8 text-xs">
                                    <SelectValue placeholder="Select batch" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {batchesForMedicine.map(batch => (
                                      <SelectItem
                                        key={batch.id}
                                        value={String(batch.id)}
                                        disabled={getBatchQuantity(batch) <= 0 || getBatchExpiryStatus(batch) === 'Expired'}
                                      >
                                        Batch: {batch.batch_number || batch.batchNumber}
                                        - Stock: {getBatchQuantity(batch)} - Price: {formatCurrency(batch.selling_price || batch.sellingPrice)}
                                        - Expires: {batch.expiry_date || batch.expiryDate || '—'}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            )}
                            
                            <p className="text-sm font-medium text-blue-600">
                              {formatCurrency(medicine.selling_price || 0)} each
                            </p>
                          </div>
                        </div>

                        {/* Quantity & Price Controls */}
                        <div className="flex items-center gap-4">
                          {/* Quantity Control */}
                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => updateQuantity(medicine.id, 'decrement')}
                              disabled={medicine.saleQuantity <= 1}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <div className="w-16">
                              <Input
                                type="number"
                                min="1"
                                max={quantityLimit}
                                value={medicine.saleQuantity}
                                onChange={(e) => updateQuantity(medicine.id, e.target.value)}
                                className="text-center text-sm"
                              />
                            </div>
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => updateQuantity(medicine.id, 'increment')}
                              disabled={medicine.saleQuantity >= quantityLimit}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>

                          {/* Subtotal */}
                          <div className="w-32 text-right">
                            <div className="font-medium">
                              {formatCurrency(medicine.subtotal)}
                            </div>
                            <div className="text-xs text-gray-500">
                              {medicine.saleQuantity} × {formatCurrency(medicine.selling_price || 0)}
                            </div>
                          </div>

                          {/* Remove Button */}
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeSelected(medicine.id)}
                            className="text-gray-400 hover:text-red-600 shrink-0"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      
                      {/* Stock Warning */}
                      {isLowStock && (
                        <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-800 flex items-center gap-2">
                          <AlertCircle className="h-4 w-4" />
                          <span>
                            Insufficient stock! Available: {totalStock}, Requested: {medicine.saleQuantity}. 
                            {totalStock > 0 && ' The system will automatically create a stock request for the missing quantity.'}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Right Column - Order Summary & Actions */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="h-5 w-5" />
              Order Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Invoice & Customer Info */}
              <div className="space-y-3">
                <div>
                  <Label className="text-sm font-medium mb-2 flex items-center gap-2">
                    <Receipt className="h-4 w-4" />
                    Invoice Number
                  </Label>
                  <Input
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                    className="font-mono"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <Label className="text-sm font-medium mb-2 flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Customer Name
                    </Label>
                    <Input
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Optional"
                    />
                  </div>
                  <div>
                    <Label className="text-sm font-medium mb-2 flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      Phone Number
                    </Label>
                    <Input
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="Optional"
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium mb-2">Notes</Label>
                  <Input
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Additional notes for this sale"
                  />
                </div>
              </div>

              <Separator />

              {requestOnly && (
                <div className="rounded-md border border-primary/20 bg-primary/5 p-3 text-sm text-muted-foreground">
                  Payment is collected only after the wholesaler confirms the available quantity and price.
                </div>
              )}

              {!requestOnly && (
              <>
              {/* Payment Options */}
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium mb-2 flex items-center gap-2">
                    <Wallet className="h-4 w-4" />
                    Payment Option
                  </Label>
                  
                  {/* Button group for payment options */}
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant={paymentOption === 'FULL' ? "default" : "outline"}
                      size="sm"
                      onClick={() => handlePaymentOptionChange('FULL')}
                      className="flex-1"
                    >
                      <DollarSign className="h-4 w-4 mr-2" />
                      Full
                    </Button>
                    <Button
                      type="button"
                      variant={paymentOption === 'PARTIAL' ? "default" : "outline"}
                      size="sm"
                      onClick={() => handlePaymentOptionChange('PARTIAL')}
                      className="flex-1"
                    >
                      <Percent className="h-4 w-4 mr-2" />
                      Partial
                    </Button>
                    <Button
                      type="button"
                      variant={paymentOption === 'CREDIT' ? "default" : "outline"}
                      size="sm"
                      onClick={() => handlePaymentOptionChange('CREDIT')}
                      className="flex-1"
                    >
                      <Clock className="h-4 w-4 mr-2" />
                      Credit
                    </Button>
                  </div>
                </div>

                {/* Partial Payment Controls - Show paid amount input for partial/credit */}
                {(paymentOption === 'PARTIAL' || paymentOption === 'CREDIT') && (
                  <>
                    <div>
                      <Label className="text-sm font-medium mb-2">
                        Amount to Pay Now
                      </Label>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          min="0"
                          max={calculateTotal}
                          step="0.01"
                          value={paidAmount}
                          onChange={(e) => {
                            const value = parseFloat(e.target.value) || 0;
                            setPaidAmount(Math.min(value, calculateTotal));
                          }}
                          className="text-right"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setPaidAmount(calculateTotal)}
                        >
                          Max
                        </Button>
                      </div>
                      
                      {/* Quick Payment Buttons */}
                      {paymentOption === 'PARTIAL' && (
                        <div className="flex gap-2 mt-2">
                          {quickPercentages.map((item) => (
                            <Button
                              key={item.value}
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleQuickPayment(item.value)}
                              className="flex-1"
                            >
                              {item.label}
                            </Button>
                          ))}
                        </div>
                      )}
                    </div>
                    

                    <div>
                      <Label className="text-sm font-medium mb-2 flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        Due Date
                      </Label>
                      <Input
                        type="date"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                       {/* <div>
                      <Label className="text-sm font-medium mb-2 flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        Accountant Number
                      </Label>
                      <Input
                        type="text"
                        value={accountantNumber}
                        onChange={(e) => setAccountantNumber(e.target.value)}
                        placeholder="ex: 0790019543"
                      />
                      <p className='pt-2 text-xs '>this is accountant contact and payment received</p>
                    </div> */}
                  </>
                )}

                {/* Reference Number for non-cash payments */}
                {paymentMethod !== 'CASH' && (
                  <div>
                    <Label className="text-sm font-medium mb-2">
                      Reference Number
                    </Label>
                    <Input
                      value={referenceNumber}
                      onChange={(e) => setReferenceNumber(e.target.value)}
                      placeholder="Transaction/Reference number"
                    />
                  </div>
                )}
              </div>

              <Separator />

              {/* Payment Method */}
              <div className="space-y-3">
                <div>
                  <Label className="text-sm font-medium mb-2">Payment Method</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {paymentMethods.map((method) => {
                      const Icon = method.icon;
                      return (
                        <Button
                          key={method.value}
                          type="button"
                          variant={paymentMethod === method.value ? "default" : "outline"}
                          size="sm"
                          onClick={() => setPaymentMethod(method.value)}
                          className="justify-start"
                        >
                          <Icon className="h-4 w-4 mr-2" />
                          {method.label}
                        </Button>
                      );
                    })}
                  </div>
                </div>
              </div>
              </>
              )}

              <Separator />

              {/* Price Breakdown */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal ({selectedMedicines.length} items)</span>
                  <span className="font-medium">{formatCurrency(calculateSubtotal)}</span>
                </div>
                
                {!requestOnly && (
                  <>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Paid Amount</span>
                      <span className="text-green-600 font-medium">{formatCurrency(effectivePaidAmount)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Due Amount</span>
                      <span className="text-amber-600 font-medium">{formatCurrency(calculateDueAmount)}</span>
                    </div>
                  </>
                )}
                
                <Separator />
                <div className="flex justify-between items-center pt-2">
                  <div>
                    <span className="font-semibold text-lg">{requestOnly ? 'Requested Amount' : 'Total Amount'}</span>
                    <div className="text-xs text-gray-500 mt-1">
                      {requestOnly && 'Payment due after offer acceptance'}
                      {!requestOnly && paymentOption === 'FULL' && 'Fully paid'}
                      {!requestOnly && paymentOption === 'PARTIAL' && `Partial payment - ${formatCurrency(calculateDueAmount)} due`}
                      {!requestOnly && paymentOption === 'CREDIT' && `Credit sale - ${formatCurrency(calculateDueAmount)} due`}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold">{formatCurrency(calculateTotal)}</div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="space-y-3">
          <Button
            type="submit"
            onClick={handleSubmit}
            disabled={selectedMedicines.length === 0 || loading}
            className="w-full h-12 text-sm"
            size="lg"
          >
            {loading ? (
              <div className="flex items-center">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Processing...
              </div>
            ) : (
              <>
                <ShoppingCart className="h-5 w-5 mr-2" />
                {requestOnly
                  ? 'Submit Stock Request'
                  : paymentOption === 'FULL'
                    ? 'Complete Sale'
                    : paymentOption === 'PARTIAL'
                      ? 'Partial Payment'
                      : 'Create Credit Sale'}
                <span className="ml-2 font-bold text-sm">{formatCurrency(calculateTotal)}</span>
              </>
            )}
          </Button>
          
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            className="w-full"
          >
            Cancel Transaction
          </Button>
        </div>

        {/* Information Panels */}
        <div className="space-y-3">
          {/* Stock Request Info */}
          {selectedMedicines.some(m => {
            const totalStock = getMedicineStock(m.id);
            return totalStock < m.saleQuantity;
          }) && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-blue-800 mb-1">Stock Request Notice</h4>
                  <p className="text-sm text-blue-700">
                    Some medicines in your cart have insufficient stock. When you complete the sale, 
                    the system will automatically create stock requests for the missing quantities. 
                    The sale will be marked as "Partial" until all stock requests are fulfilled.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Payment Information */}
          {!requestOnly && (paymentOption === 'PARTIAL' || paymentOption === 'CREDIT') && calculateDueAmount > 0 && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-amber-800 mb-1">
                    {paymentOption === 'PARTIAL' ? 'Partial Payment' : 'Credit Sale'}
                  </h4>
                  <p className="text-sm text-amber-700">
                    {paymentOption === 'PARTIAL' 
                      ? `This sale will be recorded as a partial payment. The customer owes ${formatCurrency(calculateDueAmount)}. A payment record will be created.`
                      : `This will be recorded as a credit sale. The customer owes ${formatCurrency(calculateDueAmount)}. No payment will be collected now.`
                    }
                  </p>
                  {dueDate && (
                    <p className="text-sm text-amber-700 mt-1">
                      Due date: {new Date(dueDate).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Full Payment Confirmation */}
          {!requestOnly && paymentOption === 'FULL' && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-green-800 mb-1">Full Payment</h4>
                  <p className="text-sm text-green-700">
                    This sale will be marked as fully paid. The total amount of {formatCurrency(calculateTotal)} will be collected.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};