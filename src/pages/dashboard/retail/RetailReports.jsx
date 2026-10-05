import React, { useEffect, useState } from 'react';
import { retailsService } from '../../../services/retails.service';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { RetailDashboardLayout } from '../../../components/layout/RetailDashboardLayout';
import { CalendarIcon, TrendingUp, TrendingDown, Package, AlertTriangle, Building, CreditCard, Users, Download, Printer } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../components/ui/table';
import { Badge } from '../../../components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/select';
import { formatCurrency as formatCurrencyAmount } from '../../../utils/currency';
import { useCurrency } from '../../../hooks/useCurrency';
import { toast } from 'sonner';

function RetailReports() {
  const { currency, resolveCurrencyFromApi } = useCurrency();
  const [reportData, setReportData] = useState({
    sales: [],
    expenses: [],
    stock: [],
    expiredStocks: [],
    expiringStocks: [],
    summary: {
      totalSales: 0,
      totalExpenses: 0,
      netProfit: 0
    },
    dateRange: {
      start_date: '',
      end_date: ''
    },
    isCollaborativeRetail: false
  });
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [planBlocked, setPlanBlocked] = useState(false);
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: '',
  });
  const [reportView, setReportView] = useState('sales'); // 'sales', 'expenses', 'stock', 'expiring', 'expired'

  // Set default dates (last 30 days)
  useEffect(() => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 30);
    
    setDateRange({
      startDate: start.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0],
    });
  }, []);

  const loadData = async (startDate, endDate) => {
    try {
      setLoading(true);
      const response = await retailsService.getReports(startDate, endDate);
      resolveCurrencyFromApi(response, 'RWF');
      
      // Handle the new API response structure
      const apiData = response.data || response;
      
      setReportData({
        sales: apiData.sales || [],
        expenses: apiData.expenses || [],
        stock: apiData.stock || [],
        expiredStocks: apiData.expiredStocks || [],
        expiringStocks: apiData.expiringStocks || [],
        summary: apiData.summary || { totalSales: 0, totalExpenses: 0, netProfit: 0 },
        dateRange: apiData.dateRange || { start_date: startDate, end_date: endDate },
        isCollaborativeRetail: apiData.isCollaborativeRetail || false
      });
    } catch (error) {
      console.error('Error fetching reports:', error);
      const detail = error.response?.data?.detail || '';
      if (detail.toLowerCase().includes('advanced_reports')) {
        setPlanBlocked(true);
        return;
      }
      setReportData({
        sales: [],
        expenses: [],
        stock: [],
        expiredStocks: [],
        expiringStocks: [],
        summary: { totalSales: 0, totalExpenses: 0, netProfit: 0 },
        dateRange: { start_date: startDate, end_date: endDate },
        isCollaborativeRetail: false
      });
    } finally {
      setLoading(false);
    }
  };

  // Download PDF Report
  // Updated downloadPDFReport function in RetailReports component
