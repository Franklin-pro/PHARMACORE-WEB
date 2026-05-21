import { useState, useEffect, useCallback } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Badge } from '../../../components/ui/badge';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/select';
import { ownerService } from '../../../services/owner.service';
import { 
  DollarSign, 
  TrendingUp, 
  ShoppingCart, 
  Users, 
  Search, 
  Download, 
  ArrowUpDown,
  Eye,
  Printer,
  RefreshCw,
  Loader2,
  CreditCard,
  Banknote,
  Smartphone,
  Shield,
  Calendar
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { toast } from 'sonner';
import { useCurrency } from '../../../hooks/useCurrency';
import { useAuth } from '../../../hooks/useAuth';
import { formatDateTime, formatDate } from '../../../utils/dateFormat';

// Format numbers with K (thousands) and M (millions)
const formatNumberCompact = (value) => {
  if (value >= 1000000) {
    return (value / 1000000).toFixed(1) + 'M';
  }
  if (value >= 1000) {
    return (value / 1000).toFixed(1) + 'K';
  }
  return value.toFixed(0);
};

const normalizeSaleItem = (item = {}) => ({
  id: item.id,
  medicineId: item.medicineId || item.medicine_id,
  medicineBrandName: item.medicineBrandName || item.medicine_brand_name || item.product_name || item.brand_name,
  medicineGenericName: item.medicineGenericName || item.medicine_generic_name || item.generic_name,
  batchNumber: item.batchNumber || item.batch_number || item.product_code,
  quantity: Number(item.quantity || 0),
  unitPrice: Number(item.unitPrice || item.unit_price || item.price || 0),
  subtotal: Number(item.subtotal || item.total || 0),
});

const normalizeSale = (sale = {}) => {
  const rawItems = Array.isArray(sale.saleItems)
    ? sale.saleItems
    : Array.isArray(sale.SaleItems)
      ? sale.SaleItems
      : [];

  return {
    id: sale.saleId || sale.id,
    saleId: sale.saleId || sale.id,
    invoiceNumber: sale.invoiceNumber || sale.invoice_number || sale.id,
    customerName: sale.customerName || sale.customer_name || 'Walk-in Customer',
    customerPhone: sale.customerPhone || sale.customer_phone || '',
    cashier: sale.cashier || sale.Cashier || {},
    accountant: sale.accountant || sale.Accountant || sale.approvedBy || sale.approved_by || {},
    accountantName: sale.accountantName || sale.accountant_name || sale.approvedByName || sale.approved_by_name || '',
    paymentMethod: sale.paymentMethod || sale.payment_method || 'CASH',
    paymentOption: sale.paymentOption || sale.payment_option || 'FULL',
    status: sale.status || 'COMPLETED',
    paidAmount: Number(sale.paidAmount || sale.paid_amount || sale.totalAmount || sale.total_amount || 0),
    totalAmount: Number(sale.totalAmount || sale.total_amount || sale.final_amount || 0),
    discountAmount: Number(sale.discountAmount || sale.discount_amount || 0),
    createdAt: sale.createdAt || sale.created_at,
    saleItems: rawItems.map(normalizeSaleItem),
  };
};

const extractSales = (payload) => {
  if (Array.isArray(payload)) return payload.map(normalizeSale);
  if (Array.isArray(payload?.results)) return payload.results.map(normalizeSale);
  if (Array.isArray(payload?.data)) return payload.data.map(normalizeSale);
  if (Array.isArray(payload?.data?.results)) return payload.data.results.map(normalizeSale);
  return [];
};

const extractPharmacyInfo = (payload = {}, fallbackName = '') => {
  const data = payload?.data || payload;
  const pharmacy = data?.pharmacy?.selectedPharmacy || data?.selectedPharmacy || data?.pharmacy || data;

  return {
    name: pharmacy?.tenantName || pharmacy?.name || pharmacy?.pharmacy_name || fallbackName || 'Pharmacy',
    address: pharmacy?.address || pharmacy?.pharmacy_address || '',
    phone: pharmacy?.phone || pharmacy?.phoneNumber || pharmacy?.phone_number || pharmacy?.tenantPhone || pharmacy?.tenant_phone || '',
  };
};

const getSaleStaffName = (sale = {}) => (
  sale.cashier?.name ||
  sale.Cashier?.name ||
  sale.accountant?.name ||
  sale.Accountant?.name ||
  sale.accountantName ||
  sale.accountant_name ||
  sale.approvedBy?.name ||
  sale.approved_by?.name ||
  sale.createdBy?.name ||
  sale.created_by?.name ||
  'Unknown'
);

// Simple DateRangePicker component since the import is failing
const SimpleDateRangePicker = ({ value, onChange, className }) => {
  return (
    <div className={`flex gap-2 ${className}`}>
      <div className="flex-1">
        {/* <label className="text-xs text-muted-foreground">From</label> */}
        <Input
          type="date"
          value={value.from ? formatDate(value.from) : ''}
          onChange={(e) => onChange({ 
            ...value, 
            from: e.target.value ? new Date(e.target.value) : null 
          })}
          placeholder="Start Date"
        />
      </div>
      <div className="flex-1">
        {/* <label className="text-xs text-muted-foreground">To</label> */}
        <Input
          type="date"
          value={value.to ? formatDate(value.to) : ''}
          onChange={(e) => onChange({ 
            ...value, 
            to: e.target.value ? new Date(e.target.value) : null 
          })}
          placeholder="End Date"
        />
      </div>
    </div>
  );
};

// Simple Modal Components
const SaleDetailsModal = ({ sale, open, onClose }) => {
  const { formatCurrency } = useCurrency();
  
  if (!open || !sale) return null;
  
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Sale Details - {sale.invoiceNumber || sale.id}</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>✕</Button>
        </div>
        
        <div className="space-y-6">
          {/* Sale Info */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Date</p>
              <p className="font-medium">{formatDateTime(sale.createdAt)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <Badge variant={sale.status === 'COMPLETED' ? 'default' : 'secondary'}>
                {sale.status || 'COMPLETED'}
              </Badge>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Payment Method</p>
              <p className="font-medium">{sale.paymentMethod || 'CASH'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Cashier</p>
              <p className="font-medium">{getSaleStaffName(sale)}</p>
            </div>
          </div>

          {/* Customer Info */}
          <div className="border rounded-lg p-4">
            <h3 className="font-semibold mb-2">Customer Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Name</p>
                <p className="font-medium">{sale.customerName || 'Walk-in Customer'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Phone</p>
                <p className="font-medium">{sale.customerPhone || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div>
            <h3 className="font-semibold mb-2">Items Purchased</h3>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Quantity</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sale.saleItems?.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{item.medicineBrandName}</div>
                        {item.batchNumber && (
                          <div className="text-xs text-muted-foreground">
                            Batch: {item.batchNumber}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(item.unitPrice)}
                    </TableCell>
                    <TableCell className="text-right">{item.quantity}</TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(item.subtotal || item.unitPrice * item.quantity)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Totals */}
          <div className="border-t pt-4">
            <div className="flex justify-end">
              <div className="w-64 space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total:</span>
                  <span className="font-bold">{formatCurrency(sale.totalAmount)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const PrintReceipt = ({ sale, open, onClose, pharmacyInfo }) => {
  const { formatCurrency } = useCurrency();
  
  if (!open || !sale) return null;

  const receiptPharmacy = {
    name: pharmacyInfo?.name || 'Pharmacy',
    address: pharmacyInfo?.address || '',
    phone: pharmacyInfo?.phone || '',
  };
  const paidAmount = Number(sale.paidAmount || sale.paid_amount || 0);
  const totalAmount = Number(sale.totalAmount || sale.total_amount || 0);
  const dueAmount = Math.max(totalAmount - paidAmount, 0);
  const paymentMethod = sale.paymentMethod || sale.payment_method || 'CASH';
  const paymentOption = sale.paymentOption || sale.payment_option || 'FULL';
  
  const handlePrint = () => {
    const printContent = document.getElementById('receipt-content')?.innerHTML;
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Receipt - ${sale.invoiceNumber || sale.id}</title>
          <style>
            body { font-family: monospace; padding: 20px; max-width: 300px; margin: 0 auto; }
            .header { text-align: center; margin-bottom: 20px; }
            .items { width: 100%; margin: 20px 0; }
            .items td { padding: 5px 0; }
            .total { border-top: 1px dashed #000; padding-top: 10px; margin-top: 10px; }
            .text-right { text-align: right; }
            .footer { text-align: center; margin-top: 30px; font-size: 12px; }
          </style>
        </head>
        <body>
          ${printContent}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Print Receipt</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>✕</Button>
        </div>

        <div id="receipt-content" className="font-mono text-sm p-4">
          {/* Store Header */}
          <div className="header text-center mb-4">
            <h2 className="font-bold text-lg">{receiptPharmacy.name}</h2>
            {receiptPharmacy.address && <p>{receiptPharmacy.address}</p>}
            {receiptPharmacy.phone && <p>Tel: {receiptPharmacy.phone}</p>}
          </div>

          {/* Receipt Info */}
          <div className="mb-4">
            <p>Receipt No: {sale.invoiceNumber || sale.id}</p>
            <p>Date: {formatDateTime(sale.createdAt)}</p>
            {/* <p>Cashier: {getSaleStaffName(sale)}</p> */}
            <p>Customer: {sale.customerName || 'Walk-in Customer'}</p>
          </div>

          {/* Items */}
          <table className="items w-full mb-4">
            <thead>
              <tr className="border-b">
                <th className="text-left">Item</th>
                <th className="text-right">Qty</th>
                <th className="text-right">Price</th>
                <th className="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {sale.saleItems?.map((item, index) => (
                <tr key={index}>
                  <td>{item.medicineBrandName}</td>
                  <td className="text-right">{item.quantity}</td>
                  <td className="text-right">{formatCurrency(item.unitPrice)}</td>
                  <td className="text-right">
                    {formatCurrency(item.subtotal || item.unitPrice * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals */}
          <div className="total">
            <div className="flex justify-between font-bold text-base">
              <span>TOTAL:</span>
              <span>{formatCurrency(totalAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span>Paid:</span>
              <span>{formatCurrency(paidAmount)}</span>
            </div>
            {dueAmount > 0 && (
              <div className="flex justify-between">
                <span>Due:</span>
                <span>{formatCurrency(dueAmount)}</span>
              </div>
            )}
          </div>

          {/* Payment Info */}
          <div className="mt-4">
            <p>Payment Method: {paymentMethod}</p>
            <p>Payment Option: {paymentOption}</p>
          </div>

          {/* Footer */}
          <div className="footer mt-6 text-center text-xs">
            <p>Thank you for your purchase!</p>
            <p>This serves as your official receipt</p>
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>
        </div>
      </div>
    </div>
  );
};

export const SalesPage = () => {
  const { formatCurrency } = useCurrency();
  const { currentTenantName, user, tenantSwitchVersion } = useAuth();
  const [sales, setSales] = useState([]);
  const [filteredSales, setFilteredSales] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateRange, setDateRange] = useState({
    from: new Date(new Date().setDate(new Date().getDate() - 30)),
    to: new Date()
  });
  const [paymentFilter, setPaymentFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortConfig, setSortConfig] = useState({ key: 'createdAt', direction: 'desc' });
  const [stats, setStats] = useState({
    totalSales: 0,
    totalRevenue: 0,
    averageOrderValue: 0,
    uniqueCustomers: 0,
    totalItems: 0,
    refundedAmount: 0
  });
  const [chartData, setChartData] = useState({
    daily: [],
    method: []
  });
  const [pharmacyInfo, setPharmacyInfo] = useState(() => extractPharmacyInfo(user, currentTenantName));
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedSale, setSelectedSale] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  });

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  const loadPharmacyInfo = useCallback(async () => {
    const fallbackName = currentTenantName || user?.tenant_name || user?.pharmacy_name || '';
    setPharmacyInfo(extractPharmacyInfo(user, fallbackName));

    try {
      const response = await ownerService.getPharmacySettings();
      setPharmacyInfo(extractPharmacyInfo(response, fallbackName));
    } catch (settingsError) {
      try {
        const response = await ownerService.getSettingsConsolidated();
        setPharmacyInfo(extractPharmacyInfo(response, fallbackName));
      } catch (overviewError) {
        console.error('Failed to load pharmacy receipt info:', overviewError);
      }
    }
  }, [currentTenantName, user]);

  // Load sales data
  const loadSalesData = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      
      const filters = {
        startDate: dateRange.from?.toISOString().split('T')[0],
        endDate: dateRange.to?.toISOString().split('T')[0],
        paymentMethod: paymentFilter !== 'ALL' ? paymentFilter : undefined,
        status: statusFilter !== 'ALL' ? statusFilter : undefined,
        page,
        page_size: pagination.limit
      };

      // Filter out undefined values
      Object.keys(filters).forEach(key => 
        filters[key] === undefined && delete filters[key]
      );

      // Fetch data using your actual API endpoints
      const [dashboardResponse, salesResponse, paymentResponse, trendResponse] = await Promise.all([
        ownerService.getSalesDashboard(filters).catch(() => null),
        ownerService.getSalesSummary(filters).catch(() => null),
        ownerService.getSalesPaymentDistribution(filters).catch(() => null),
        ownerService.getSalesDailyTrend(filters).catch(() => null)
      ]);

      // Process dashboard data
      if (dashboardResponse) {
        // Handle the JSON data you provided
        if (dashboardResponse.summary) {
          setStats({
            totalSales: dashboardResponse.summary.totalSales || 0,
            totalRevenue: parseFloat(dashboardResponse.summary.totalRevenue || 0),
            averageOrderValue: parseFloat(dashboardResponse.summary.averageOrderValue || 0),
            uniqueCustomers: dashboardResponse.summary.uniqueCustomers || 0,
            totalItems: (dashboardResponse.recentSales?.results || []).reduce((sum, sale) => {
              const normalizedSale = normalizeSale(sale);
              return sum + normalizedSale.saleItems.reduce((itemSum, item) => itemSum + item.quantity, 0);
            }, 0),
            refundedAmount: 0
          });
        }

        // Process chart data from the JSON
        if (dashboardResponse.salesTrend) {
          setChartData(prev => ({
            ...prev,
            daily: dashboardResponse.salesTrend.labels.map((label, index) => ({
              date: label,
              sales: Number(dashboardResponse.salesTrend.data[index] || 0) > 0 ? 1 : 0,
              revenue: formatCurrency(Number(dashboardResponse.salesTrend.data[index] || 0))
            }))
          }));
        }

        if (dashboardResponse.paymentDistribution) {
          setChartData(prev => ({
            ...prev,
            method: (dashboardResponse.paymentDistribution.distribution || []).map((item) => ({
              name: item.method,
              value: item.count,
              percentage: item.percentage,
              amount: Number(item.amount || 0),
            }))
          }));
        }

        // Set sales from recentSales
        if (dashboardResponse.recentSales) {
          const normalizedSales = extractSales(dashboardResponse.recentSales);
          setSales(normalizedSales);
          setFilteredSales(normalizedSales);
          setPagination({
            page: 1,
            limit: dashboardResponse.recentSales.count || normalizedSales.length || 20,
            total: dashboardResponse.recentSales.count || normalizedSales.length,
            pages: 1
          });
        }
      }

      // Process sales list from getSalesSummary if available
      const normalizedSalesSummary = extractSales(salesResponse);
      if (normalizedSalesSummary.length > 0) {
        setSales(normalizedSalesSummary);
        setFilteredSales(normalizedSalesSummary);
        setPagination({
          page: salesResponse.page || 1,
          limit: salesResponse.page_size || 20,
          total: salesResponse.count || normalizedSalesSummary.length,
          pages: Math.ceil((salesResponse.count || normalizedSalesSummary.length) / (salesResponse.page_size || 20))
        });
      }

      // Process payment distribution
      if (paymentResponse && paymentResponse.distribution) {
        setChartData(prev => ({
          ...prev,
          method: paymentResponse.distribution.map(item => ({
            name: item.method,
            value: item.count,
            percentage: item.percentage,
            amount: formatCurrency(Number(item.amount || 0))
          }))
        }));
      }

      // Process sales trend
      if (trendResponse) {
        if (trendResponse.labels) {
          setChartData(prev => ({
            ...prev,
            daily: trendResponse.labels.map((label, index) => ({
              date: label,
              sales: trendResponse.data[index] || 0,
              revenue: trendResponse.revenue?.[index] || 0
            }))
          }));
        }
      }

    } catch (error) {
      console.error('Failed to load sales data:', error);
      toast.error('Failed to load sales data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [dateRange, paymentFilter, statusFilter, pagination.limit]);

  // Initial load
  useEffect(() => {
    loadSalesData(1);
  }, []);

  useEffect(() => {
    loadPharmacyInfo();
  }, [loadPharmacyInfo, tenantSwitchVersion]);

  // Filter sales locally
  useEffect(() => {
    if (!sales.length) return;

    let filtered = [...sales];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(sale =>
        (sale.customerName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (sale.customerPhone || '').includes(searchTerm) ||
        (sale.id || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (sale.invoiceNumber || '').toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Payment filter
    if (paymentFilter !== 'ALL') {
      filtered = filtered.filter(sale => 
        (sale.paymentMethod || '').toUpperCase() === paymentFilter
      );
    }

    // Status filter
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter(sale => 
        (sale.status || 'COMPLETED').toUpperCase() === statusFilter
      );
    }

    // Date filter
    if (dateRange.from && dateRange.to) {
      filtered = filtered.filter(sale => {
        const saleDate = new Date(sale.createdAt);
        return saleDate >= dateRange.from && saleDate <= dateRange.to;
      });
    }

    // Sort
    filtered.sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];
      
      if (sortConfig.key === 'totalAmount' || sortConfig.key === 'paidAmount') {
        aVal = parseFloat(aVal || 0);
        bVal = parseFloat(bVal || 0);
      }
      
      if (sortConfig.key === 'createdAt') {
        aVal = new Date(aVal).getTime();
        bVal = new Date(bVal).getTime();
      }
      
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    setFilteredSales(filtered);
  }, [sales, searchTerm, paymentFilter, statusFilter, dateRange, sortConfig]);

  // Handle refresh
  const handleRefresh = async () => {
    setRefreshing(true);
    await loadSalesData(pagination.page);
  };

  // Handle sort
  const handleSort = (key) => {
    setSortConfig({
      key,
      direction: sortConfig.key === key && sortConfig.direction === 'desc' ? 'asc' : 'desc'
    });
  };

  // Export sales
  const exportSales = async () => {
    try {
      toast.loading('Preparing export...');
      
      const filters = {
        start_date: dateRange.from?.toISOString().split('T')[0],
        end_date: dateRange.to?.toISOString().split('T')[0],
        paymentMethod: paymentFilter !== 'ALL' ? paymentFilter : undefined
      };

      const response = await ownerService.exportSales(filters);
      
      // Handle CSV export
      if (response) {
        // If response is already CSV data
        const blob = new Blob([response], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sales-report-${formatDate(new Date())}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      }
      
      toast.dismiss();
      toast.success('Export completed successfully');
    } catch (error) {
      console.error('Export failed:', error);
      toast.dismiss();
      toast.error('Failed to export sales data');
    }
  };

  // View sale details
  const viewSaleDetails = (sale) => {
    setSelectedSale(sale);
    setShowDetailsModal(true);
  };

  // Print receipt
  const printReceipt = (sale) => {
    setSelectedSale(sale);
    setShowReceipt(true);
  };

  // Get payment method icon
  const getPaymentIcon = (method) => {
    switch (method?.toUpperCase()) {
      case 'CASH':
        return <Banknote className="h-4 w-4" />;
      case 'CARD':
        return <CreditCard className="h-4 w-4" />;
      case 'BANK_TRANSFER':
        return <CreditCard className="h-4 w-4" />;
      case 'MOBILE':
        return <Smartphone className="h-4 w-4" />;
      case 'INSURANCE':
        return <Shield className="h-4 w-4" />;
      default:
        return <DollarSign className="h-4 w-4" />;
    }
  };

  // Get status badge
  const getStatusBadge = (status) => {
    const variants = {
      COMPLETED: 'default',
      FULL: 'default',
      PENDING: 'secondary',
      CANCELLED: 'destructive',
      REFUNDED: 'outline',
      PARTIAL:'secondary'
    };
    return <Badge variant={variants[status] || 'default'}>{status || 'COMPLETED'}</Badge>;
  };

  if (loading && !refreshing) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-muted-foreground">Loading sales data...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">Sales Management</h1>
            <p className="text-muted-foreground mt-1">
              Track and manage all sales transactions
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              onClick={handleRefresh}
              disabled={refreshing}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button onClick={exportSales}>
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Date Range */}
              <div className="col-span-1 md:col-span-2">
                <SimpleDateRangePicker
                  value={dateRange}
                  onChange={setDateRange}
                  className="w-full"
                />
              </div>

              {/* Payment Method Filter */}
              <Select value={paymentFilter} onValueChange={setPaymentFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Payment Method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Payment Methods</SelectItem>
                  <SelectItem value="CASH">Cash</SelectItem>
                  <SelectItem value="CARD">Card</SelectItem>
                  <SelectItem value="BANK_TRANSFER">Bank Transfer</SelectItem>
                  <SelectItem value="MOBILE">Mobile Payment</SelectItem>
                  <SelectItem value="INSURANCE">Insurance</SelectItem>
                </SelectContent>
              </Select>

              {/* Status Filter */}
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Status</SelectItem>
                  <SelectItem value="COMPLETED">Completed</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                  <SelectItem value="REFUNDED">Refunded</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center justify-between">
                Total Sales
                <ShoppingCart className="h-4 w-4 text-muted-foreground" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalSales}</div>
              <p className="text-xs text-muted-foreground mt-1">Transactions</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center justify-between">
                Revenue
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(stats.totalRevenue)}</div>
              <p className="text-xs text-muted-foreground mt-1">Total earnings</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center justify-between">
                Avg. Order Value
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(stats.averageOrderValue)}</div>
              <p className="text-xs text-muted-foreground mt-1">Per transaction</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center justify-between">
                Customers
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.uniqueCustomers}</div>
              <p className="text-xs text-muted-foreground mt-1">Unique customers</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center justify-between">
                Items Sold
                <ShoppingCart className="h-4 w-4 text-muted-foreground" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalItems}</div>
              <p className="text-xs text-muted-foreground mt-1">Total items</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center justify-between">
                Refunds
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {formatCurrency(stats.refundedAmount)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Refunded amount</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Sales Trend Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Sales Trend (Last 7 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData.daily}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis tickFormatter={formatNumberCompact} />
                  <Tooltip 
                    formatter={(value, name) => [
                      name === 'revenue' ? formatCurrency(value) : formatCurrency(value),
                      name === 'revenue' ? 'Revenue' : 'Sales Count'
                    ]}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="sales" 
                    stroke="#3b82f6" 
                    strokeWidth={2} 
                    name="Sales Count"
                    dot={{ r: 4 }}
                  />
                  {chartData.daily.some(d => d.revenue > 0) && (
                    <Line 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="#10b981" 
                      strokeWidth={2} 
                      name="Revenue"
                      dot={{ r: 4 }}
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Payment Methods Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Payment Methods Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              {chartData.method && chartData.method.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={chartData.method}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percentage }) => `${name} (${percentage}%)`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {chartData.method.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value, name) => {
                        if (name === 'amount') {
                          return [formatCurrency(value), 'Amount'];
                        }
                        if (name === 'value') {
                          return [value, 'Count'];
                        }
                        return [value, name];
                      }}
                      contentStyle={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                        border: '1px solid #ccc',
                        borderRadius: '4px'
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  No payment method data available
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sales Table */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <CardTitle>Sales Transactions</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  Showing {filteredSales.length} of {pagination.total} transactions
                </p>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:flex-initial">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search sales..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 w-full sm:w-64"
                  />
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">#</TableHead>
                    <TableHead>
                      <Button variant="ghost" onClick={() => handleSort('invoiceNumber')}>
                        Invoice No.
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>
                      <Button variant="ghost" onClick={() => handleSort('totalAmount')}>
                        Amount
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Cashier</TableHead>
                    <TableHead>
                      <Button variant="ghost" onClick={() => handleSort('createdAt')}>
                        Date
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSales.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
                        No sales transactions found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredSales.map((sale, index) => (
                      <TableRow key={sale.id || sale.saleId}>
                        <TableCell className="font-medium">
                          {((pagination.page - 1) * pagination.limit) + index + 1}
                        </TableCell>
                        <TableCell className="font-mono text-sm">
                          {sale.invoiceNumber || sale.id?.substring(0, 8) || 'N/A'}
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">
                              {sale.customerName || 'Walk-in Customer'}
                            </div>
                            {sale.customer_phone && (
                              <div className="text-xs text-muted-foreground">
                                {sale.customerPhone}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                          {sale.saleItems?.length || 0} items
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">
                            {formatCurrency(sale.totalAmount || sale.paidAmount || 0)}
                        </div>
                          {sale.discountAmount > 0 && (
                            <div className="text-xs text-green-600">
                              -{formatCurrency(sale.discountAmount)} off
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            {getPaymentIcon(sale.paymentMethod)}
                            <span className="text-sm">
                              {sale.paymentMethod || 'CASH'}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(sale.status)}
                        </TableCell>
                        <TableCell>
                          {getSaleStaffName(sale)}
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {formatDateTime(sale.createdAt)}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => viewSaleDetails(sale)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => printReceipt(sale)}
                            >
                              <Printer className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex items-center justify-between mt-4">
                <div className="text-sm text-muted-foreground">
                  Page {pagination.page} of {pagination.pages}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const newPage = pagination.page - 1;
                      setPagination(prev => ({ ...prev, page: newPage }));
                      loadSalesData(newPage);
                    }}
                    disabled={pagination.page === 1}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const newPage = pagination.page + 1;
                      setPagination(prev => ({ ...prev, page: newPage }));
                      loadSalesData(newPage);
                    }}
                    disabled={pagination.page === pagination.pages}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Modals */}
        {showDetailsModal && (
          <SaleDetailsModal
            sale={selectedSale}
            open={showDetailsModal}
            onClose={() => setShowDetailsModal(false)}
          />
        )}

        {showReceipt && (
          <PrintReceipt
            sale={selectedSale}
            open={showReceipt}
            onClose={() => setShowReceipt(false)}
            pharmacyInfo={pharmacyInfo}
          />
        )}
      </div>
    </DashboardLayout>
  );
};
