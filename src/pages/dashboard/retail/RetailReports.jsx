import React, { useEffect, useState } from 'react';
import { retailsService } from '../../../services/retails.service';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { RetailDashboardLayout } from '../../../components/layout/RetailDashboardLayout';
import { CalendarIcon } from 'lucide-react';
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
    }
  });
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: '',
  });
  const [reportView, setReportView] = useState('sales'); // 'sales', 'expenses', 'stock', 'expiring'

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
      resolveCurrencyFromApi(response, 'KES');
      setReportData(response.data || {
        sales: [],
        expenses: [],
        stock: [],
        expiredStocks: [],
        expiringStocks: [],
        summary: { totalSales: 0, totalExpenses: 0, netProfit: 0 },
        dateRange: { start_date: startDate, end_date: endDate }
      });
    } catch (error) {
      console.error('Error fetching reports:', error);
      setReportData({
        sales: [],
        expenses: [],
        stock: [],
        expiredStocks: [],
        expiringStocks: [],
        summary: { totalSales: 0, totalExpenses: 0, netProfit: 0 },
        dateRange: { start_date: startDate, end_date: endDate }
      });
    } finally {
      setLoading(false);
    }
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
    return formatCurrencyAmount(amount, currency || 'KES');
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-KE', {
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
    return date.toLocaleDateString('en-KE', {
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
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  // Get payment method badge
  const getPaymentMethodBadge = (method) => {
    switch (method) {
      case 'CASH':
        return <Badge variant="default">Cash</Badge>;
      case 'INSURANCE':
        return <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-100">Insurance</Badge>;
      case 'CARD':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Card</Badge>;
      case 'MOBILE':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Mobile</Badge>;
      default:
        return <Badge variant="outline">{method}</Badge>;
    }
  };

  // Get insurance coverage percentage display
  const getInsuranceCoverage = (sale) => {
    if (sale.payment_method === 'INSURANCE') {
      return (
        <div className="text-xs text-gray-500">
          <div>Insurance: {sale.insurance_company}</div>
          <div>Paid by Insurance: {formatCurrency(sale.insurance_amount)}</div>
          <div>Paid by Customer: {formatCurrency(sale.customer_amount)}</div>
        </div>
      );
    }
    return null;
  };

  return (
    <RetailDashboardLayout>
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Pharmacy Reports</h1>
          <Button variant="outline" onClick={() => window.print()}>
            Print Report
          </Button>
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
              </div>
            </div>

            <div className="flex gap-4 mt-6">
              <Button onClick={handleApplyFilters}>
                Apply Filters
              </Button>
              <Button variant="outline" onClick={handleResetFilters}>
                Reset to Last 30 Days
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Reports Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Total Sales
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
               {formatCurrency(reportData.summary.totalSales)}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Gross sales amount
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Total Expenses
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
               {formatCurrency(reportData.summary.totalExpenses)}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Operating expenses
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Net Profit
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
               {formatCurrency(reportData.summary.netProfit)}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                After expenses deduction
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Additional Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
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
              <CardTitle className="text-sm font-medium text-gray-500">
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
              <CardTitle className="text-sm font-medium text-gray-500">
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
                        <TableHead>Medicine</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Total Amount</TableHead>
                        <TableHead>Payment Method</TableHead>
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
                              <div className="font-medium">{sale.customer_name}</div>
                              <div className="text-xs text-gray-500">{sale.customer_phone}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            {sale.SaleItems && sale.SaleItems.map((item, index) => (
                              <div key={item.id} className="text-sm">
                                {item.Medicine?.name || 'Unknown Medicine'} × {item.quantity}
                              </div>
                            ))}
                          </TableCell>
                          <TableCell>
                            {sale.SaleItems && sale.SaleItems.reduce((sum, item) => sum + item.quantity, 0)}
                          </TableCell>
                          <TableCell className="font-semibold">
                            <div className="space-y-1">
                              <div className="text-green-600">{formatCurrency(sale.final_amount)}</div>
                              {getInsuranceCoverage(sale)}
                            </div>
                          </TableCell>
                          <TableCell>
                            {getPaymentMethodBadge(sale.payment_method)}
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
                        <TableHead>Days Until Expiry</TableHead>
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
                              <div className="font-medium">{stock.Medicine?.name}</div>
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
                              <div className={`${daysUntilExpiry <= 7 ? 'text-red-600 font-semibold' : ''}`}>
                                {formatDisplayDate(stock.expiry_date)}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={daysUntilExpiry <= 7 ? "destructive" : "outline"}>
                                {daysUntilExpiry} days
                              </Badge>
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
                        <TableHead>Value</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {reportData.stock.map((stock) => {
                        const totalValue = stock.quantity * parseFloat(stock.purchase_price);
                        return (
                          <TableRow key={stock.id}>
                            <TableCell>
                              <div className="font-medium">{stock.Medicine?.name}</div>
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
                            <TableCell>{formatDisplayDate(stock.expiry_date)}</TableCell>
                            <TableCell className="font-semibold text-blue-600">
                             {formatCurrency(totalValue)}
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
                        <TableHead>Payment Method</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {reportData.expenses.map((expense) => (
                        <TableRow key={expense.id}>
                          <TableCell>{formatDate(expense.date)}</TableCell>
                          <TableCell>{expense.description}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{expense.category}</Badge>
                          </TableCell>
                          <TableCell className="font-semibold text-red-600">
                           {formatCurrency(expense.amount)}
                          </TableCell>
                          <TableCell>{expense.payment_method}</TableCell>
                          <TableCell>
                            <Badge variant={expense.status === 'PAID' ? 'default' : 'outline'}>
                              {expense.status}
                            </Badge>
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
        {(reportData.sales.length > 0 || reportData.expenses.length > 0) && (
          <Card>
            <CardHeader>
              <CardTitle>Export Options</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <Button variant="outline" className="flex-1">
                  Export as CSV
                </Button>
                <Button variant="outline" className="flex-1">
                  Export as PDF
                </Button>
                <Button variant="outline" className="flex-1">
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
