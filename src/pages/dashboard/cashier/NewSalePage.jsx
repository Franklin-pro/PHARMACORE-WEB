import { useState, useEffect, useRef } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '../../../components/ui/alert';
import { cashierService } from '../../../services/cashier.service';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { formatCurrency } from '../../../utils/currency';
import { 
  ShoppingCart, 
  AlertCircle, 
  User, 
  Phone, 
  CreditCard, 
  Receipt,
  Clock,
  Printer,
  Save,
  RefreshCw,
  Filter,
  BarChart3,
  Search
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { MultiMedicineSale } from '../../../components/ui/MultiMedicineSale';
import useAuthStore from '../../../store/auth.store';

export const NewSalePage = () => {
  const [medicines, setMedicines] = useState([]);
 const tenantId = useAuthStore((state) => state.tenantId);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  
  // Customer info state
  const [customerInfo, setCustomerInfo] = useState({
    customerName: '',
    customerPhone: '',
    customer_email: '',
    notes: ''
  });

  // Payment info state
  const [paymentInfo, setPaymentInfo] = useState({
    payment_method: 'CASH',
    tax_rate: 16
  });

  const searchRef = useRef(null);

  useEffect(() => {
    loadMedicines();
    if (searchRef.current) {
      searchRef.current.focus();
    }
  }, []);

const loadMedicines = async () => {
  try {
    setLoading(true);
    const response = await cashierService.getMedicines();
    const medicinesArray = response?.results || [];
    
    console.log("Original medicines data:", medicinesArray);
    
    // Transform the data to match what MultiMedicineSale expects
    const transformedMedicines = medicinesArray.map(medicine => {
      // Calculate total quantity from batches or use totalStock
      let totalQuantity = medicine.totalStock || 0;
      
      // If batches exist and we need to calculate quantity
      if (medicine.batches && Array.isArray(medicine.batches) && medicine.batches.length > 0) {
        totalQuantity = medicine.batches.reduce((sum, batch) => {
          return sum + (batch.quantity || 0);
        }, 0);
      }
      
      // CRITICAL FIX: Parse the price correctly
      // averagePrice comes as string "20000.00" - convert to number
      const priceValue = parseFloat(medicine.averagePrice) || 0;
      
      return {
        id: medicine.id,
        // Map brandName to name (what MultiMedicineSale expects)
        name: medicine.brandName || medicine.genericName || 'Unknown',
        // Keep original fields
        brandName: medicine.brandName,
        generic_name: medicine.genericName, // Map to what component expects
        genericName: medicine.genericName,
        // CRITICAL FIX: Set selling_price as a number
        selling_price: priceValue,
        // Also set price field for compatibility
        price: priceValue,
        averagePrice: medicine.averagePrice, // Keep original for reference
        // Map quantity (what component expects)
        quantity: totalQuantity,
        totalStock: medicine.totalStock || totalQuantity,
        unit: medicine.unit || 'piece',
        category: medicine.category,
        manufacturer: medicine.manufacturer,
        description: medicine.description,
        requires_prescription: medicine.requires_prescription || false,
        // Pass through batches
        batches: medicine.batches || [],
        expiry_date: medicine.expiry_date,
      };
    });
    
    console.log("Transformed medicines with prices:", transformedMedicines);
    setMedicines(transformedMedicines);
    
    // Extract and transform all batches - also fix prices here
    const allBatches = medicinesArray.flatMap(medicine => {
      if (medicine.batches && Array.isArray(medicine.batches)) {
        return medicine.batches.map(batch => ({
          id: batch.id,
          batch_number: batch.batch_number,
          medicine_id: medicine.id,
          medicine_name: medicine.brandName || medicine.genericName,
          quantity: batch.quantity || 0,
          // CRITICAL FIX: Parse batch prices as numbers too
          selling_price: parseFloat(batch.selling_price || medicine.averagePrice || 0),
          price: parseFloat(batch.selling_price || medicine.averagePrice || 0),
          expiry_date: batch.expiry_date,
          manufactured_date: batch.manufactured_date,
        }));
      }
      return [];
    });
    
    console.log("All batches with prices:", allBatches);
    setBatches(allBatches);
    
    toast.success('Medicines loaded successfully');
  } catch (error) {
    console.error('Failed to load medicines:', error);
    toast.error('Failed to load available medicines');
  } finally {
    setLoading(false);
  }
};

const handleSaleSubmit = async (saleData) => {
  if (!saleData || saleData.items.length === 0) {
    toast.error('Please add at least one item to the sale');
    return;
  }

  setSubmitting(true);
  try {

    // Format the sale data for your backend - FIXED VERSION
    const completeSaleData = {
      tenantId: tenantId,
      paymentOption: (saleData.payment_option || 'full').toUpperCase(),
      paymentMethod: (saleData.payment_method || paymentInfo.payment_method || 'CASH').toUpperCase(),
      
      invoice_number: saleData.invoice_number,
      items: saleData.items.map(item => ({
        medicine_id: item.medicine_id,
        batch_id: item.batch_id,
        quantity: item.quantity,
        unit_price: parseFloat(item.unit_price) || 0,
        discount: parseFloat(item.discount) || 0,
        subtotal: parseFloat(item.subtotal) || 0
      })),
      
      customerName: saleData.customerName || 'Walk-in Customer',
      customerPhone: saleData.customerPhone || '',
      notes: saleData.notes || '',
      
      subtotal: parseFloat(saleData.subtotal) || saleData.items.reduce((sum, item) => sum + (parseFloat(item.subtotal) || 0), 0),
      discount_amount: parseFloat(saleData.discount) || 0,
      paidAmount: parseFloat(saleData.paidAmount) || 0,
      dueAmount	: parseFloat(saleData.dueAmount	) || (
        (parseFloat(saleData.total_amount) || 0) - (parseFloat(saleData.paidAmount) || 0)
      ),
      total_amount: parseFloat(saleData.total_amount) || (
        saleData.items.reduce((sum, item) => sum + (parseFloat(item.subtotal) || 0), 0) - (parseFloat(saleData.discount) || 0)
      ),
      
      status: 'PENDING',
    };

    console.log("Submitting complete sale data:", completeSaleData);
    
    const response = await cashierService.createSale(completeSaleData);

    toast.success('Sale completed successfully!', {
      description: `Invoice #${completeSaleData.invoice_number}`,
      action: {
        label: 'Print Receipt',
        onClick: () => handlePrintReceipt(completeSaleData)
      }
    });

    // Reset form
    setCustomerInfo({
      customerName: '',
      customerPhone: '',
      customer_email: '',
      notes: ''
    });
    
    // Reload data to update stock
    loadMedicines();
  } catch (error) {
    console.error('Sale error:', error);
    const errorMsg = error.response?.data?.error || 
                    error.response?.data?.details?.[0] || 
                    error.message ||
                    'Failed to complete sale. Please try again.';
    toast.error(errorMsg);
  } finally {
    setSubmitting(false);
  }
};

  const handlePrintReceipt = (receiptData) => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Receipt - ${receiptData.invoice_number}</title>
            <style>
              body { font-family: 'Courier New', monospace; padding: 20px; margin: 0; background: #fff; }
              .receipt { max-width: 300px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 5px; }
              .header { text-align: center; margin-bottom: 20px; border-bottom: 2px dashed #333; padding-bottom: 10px; }
              .header h2 { margin: 0; color: #333; }
              .header p { margin: 5px 0; color: #666; }
              .items { margin-bottom: 20px; }
              .item { border-bottom: 1px dashed #ccc; padding: 8px 0; }
              .item-row { display: flex; justify-content: space-between; margin-bottom: 4px; }
              .item-name { font-weight: bold; }
              .item-details { color: #666; font-size: 0.9em; }
              .total { font-weight: bold; font-size: 1.2em; margin-top: 20px; padding-top: 10px; border-top: 2px solid #333; }
              .total-row { display: flex; justify-content: space-between; margin-bottom: 5px; }
              .footer { text-align: center; margin-top: 30px; font-size: 0.9em; color: #666; border-top: 2px dashed #333; padding-top: 10px; }
              .thank-you { font-size: 1.1em; color: #333; margin-bottom: 5px; }
            </style>
          </head>
          <body>
            <div class="receipt">
              <div class="header">
                <h2>🏥 Pharmacy Name</h2>
                <p>123 Medical Street, City</p>
                <p>Tel: (123) 456-7890</p>
                <p>--------------------------------</p>
                <p><strong>INVOICE: ${receiptData.invoice_number}</strong></p>
                <p>Date: ${format(new Date(), 'yyyy-MM-dd HH:mm')}</p>
              </div>
              
              <div class="items">
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px; font-weight: bold;">
                  <span>Item</span>
                  <span>Amount</span>
                </div>
                ${receiptData.items.map(item => `
                  <div class="item">
                    <div class="item-row item-name">
                      <span>${item.medicine_name || 'Item'}</span>
                      <span>${formatCurrency(item.subtotal)}</span>
                    </div>
                    <div class="item-details">
                      ${item.quantity} x ${formatCurrency(item.unit_price)}
                    </div>
                  </div>
                `).join('')}
              </div>
              
              <div class="total">
                <div class="total-row">
                  <span>Subtotal:</span>
                  <span>${formatCurrency(receiptData.financials.subtotal)}</span>
                </div>
                <div class="total-row">
                  <span>Discount:</span>
                  <span>-${formatCurrency(receiptData.financials.discount_amount)}</span>
                </div>
                <div class="total-row" style="font-size: 1.2em; margin-top: 10px;">
                  <span><strong>TOTAL:</strong></span>
                  <span><strong>${formatCurrency(receiptData.financials.final_amount)}</strong></span>
                </div>
                <div class="total-row">
                  <span>Paid:</span>
                  <span>${formatCurrency(receiptData.payment.paidAmount)}</span>
                </div>
                <div class="total-row">
                  <span>Change:</span>
                  <span>${formatCurrency(receiptData.payment.change_amount)}</span>
                </div>
              </div>
              
              <div style="margin: 20px 0; padding: 10px; background: #f5f5f5; border-radius: 5px;">
                <p><strong>Payment Method:</strong> ${receiptData.payment.method}</p>
                <p><strong>Customer:</strong> ${receiptData.customer.name}</p>
                ${receiptData.customer.phone ? `<p><strong>Phone:</strong> ${receiptData.customer.phone}</p>` : ''}
              </div>
              
              <div class="footer">
                <div class="thank-you">Thank you for your purchase!</div>
                <p>Items sold are not returnable without receipt</p>
                <p style="margin-top: 10px;">🤒 Get Well Soon! 🏥</p>
              </div>
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
    }
  };

  const handleSaveAsDraft = () => {
    const draft = {
      customer: customerInfo,
      payment: paymentInfo,
      timestamp: new Date().toISOString()
    };
    localStorage.setItem('sale_draft', JSON.stringify(draft));
    toast.success('Customer info saved as draft');
  };

  const handleLoadDraft = () => {
    const draft = localStorage.getItem('sale_draft');
    if (draft) {
      try {
        const parsedDraft = JSON.parse(draft);
        setCustomerInfo(parsedDraft.customer || customerInfo);
        setPaymentInfo(parsedDraft.payment || paymentInfo);
        toast.success('Draft loaded successfully');
      } catch (error) {
        toast.error('Failed to load draft');
      }
    } else {
      toast.info('No draft found');
    }
  };

  const handleCancelTransaction = () => {
    if (window.confirm('Are you sure you want to cancel this transaction? All unsaved changes will be lost.')) {
      setCustomerInfo({
        customerName: '',
        customerPhone: '',
        customer_email: '',
        notes: ''
      });
      setPaymentInfo({
        payment_method: 'CASH',
        tax_rate: 16
      });
      toast.info('Transaction cancelled');
    }
  };

  // Filter medicines based on active tab
  const getFilteredMedicines = () => {
    switch(activeTab) {
      case 'low-stock':
        return medicines.filter(m => m.quantity > 0 && m.quantity < 10);
      case 'out-of-stock':
        return medicines.filter(m => m.quantity === 0);
      case 'prescription':
        return medicines.filter(m => m.requires_prescription);
      default:
        return medicines;
    }
  };

  const lowStockMedicines = medicines.filter(m => m.quantity > 0 && m.quantity < 10);
  const outOfStockMedicines = medicines.filter(m => m.quantity === 0);
  const prescriptionMedicines = medicines.filter(m => m.requires_prescription);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-green-600" />
            <p className="text-lg font-medium">Loading medicines...</p>
            <p className="text-sm text-muted-foreground mt-2">Please wait while we fetch available stock</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-r from-green-500 to-green-600 rounded-xl shadow-lg">
              <ShoppingCart className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">New Sale</h1>
              <p className="text-sm text-muted-foreground">
                Process customer transactions • {format(new Date(), 'MMMM dd, yyyy')}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={loadMedicines}
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Refreshing...' : 'Refresh'}
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleLoadDraft}
            >
              <Save className="h-4 w-4 mr-2" />
              Load Draft
            </Button>
            <Button 
              variant="secondary" 
              size="sm"
              onClick={handleSaveAsDraft}
            >
              <Clock className="h-4 w-4 mr-2" />
              Save Draft
            </Button>
          </div>
        </div>

        {/* Customer Info Section */}
        <Card className="border-green-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <User className="h-5 w-5 text-green-600" />
              Customer Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="customerName">Customer Name</Label>
                <Input
                  id="customerName"
                  placeholder="Walk-in Customer"
                  value={customerInfo.customerName}
                  onChange={(e) => setCustomerInfo({...customerInfo, customerName: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="customerPhone">Phone Number</Label>
                <Input
                  id="customerPhone"
                  placeholder="+1234567890"
                  value={customerInfo.customerPhone}
                  onChange={(e) => setCustomerInfo({...customerInfo, customerPhone: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="customer_email">Email</Label>
                <Input
                  id="customer_email"
                  type="email"
                  placeholder="customer@example.com"
                  value={customerInfo.customer_email}
                  onChange={(e) => setCustomerInfo({...customerInfo, customer_email: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Input
                  id="notes"
                  placeholder="Additional notes..."
                  value={customerInfo.notes}
                  onChange={(e) => setCustomerInfo({...customerInfo, notes: e.target.value})}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Medicine Tabs */}
        <div className="flex items-center justify-between">
          <Tabs defaultValue="all" className="w-full" onValueChange={setActiveTab}>
            <TabsList className="grid w-full max-w-md grid-cols-4">
              <TabsTrigger value="all">All ({medicines.length})</TabsTrigger>
              <TabsTrigger value="low-stock" className="text-amber-600">
                Low Stock ({lowStockMedicines.length})
              </TabsTrigger>
              <TabsTrigger value="out-of-stock" className="text-red-600">
                Out ({outOfStockMedicines.length})
              </TabsTrigger>
              <TabsTrigger value="prescription" className="text-blue-600">
                Rx ({prescriptionMedicines.length})
              </TabsTrigger>
            </TabsList>
          </Tabs>
          
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input 
                ref={searchRef}
                placeholder="Search medicines..." 
                className="pl-8 w-[250px]"
              />
            </div>
          </div>
        </div>

        {/* Main Content - MultiMedicineSale Component */}
        <div className="mt-6">
          <MultiMedicineSale
            availableMedicines={getFilteredMedicines()}
            batches={batches}
            onSubmit={handleSaleSubmit}
            onCancel={handleCancelTransaction}
          />
        </div>

        {/* Bottom Stats Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t">
          <div className="flex items-center gap-6">
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Total Medicines</p>
              <p className="text-xl font-bold text-green-600">
                {medicines.length}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Low Stock</p>
              <p className="text-xl font-bold text-amber-600">
                {lowStockMedicines.length}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Out of Stock</p>
              <p className="text-xl font-bold text-red-600">
                {outOfStockMedicines.length}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Requires Rx</p>
              <p className="text-xl font-bold text-blue-600">
                {prescriptionMedicines.length}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <BarChart3 className="h-4 w-4 mr-2" />
              View Reports
            </Button>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filter Inventory
            </Button>
          </div>
        </div>

        {/* Warning for low stock */}
        {lowStockMedicines.length > 0 && (
          <Alert className="bg-amber-50 border-amber-200">
            <AlertCircle className="h-4 w-4 text-amber-600" />
            <AlertTitle className="text-amber-800">Low Stock Alert</AlertTitle>
            <AlertDescription className="text-amber-700">
              {lowStockMedicines.length} medicine(s) are running low on stock. Consider reordering soon.
            </AlertDescription>
          </Alert>
        )}
      </div>
    </DashboardLayout>
  );
};