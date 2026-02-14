import { useState, useEffect, useRef } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '../../../components/ui/alert';
import { cashierService } from '../../../services/cashier.service';
import { Separator } from '@radix-ui/react-select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { ScrollArea } from '../../../components/ui/scroll-area';
import { formatCurrency } from '../../../utils/currency';
import { 
  ShoppingCart, 
  AlertCircle, 
  User, 
  Phone, 
  CreditCard, 
  Receipt,
  Plus,
  Minus,
  Search,
  Calendar,
  Package,
  DollarSign,
  Trash2,
  ShoppingBag,
  Clock,
  Printer,
  Save,
  RefreshCw,
  Filter,
  Tag,
  ChevronDown,
  ChevronUp,
  X,
  CheckCircle,
  BarChart3
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { MultiMedicineSale } from '../../../components/ui/MultiMedicineSale';

export const NewSalePage = () => {
  const [medicines, setMedicines] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  
  // Customer info state
  const [customerInfo, setCustomerInfo] = useState({
    customer_name: '',
    customer_phone: '',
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
    loadBatches();
    // Focus search input on load
    if (searchRef.current) {
      searchRef.current.focus();
    }
  }, []);

  const loadMedicines = async () => {
    try {
      setLoading(true);
      const response = await cashierService.getMedicines();
      const medicinesArray = Array.isArray(response) ? response : response?.data || [];
      setMedicines(medicinesArray);
      toast.success('Medicines loaded successfully');
    } catch (error) {
      console.error('Failed to load medicines:', error);
      toast.error('Failed to load available medicines');
    } finally {
      setLoading(false);
    }
  };

  const loadBatches = async () => {
    try {
      const response = await cashierService.getAvailableBatches();
      setBatches(Array.isArray(response) ? response : response?.data || []);
    } catch (error) {
      console.error('Failed to load batches:', error);
    }
  };

  const handleSaleSubmit = async (saleData) => {
    if (!saleData || saleData.items.length === 0) {
      toast.error('Please add at least one item to the sale');
      return;
    }

    setSubmitting(true);
    try {
      // Merge customer info and payment info
      const completeSaleData = {
        ...saleData,
        customer: {
          name: customerInfo.customer_name || 'Walk-in Customer',
          phone: customerInfo.customer_phone,
          email: customerInfo.customer_email
        },
        tax_rate: paymentInfo.tax_rate,
        notes: customerInfo.notes || saleData.notes
      };

      const response = await cashierService.createSale(completeSaleData);

      toast.success('Sale completed successfully!', {
        description: `Invoice #${response.data?.sale?.invoice_number || response.sale?.invoice_number || 'N/A'}`,
        action: {
          label: 'Print Receipt',
          onClick: () => handlePrintReceipt(response.data?.receipt || response.receipt)
        }
      });

      // Reset form
      setCustomerInfo({
        customer_name: '',
        customer_phone: '',
        customer_email: '',
        notes: ''
      });
      
      // Reload data
      loadMedicines();
      loadBatches();
    } catch (error) {
      console.error('Sale error:', error);
      const errorMsg = error.response?.data?.error || error.response?.data?.details?.[0] || 'Failed to complete sale. Please try again.';
      toast.error(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePrintReceipt = (receiptData) => {
    // Create a printable receipt
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Receipt - ${receiptData?.invoice_number || 'Sale'}</title>
            <style>
              body { font-family: monospace; padding: 20px; }
              .receipt { width: 300px; margin: 0 auto; }
              .header { text-align: center; margin-bottom: 20px; }
              .item { border-bottom: 1px dashed #ccc; padding: 5px 0; }
              .total { font-weight: bold; font-size: 1.2em; margin-top: 20px; }
              .footer { text-align: center; margin-top: 30px; font-size: 0.9em; color: #666; }
            </style>
          </head>
          <body>
            <div class="receipt">
              <div class="header">
                <h2>Pharmacy Name</h2>
                <p>INVOICE: ${receiptData?.invoice_number || ''}</p>
                <p>Date: ${format(new Date(), 'yyyy-MM-dd HH:mm')}</p>
              </div>
              ${receiptData?.items?.map(item => `
                <div class="item">
                  <div>${item.medicine_name} x${item.quantity}</div>
                  <div>${item.unit_price.toFixed(2)} x ${item.quantity} = ${item.subtotal.toFixed(2)}</div>
                </div>
              `).join('')}
              <div class="total">
                <p>Total: $${receiptData?.financials?.final_amount || '0.00'}</p>
                <p>Payment: ${receiptData?.payment?.method || 'CASH'}</p>
                ${receiptData?.payment?.paid_amount && receiptData.payment.paid_amount < receiptData.financials?.final_amount ? 
                  `<p>Partial Payment: $${receiptData.payment.paid_amount.toFixed(2)}</p>
                   <p>Due: $${(receiptData.financials.final_amount - receiptData.payment.paid_amount).toFixed(2)}</p>` : ''}
              </div>
              <div class="footer">
                <p>Thank you for your purchase!</p>
                <p>Customer: ${receiptData?.customer?.name || 'Walk-in'}</p>
              </div>
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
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
      const parsedDraft = JSON.parse(draft);
      setCustomerInfo(parsedDraft.customer || customerInfo);
      setPaymentInfo(parsedDraft.payment || paymentInfo);
      toast.success('Draft loaded successfully');
    } else {
      toast.info('No draft found');
    }
  };

  const handleCancelTransaction = () => {
    if (window.confirm('Are you sure you want to cancel this transaction? All unsaved changes will be lost.')) {
      setCustomerInfo({
        customer_name: '',
        customer_phone: '',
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

  const lowStockMedicines = medicines.filter(m => m.quantity > 0 && m.quantity < 10);
  const outOfStockMedicines = medicines.filter(m => m.quantity === 0);
  const prescriptionMedicines = medicines.filter(m => m.requires_prescription);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p className="text-lg">Loading medicines...</p>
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
            <div className="p-3 bg-gradient-to-r from-green-500 to-green-600 rounded-xl">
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
              onClick={() => {
                loadMedicines();
                loadBatches();
              }}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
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

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - MultiMedicineSale Component */}
          <div className="lg:col-span-2">
            <MultiMedicineSale
              availableMedicines={medicines}
              batches={batches}
              onSubmit={handleSaleSubmit}
              onCancel={handleCancelTransaction}
            />
          </div>

        </div>

        {/* Bottom Stats Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t">
          <div className="flex items-center gap-6">
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Total Medicines</p>
              <p className="text-xl font-bold">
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
      </div>
    </DashboardLayout>
  );
};