const downloadPDFReport = async () => {
  try {
    setDownloading(true);
    
    // Call the download API without tenantId (it's added by interceptor)
    const blob = await retailsService.downloadReport(
      'pdf',
      dateRange.startDate,
      dateRange.endDate
    );
    
    // Create a URL for the blob
    const url = window.URL.createObjectURL(blob);
    
    // Create a link element and trigger download
    const link = document.createElement('a');
    link.href = url;
    link.download = `financial-report-${dateRange.startDate}-to-${dateRange.endDate}.pdf`;
    document.body.appendChild(link);
    link.click();
    
    // Clean up
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    
    toast.success('PDF report downloaded successfully');
  } catch (error) {
    console.error('Error downloading PDF:', error);
    toast.error('Failed to download PDF report. Please try again.');
  } finally {
    setDownloading(false);
  }
};

  // Print Report
  const handlePrint = () => {
    window.print();
  };

  useEffect(() => {
    if (dateRange.startDate && dateRange.endDate) {
      loadData(dateRange.startDate, dateRange.endDate);
    }
  }, [dateRange.startDate, dateRange.endDate]);

  const handleDateChange = (e) => {
    const { name, value } = e.target;
    setDateRange(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleApplyFilters = () => {
    if (dateRange.startDate && dateRange.endDate) {
      loadData(dateRange.startDate, dateRange.endDate);
    }
  };

  const handleResetFilters = () => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 30);
    
    const defaultDateRange = {
      startDate: start.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0],
    };
    
    setDateRange(defaultDateRange);
  };

  const handleQuickRange = (days) => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - days);
    
    setDateRange({
      startDate: start.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0],
    });
  };

  // Format currency
  const formatCurrency = (amount) => {
    return formatCurrencyAmount(amount, currency || 'RWF');
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'N/A';
    return date.toLocaleDateString('en-RW', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Format date for display
  const formatDisplayDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';
    return date.toLocaleDateString('en-RW', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // Get payment status badge
  const getPaymentStatusBadge = (status) => {
    switch (status) {
      case 'PAID':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Paid</Badge>;
      case 'PENDING':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Pending</Badge>;
      case 'PARTIAL':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Partial</Badge>;
      case 'OVERPAID':
        return <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-100">Overpaid</Badge>;
      default:
        return <Badge variant="outline">{status || 'N/A'}</Badge>;
    }
  };

  // Get payment method badge
  const getPaymentMethodBadge = (method) => {
    switch (method) {
      case 'CASH':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Cash</Badge>;
      case 'INSURANCE':
        return <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-100">Insurance</Badge>;
      case 'CARD':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Card</Badge>;
      case 'MOBILE':
        return <Badge className="bg-indigo-100 text-indigo-800 hover:bg-indigo-100">Mobile</Badge>;
      default:
        return <Badge variant="outline">{method || 'N/A'}</Badge>;
    }
  };

  // Calculate total quantity of items sold
  const getTotalQuantitySold = (sale) => {
    if (!sale.SaleItems) return 0;
    return sale.SaleItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
  };

  // Get insurance details display
  const getInsuranceDetails = (sale) => {
    if (sale.payment_method === 'INSURANCE') {
      return (
        <div className="text-xs text-gray-500 space-y-0.5">
          <div className="flex items-center gap-1">
            <Building className="w-3 h-3" />
            <span>{sale.insurance_company || 'N/A'}</span>
          </div>
          {sale.insurance_number && (
            <div>Policy: {sale.insurance_number}</div>
          )}
          {sale.insurance_coverage_percentage && (
            <div>Coverage: {sale.insurance_coverage_percentage}%</div>
          )}
        </div>
      );
    }
    return null;
  };

  // Get supplier info for stock items
  const getSupplierInfo = (stock) => {
    if (stock.supplier_name) {
      return (
        <div className="text-xs text-gray-500">
          <div>{stock.supplier_name}</div>
          {stock.supplier_phone && <div>{stock.supplier_phone}</div>}
        </div>
      );
    }
    return null;
  };

  // Check if there is any data to export
  const hasData = reportData.sales.length > 0 || reportData.expenses.length > 0 || reportData.stock.length > 0;

  if (planBlocked) {
    return (
      <RetailDashboardLayout>
        <div className="flex items-center justify-center min-h-[70vh]">
          <div className="text-center max-w-md space-y-4 p-8">
            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto">
              <AlertTriangle className="w-8 h-8 text-yellow-600" />
            </div>
            <h2 className="text-2xl font-bold">Feature Not Available</h2>
            <p className="text-muted-foreground">
              Advanced Reports are not included in your current subscription plan.
              Please upgrade your plan to access detailed pharmacy reports.
            </p>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-sm text-yellow-800">
              Required feature: <span className="font-semibold">advanced_reports</span>
            </div>
          </div>
        </div>
      </RetailDashboardLayout>
    );
  }

  return (
    <RetailDashboardLayout>
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold">Pharmacy Reports</h1>
            {reportData.isCollaborativeRetail && (
              <p className="text-sm text-blue-600 mt-1">
                Collaborative Retail Mode - Integrated with Wholesale
              </p>
            )}
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button 
              variant="outline" 
              onClick={handlePrint}
              className="flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              Print
            </Button>
            <Button 
              variant="outline" 
              onClick={handleResetFilters}
            >
              Reset
            </Button>
            <Button 
              onClick={downloadPDFReport}
              disabled={downloading || !hasData}
              className="flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              {downloading ? 'Downloading...' : 'Download PDF'}
            </Button>
          </div>
        </div>

        {/* Date Range Filter Card */}
        <Card>
          <CardHeader>
            <CardTitle>Report Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date</Label>
                <div className="relative">
                  <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    id="startDate"
                    name="startDate"
                    type="date"
                    value={dateRange.startDate}
                    onChange={handleDateChange}
                    className="pl-10"
                  />
                </div>
                {dateRange.startDate && (
                  <p className="text-sm text-gray-500">
                    {formatDisplayDate(dateRange.startDate)}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="endDate">End Date</Label>
                <div className="relative">
                  <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    id="endDate"
                    name="endDate"
                    type="date"
                    value={dateRange.endDate}
                    onChange={handleDateChange}
                    className="pl-10"
                  />
                </div>
                {dateRange.endDate && (
                  <p className="text-sm text-gray-500">
                    {formatDisplayDate(dateRange.endDate)}
                  </p>
                )}
              </div>
            </div>

            {/* Report Type Selection */}
            <div className="mt-6">
              <Label htmlFor="reportType" className="mb-2 block">Report Type</Label>
              <Select value={reportView} onValueChange={setReportView}>
                <SelectTrigger className="w-full md:w-64">
                  <SelectValue placeholder="Select report type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sales">Sales Transactions</SelectItem>
                  <SelectItem value="expenses">Expenses</SelectItem>
                  <SelectItem value="stock">Stock Inventory</SelectItem>
                  <SelectItem value="expiring">Expiring Stock</SelectItem>
                  <SelectItem value="expired">Expired Stock</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Quick Date Range Buttons */}
            <div className="mt-6">
              <Label className="mb-2 block">Quick Select</Label>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickRange(7)}
                >
                  Last 7 Days
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickRange(30)}
                >
                  Last 30 Days
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickRange(90)}
                >
                  Last 90 Days
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const today = new Date();
                    setDateRange({
                      startDate: today.toISOString().split('T')[0],
                      endDate: today.toISOString().split('T')[0],
                    });
                  }}
                >
                  Today
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const today = new Date();
                    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
                    setDateRange({
                      startDate: firstDay.toISOString().split('T')[0],
                      endDate: today.toISOString().split('T')[0],
                    });
                  }}
                >
                  This Month
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const today = new Date();
                    const firstDay = new Date(today.getFullYear(), 0, 1);
                    setDateRange({
                      startDate: firstDay.toISOString().split('T')[0],
                      endDate: today.toISOString().split('T')[0],
                    });
                  }}
                >
                  Year to Date
                </Button>
              </div>
            </div>

            <div className="flex gap-4 mt-6 flex-wrap">
              <Button onClick={handleApplyFilters}>
                Apply Filters
              </Button>
              <Button variant="outline" onClick={handleResetFilters}>
                Reset to Last 30 Days
              </Button>
              <Button 
                onClick={downloadPDFReport}
                disabled={downloading || !hasData}
                variant="default"
                className="bg-green-600 hover:bg-green-700 flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                {downloading ? 'Generating PDF...' : 'Download Full Report (PDF)'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Reports Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-r from-green-50 to-green-100">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-green-600" />
                Total Sales
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(reportData.summary.totalSales)}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Gross sales revenue
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-red-50 to-red-100">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <TrendingDown className="w-4 h-4 text-red-600" />
                Total Expenses
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {formatCurrency(reportData.summary.totalExpenses)}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Operating & procurement costs
              </p>
            </CardContent>
          </Card>

          <Card className={`bg-gradient-to-r ${
            reportData.summary.netProfit >= 0 
              ? 'from-blue-50 to-blue-100' 
              : 'from-orange-50 to-orange-100'
          }`}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-blue-600" />
                Net Profit
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${
                reportData.summary.netProfit >= 0 
                  ? 'text-blue-600' 
                  : 'text-orange-600'
              }`}>
                {formatCurrency(reportData.summary.netProfit)}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                After all expenses
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Additional Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2">
                <Users className="w-4 h-4" />
                Total Transactions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {reportData.sales.length}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Number of sales
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-yellow-600" />
                Expiring Items
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                {reportData.expiringStocks.length}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Items expiring soon
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2">
                <Package className="w-4 h-4" />
                Stock Items
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {reportData.stock.length}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Available in inventory
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Date Range
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm font-medium">
                {formatDisplayDate(reportData.dateRange.start_date)} - {formatDisplayDate(reportData.dateRange.end_date)}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Report period
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Sales Report Table */}
        {reportView === 'sales' && (
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Sales Transactions</CardTitle>
                <Badge variant="outline">
                  {reportData.sales.length} transactions
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-2 text-gray-500">Loading sales reports...</p>
                </div>
              ) : reportData.sales.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Invoice #</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Medicine(s)</TableHead>
                        <TableHead>Qty</TableHead>
                        <TableHead>Total Amount</TableHead>
                        <TableHead>Payment</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {reportData.sales.map((sale) => (
                        <TableRow key={sale.id}>
                          <TableCell className="font-mono text-sm">
                            {sale.invoice_number || 'N/A'}
                          </TableCell>
                          <TableCell>
                            {formatDate(sale.createdAt)}
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <div className="font-medium">{sale.customer_name || 'Walk-in Customer'}</div>
                              {sale.customer_phone && (
                                <div className="text-xs text-gray-500">{sale.customer_phone}</div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              {sale.SaleItems && sale.SaleItems.map((item, idx) => (
                                <div key={item.id || idx} className="text-sm">
                                  {item.Medicine?.name || 'Unknown'} 
                                  <span className="text-gray-500 text-xs ml-1">
                                    @ {formatCurrency(item.unit_price || item.subtotal / item.quantity)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell>
                            {getTotalQuantitySold(sale)}
                          </TableCell>
                          <TableCell className="font-semibold">
                            <div className="space-y-1">
                              <div className="text-green-600">{formatCurrency(sale.final_amount || sale.total_amount)}</div>
                              {sale.payment_method === 'INSURANCE' && (
                                <div className="text-xs text-gray-500">
                                  Insurance: {formatCurrency(sale.insurance_amount || 0)}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              {getPaymentMethodBadge(sale.payment_method)}
                              {getInsuranceDetails(sale)}
                            </div>
                          </TableCell>
                          <TableCell>
                            {getPaymentStatusBadge(sale.payment_status)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500">No sales transactions found for the selected date range</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Expiring Stock Table */}
        {reportView === 'expiring' && (
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Expiring Stock</CardTitle>
                <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">
                  {reportData.expiringStocks.length} items expiring soon
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-2 text-gray-500">Loading expiring stock...</p>
                </div>
              ) : reportData.expiringStocks.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Medicine</TableHead>
                        <TableHead>Batch Number</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Purchase Price</TableHead>
                        <TableHead>Selling Price</TableHead>
                        <TableHead>Expiry Date</TableHead>
                        <TableHead>Days Left</TableHead>
                        <TableHead>Supplier</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {reportData.expiringStocks.map((stock) => {
                        const expiryDate = new Date(stock.expiry_date);
                        const today = new Date();
                        const daysUntilExpiry = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
                        
                        return (
                          <TableRow key={stock.id}>
                            <TableCell>
                              <div className="font-medium">{stock.Medicine?.name || 'Unknown'}</div>
                              <div className="text-xs text-gray-500">{stock.Medicine?.generic_name}</div>
                            </TableCell>
                            <TableCell className="font-mono text-sm">
                              {stock.batch_number}
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">{stock.quantity}</Badge>
                            </TableCell>
                            <TableCell>{formatCurrency(stock.purchase_price)}</TableCell>
                            <TableCell className="font-semibold">{formatCurrency(stock.selling_price)}</TableCell>
                            <TableCell>
                              <div className={daysUntilExpiry <= 7 ? 'text-red-600 font-semibold' : ''}>
                                {formatDisplayDate(stock.expiry_date)}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={daysUntilExpiry <= 7 ? "destructive" : "outline"}>
                                {daysUntilExpiry} days
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {getSupplierInfo(stock)}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500">No expiring stock found</p>
                  <p className="text-sm text-gray-400 mt-1">All stock items are within safe expiry dates</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Expired Stock Table */}
        {reportView === 'expired' && (
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Expired Stock</CardTitle>
                <Badge className="bg-red-100 text-red-800 hover:bg-red-100">
                  {reportData.expiredStocks.length} expired items
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-2 text-gray-500">Loading expired stock...</p>
                </div>
              ) : reportData.expiredStocks.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Medicine</TableHead>
                        <TableHead>Batch Number</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Purchase Price</TableHead>
                        <TableHead>Loss Value</TableHead>
                        <TableHead>Expiry Date</TableHead>
                        <TableHead>Supplier</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {reportData.expiredStocks.map((stock) => {
                        const lossValue = (stock.quantity || 0) * (stock.purchase_price || 0);
                        return (
                          <TableRow key={stock.id}>
                            <TableCell>
                              <div className="font-medium">{stock.Medicine?.name || 'Unknown'}</div>
                              <div className="text-xs text-gray-500">{stock.Medicine?.generic_name}</div>
                            </TableCell>
                            <TableCell className="font-mono text-sm">
                              {stock.batch_number}
                            </TableCell>
                            <TableCell>
                              <Badge variant="destructive">{stock.quantity}</Badge>
                            </TableCell>
                            <TableCell>{formatCurrency(stock.purchase_price)}</TableCell>
                            <TableCell className="font-semibold text-red-600">
                              {formatCurrency(lossValue)}
                            </TableCell>
                            <TableCell className="text-red-600">
                              {formatDisplayDate(stock.expiry_date)}
                            </TableCell>
                            <TableCell>
                              {getSupplierInfo(stock)}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500">No expired stock found</p>
                  <p className="text-sm text-gray-400 mt-1">All stock items are within expiry dates</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Stock Inventory Table */}
        {reportView === 'stock' && (
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Stock Inventory</CardTitle>
                <Badge variant="outline">
                  {reportData.stock.length} items in stock
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-2 text-gray-500">Loading stock inventory...</p>
                </div>
              ) : reportData.stock.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Medicine</TableHead>
                        <TableHead>Batch Number</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Purchase Price</TableHead>
                        <TableHead>Selling Price</TableHead>
                        <TableHead>Expiry Date</TableHead>
                        <TableHead>Stock Value</TableHead>
                        <TableHead>Supplier</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {reportData.stock.map((stock) => {
                        const totalValue = (stock.quantity || 0) * (stock.purchase_price || 0);
                        const expiryDate = new Date(stock.expiry_date);
                        const today = new Date();
                        const daysUntilExpiry = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
                        const isExpiringSoon = daysUntilExpiry <= 30 && daysUntilExpiry > 0;
                        
                        return (
                          <TableRow key={stock.id}>
                            <TableCell>
                              <div className="font-medium">{stock.Medicine?.name || 'Unknown'}</div>
                              <div className="text-xs text-gray-500">{stock.Medicine?.generic_name}</div>
                            </TableCell>
                            <TableCell className="font-mono text-sm">
                              {stock.batch_number}
                            </TableCell>
                            <TableCell>
                              <Badge variant={isExpiringSoon ? "outline" : "default"}>
                                {stock.quantity}
                              </Badge>
                            </TableCell>
                            <TableCell>{formatCurrency(stock.purchase_price)}</TableCell>
                            <TableCell className="font-semibold">{formatCurrency(stock.selling_price)}</TableCell>
                            <TableCell className={isExpiringSoon ? 'text-yellow-600' : ''}>
                              {formatDisplayDate(stock.expiry_date)}
                              {isExpiringSoon && (
                                <div className="text-xs text-yellow-600">{daysUntilExpiry} days left</div>
                              )}
                            </TableCell>
                            <TableCell className="font-semibold text-blue-600">
                              {formatCurrency(totalValue)}
                            </TableCell>
                            <TableCell>
                              {getSupplierInfo(stock)}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500">No stock inventory found</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Expenses Table */}
        {reportView === 'expenses' && (
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Expenses</CardTitle>
                <Badge variant="outline">
                  {reportData.expenses.length} expense records
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-2 text-gray-500">Loading expenses...</p>
                </div>
              ) : reportData.expenses.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {reportData.expenses.map((expense) => (
                        <TableRow key={expense.id}>
                          <TableCell>{formatDate(expense.expense_date || expense.createdAt)}</TableCell>
                          <TableCell className="max-w-md">
                            <div className="font-medium">{expense.description}</div>
                            {expense.category === 'Wholesale Procurement' && (
                              <div className="text-xs text-blue-600 mt-1">Wholesale Order</div>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{expense.category}</Badge>
                          </TableCell>
                          <TableCell className="font-semibold text-red-600">
                            {formatCurrency(expense.amount)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500">No expenses found for the selected date range</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Export Options */}
        {hasData && (
          <Card>
            <CardHeader>
              <CardTitle>Export Options</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                <Button 
                  onClick={downloadPDFReport}
                  disabled={downloading}
                  className="flex-1 min-w-[150px] flex items-center gap-2 bg-green-600 hover:bg-green-700"
                >
                  <Download className="w-4 h-4" />
                  {downloading ? 'Generating...' : 'Export as PDF'}
                </Button>
                <Button 
                  variant="outline" 
                  className="flex-1 min-w-[150px]"
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: 'Pharmacy Report',
                        text: `Sales: ${formatCurrency(reportData.summary.totalSales)}, Expenses: ${formatCurrency(reportData.summary.totalExpenses)}`,
                      }).catch(() => {
                        toast.info('Share feature requires HTTPS');
                      });
                    } else {
                      toast.info('Share feature is not supported in this browser');
                    }
                  }}
                >
                  Share Report
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </RetailDashboardLayout>
  );
}

export default RetailReports;