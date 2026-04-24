import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Badge } from '../../../components/ui/badge';
import { accountantService } from '../../../services/accountant.service';
import { DollarSign, TrendingUp, ShoppingCart, Users, Search, Download, Filter, Calendar } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { toast } from 'sonner';
import { useCurrency } from '../../../hooks/useCurrency';
import { formatDateTime } from '../../../utils/dateFormat';

export const SalesPage = () => {
  const { formatCurrency, currency, resolveCurrencyFromApi } = useCurrency();
  const [sales, setSales] = useState([]);
  const [filteredSales, setFilteredSales] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('ALL');
  const [paymentFilter, setPaymentFilter] = useState('ALL');
  const [stats, setStats] = useState({
    totalSales: 0,
    totalRevenue: 0,
    averageOrderValue: 0,
    uniqueCustomers: 0
  });
  const [chartData, setChartData] = useState({
    daily: [],
    monthly: [],
    paymentMethods: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSalesData();
  }, []);

  const formatNumberCompact = (value) => {
  if (value >= 1000000) {
    return (value / 1000000).toFixed(1) + 'M';
  }
  if (value >= 1000) {
    return (value / 1000).toFixed(1) + 'K';
  }
  return value.toFixed(0);
};

  useEffect(() => {
    filterSales();
  }, [sales, searchTerm, dateFilter, paymentFilter]);

  const loadSalesData = async () => {
    try {
      setLoading(true);
      
      // Fetch all required data from APIs
      const [invoicesResponse, summaryResponse, dailyTrendResponse, paymentDistResponse] = await Promise.all([
        accountantService.getInvoices(),
        accountantService.getSalesSummary(),
        accountantService.getSalesDailyTrend(),
        accountantService.getSalesPaymentDistribution()
      ]);
      
      // Process invoices data
      const invoices = invoicesResponse?.results || [];
      resolveCurrencyFromApi(invoicesResponse, 'RWF');
      
      // Transform invoices to sales format
      const salesData = invoices.map(inv => ({
        id: inv.id,
        invoiceNumber: inv.invoiceNumber,
        customerName: inv.customerName || 'Walk-in Customer',
        customerPhone: inv.customerPhone || 'N/A',
        totalAmount: parseFloat(inv.totalAmount || 0),
        paidAmount: parseFloat(inv.paidAmount || 0),
        dueAmount: parseFloat(inv.dueAmount || 0),
        discountAmount: parseFloat(inv.discountAmount || 0),
        finalAmount: parseFloat(inv.paidAmount || 0),
        paymentMethod: inv.paymentMethod || 'CASH',
        paymentOption: inv.paymentOption || 'FULL',
        status: inv.status || 'PENDING',
        notes: inv.notes || '',
        items: inv.items || [],
        createdAt: inv.createdAt,
        approvedAt: inv.approvedAt,
        cashierId: inv.cashierId
      }));
      
      setSales(salesData);
      
      // Process summary data
      const summary = summaryResponse || {
        totalSales: salesData.length,
        totalRevenue: salesData.reduce((sum, sale) => sum + sale.finalAmount, 0).toFixed(2),
        averageOrderValue: salesData.length > 0 
          ? (salesData.reduce((sum, sale) => sum + sale.finalAmount, 0) / salesData.length).toFixed(2)
          : 0,
        uniqueCustomers: new Set(salesData.map(sale => sale.customerName).filter(Boolean)).size
      };
      console.log('Sales summary:', summary);
      
      // Process daily trend data
      const dailyTrend = dailyTrendResponse || {
        labels: [],
        data: []
      };
      
      // Process payment distribution data
      const paymentDist = paymentDistResponse || {
        total: salesData.length,
        distribution: []
      };
      
      calculateStats(summary);
      generateChartData(salesData, dailyTrend, paymentDist);
      
    } catch (error) {
      console.error('Failed to load sales data:', error);
      toast.error('Failed to load sales data');
      
      // Fallback to empty data
      setSales([]);
      calculateStats({
        totalSales: 0,
        totalRevenue: 0,
        averageOrderValue: 0,
        uniqueCustomers: 0
      });
      generateChartData([], { labels: [], data: [] }, { total: 0, distribution: [] });
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (summary) => {
    setStats({
      totalSales: summary.totalSales || 0,
      totalRevenue: parseFloat(summary.totalRevenue || 0),
      averageOrderValue: parseFloat(summary.averageOrderValue || 0),
      uniqueCustomers: summary.uniqueCustomers || 0
    });
  };

  const generateChartData = (salesData, dailyTrend, paymentDist) => {
    // Process daily trend data from API
    const dailyData = [];
    if (dailyTrend.labels && dailyTrend.data) {
      for (let i = 0; i < dailyTrend.labels.length; i++) {
        dailyData.push({
          date: dailyTrend.labels[i],
          sales: 0, // We don't have sales count per day from API
          revenue: dailyTrend.data[i] || 0
        });
      }
    } else {
      // Fallback: generate last 7 days data from salesData
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
        
        const daySales = salesData.filter(sale => {
          const saleDate = new Date(sale.createdAt);
          return saleDate.toISOString().split('T')[0] === dateStr;
        });
        
        dailyData.push({
          date: dayName,
          sales: daySales.length,
          revenue: daySales.reduce((sum, sale) => sum + sale.finalAmount, 0)
        });
      }
    }

    // Generate monthly data from salesData
    const monthlyData = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      
      const monthSales = salesData.filter(sale => {
        const saleDate = new Date(sale.createdAt);
        return saleDate.getMonth() === date.getMonth() && 
               saleDate.getFullYear() === date.getFullYear();
      });
      
      monthlyData.push({
        month: date.toLocaleDateString('en-US', { month: 'short' }),
        sales: monthSales.length,
        revenue: monthSales.reduce((sum, sale) => sum + sale.finalAmount, 0)
      });
    }

    // Process payment distribution from API
    const paymentData = [];
    if (paymentDist.distribution && paymentDist.distribution.length > 0) {
      paymentDist.distribution.forEach(dist => {
        paymentData.push({
          name: dist.method || 'UNKNOWN',
          value: dist.count || 0,
          amount: parseFloat(dist.amount || 0),
          percentage: dist.percentage || 0
        });
      });
    } else {
      // Fallback: calculate from salesData
      const paymentMethods = {};
      salesData.forEach(sale => {
        const method = sale.paymentMethod || 'CASH';
        paymentMethods[method] = (paymentMethods[method] || 0) + 1;
      });

      Object.entries(paymentMethods).forEach(([method, count]) => {
        paymentData.push({
          name: method,
          value: count,
          percentage: ((count / (salesData.length || 1)) * 100).toFixed(1)
        });
      });
    }

    setChartData({
      daily: dailyData,
      monthly: monthlyData,
      paymentMethods: paymentData
    });
  };

  const filterSales = () => {
    let filtered = [...sales];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(sale =>
        (sale.customerName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (sale.customerPhone || '').includes(searchTerm) ||
        (sale.invoiceNumber || '').toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Date filter
    if (dateFilter !== 'ALL') {
      const now = new Date();
      let startDate;
      
      switch (dateFilter) {
        case 'TODAY':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          break;
        case 'WEEK':
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case 'MONTH':
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
        default:
          startDate = null;
      }
      
      if (startDate) {
        filtered = filtered.filter(sale => {
          const saleDate = new Date(sale.createdAt);
          return saleDate >= startDate;
        });
      }
    }

    // Payment method filter
    if (paymentFilter !== 'ALL') {
      filtered = filtered.filter(sale => sale.paymentMethod === paymentFilter);
    }

    setFilteredSales(filtered);
  };

  const exportSales = async () => {
    try {
      const filters = {
        dateFilter,
        paymentFilter: paymentFilter !== 'ALL' ? paymentFilter : undefined,
        searchTerm: searchTerm || undefined
      };
      
      const response = await accountantService.exportSales(filters);
      
      if (response?.data) {
        const blob = new Blob([response.data], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sales-report-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        toast.success('Sales exported successfully');
        return;
      }
    } catch (error) {
      console.error('API export failed, using fallback:', error);
    }
    
    // Fallback to client-side export
    const csvContent = [
      ['Sale ID', 'Invoice #', 'Customer', 'Phone', 'Items', 'Total Amount', 'Paid Amount', 'Due Amount', 'Payment Method', 'Status', 'Date'],
      ...filteredSales.map(sale => [
        sale.id,
        sale.invoiceNumber || 'N/A',
        sale.customerName || 'Walk-in',
        sale.customerPhone || 'N/A',
        sale.items?.length || 0,
        sale.totalAmount || 0,
        sale.paidAmount || 0,
        sale.dueAmount || 0,
        sale.paymentMethod || 'CASH',
        sale.status || 'PENDING',
        formatDateTime(sale.createdAt)
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    toast.success('Sales exported successfully');
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="flex items-center space-x-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <div className="text-lg">Loading sales data...</div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Sales Management</h1>
            <p className="text-sm text-gray-600 mt-1">Track and analyze your sales performance</p>
          </div>
          <Button onClick={exportSales} className="flex items-center">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalSales}</div>
              <p className="text-xs text-muted-foreground">All time transactions</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{currency} {stats.totalRevenue}</div>
              <p className="text-xs text-muted-foreground">Total earnings</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Average Order Value</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{currency} {stats.averageOrderValue}</div>
              <p className="text-xs text-muted-foreground">Per transaction</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Unique Customers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.uniqueCustomers}</div>
              <p className="text-xs text-muted-foreground">Registered customers</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Revenue Trend (Last 7 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData.daily}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis tickFormatter={formatNumberCompact} />
                  <Tooltip 
                    formatter={(value) => value}
                    labelFormatter={(label) => `Date: ${label}`}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#3b82f6" 
                    strokeWidth={2} 
                    name="Revenue"
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payment Methods Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={chartData.paymentMethods}
                    cx="50%"
                    cy="50%"
                    labelLine={true}
                    label={({ name, percentage }) => `${name} (${percentage}%)`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {chartData.paymentMethods.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value, name, props) => {
                      if (name === 'value') return [`${value} transactions`, 'Count'];
                      return [value, name];
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              
              {/* Payment Methods Legend */}
              <div className="grid grid-cols-2 gap-4 mt-4">
                {chartData.paymentMethods.map((method, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                    <span className="text-sm font-medium">{method.name}</span>
                    <span className="text-sm text-gray-600">
                      ({method.percentage}%)
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Monthly Sales Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Sales Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData.monthly}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis yAxisId="left" tickFormatter={formatNumberCompact} />
                <YAxis yAxisId="right" orientation="right" tickFormatter={formatNumberCompact} />
                <Tooltip 
                  formatter={(value, name) => {
                    if (name === 'revenue') return [{currency} (value), 'Revenue'];
                    return [value, 'Sales Count'];
                  }}
                />
                <Line 
                  yAxisId="left"
                  type="monotone" 
                  dataKey="sales" 
                  stroke="#f59e0b" 
                  strokeWidth={2} 
                  name="Sales Count"
                  dot={{ r: 4 }}
                />
                <Line 
                  yAxisId="right"
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#10b981" 
                  strokeWidth={2} 
                  name="Revenue"
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Filters and Sales Table */}
        <Card>
          <CardHeader>
            <div className="flex flex-col space-y-4">
              <div className="flex justify-between items-center">
                <CardTitle>Sales Transactions</CardTitle>
                <div className="flex items-center space-x-2">
                  <Badge variant="outline" className="px-3 py-1">
                    {filteredSales.length} transactions
                  </Badge>
                </div>
              </div>
              
              {/* Filters */}
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center space-x-2 flex-1 min-w-[200px]">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by customer, phone, invoice..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1"
                  />
                </div>
                
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="px-3 py-2 border rounded-md bg-white"
                >
                  <option value="ALL">All Time</option>
                  <option value="TODAY">Today</option>
                  <option value="WEEK">This Week</option>
                  <option value="MONTH">This Month</option>
                </select>
                
                <select
                  value={paymentFilter}
                  onChange={(e) => setPaymentFilter(e.target.value)}
                  className="px-3 py-2 border rounded-md bg-white"
                >
                  <option value="ALL">All Payment Methods</option>
                  <option value="CASH">Cash</option>
                  <option value="MOBILE_MONEY">Mobile Money</option>
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                  <option value="CARD">Card</option>
                  <option value="CHECK">Check</option>
                  <option value="OTHER">Other</option>
                </select>
                
                {(searchTerm || dateFilter !== 'ALL' || paymentFilter !== 'ALL') && (
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => {
                      setSearchTerm('');
                      setDateFilter('ALL');
                      setPaymentFilter('ALL');
                    }}
                  >
                    Clear Filters
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
          
          <CardContent>
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="font-semibold">Invoice #</TableHead>
                    <TableHead className="font-semibold">Customer</TableHead>
                    <TableHead className="font-semibold">Items</TableHead>
                    <TableHead className="font-semibold text-right">Total</TableHead>
                    <TableHead className="font-semibold text-right">Paid</TableHead>
                    <TableHead className="font-semibold text-right">Due</TableHead>
                    <TableHead className="font-semibold">Payment Method</TableHead>
                    <TableHead className="font-semibold">Status</TableHead>
                    <TableHead className="font-semibold">Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSales.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                        No sales transactions found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredSales.map((sale) => (
                      <TableRow key={sale.id} className="hover:bg-gray-50">
                        <TableCell className="font-medium">
                          {sale.invoiceNumber || 'N/A'}
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">
                              {sale.customerName}
                            </div>
                            {sale.customerPhone && sale.customerPhone !== 'N/A' && (
                              <div className="text-xs text-muted-foreground">
                                {sale.customerPhone}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-gray-50">
                            {sale.items?.length || 0} items
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-medium">
                        {currency} {sale.totalAmount}
                        </TableCell>
                        <TableCell className="text-right text-green-600 font-medium">
                         {currency} {sale.paidAmount}
                        </TableCell>
                        <TableCell className="text-right">
                        {currency} {sale.dueAmount > 0 ? (
                            <span className="text-red-600 font-medium">
                              {sale.dueAmount}
                            </span>
                          ) : (
                            <span className="text-green-600">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge 
                            className={
                              sale.paymentMethod === 'CASH' 
                                ? 'bg-green-100 text-green-800' 
                                : sale.paymentMethod === 'MOBILE_MONEY'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-gray-100 text-gray-800'
                            }
                          >
                            {sale.paymentMethod?.replace('_', ' ') || 'CASH'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            className={
                              sale.status === 'PAID' 
                                ? 'bg-green-100 text-green-800'
                                : sale.status === 'APPROVED'
                                ? 'bg-blue-100 text-blue-800'
                                : sale.status === 'PARTIALLY_PAID'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-gray-100 text-gray-800'
                            }
                          >
                            {sale.status || 'PENDING'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatDateTime(sale.createdAt)}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
            
            {/* Summary Footer */}
            {filteredSales.length > 0 && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <span className="text-sm text-gray-600">Total Revenue:</span>
                    <span className="ml-2 font-bold text-green-600">
                     {currency} {filteredSales.reduce((sum, sale) => sum + sale.paidAmount, 0)}
                    </span>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Outstanding Balance:</span>
                    <span className="ml-2 font-bold text-red-600">
                     {currency} {filteredSales.reduce((sum, sale) => sum + sale.dueAmount, 0)}
                    </span>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Average Transaction:</span>
                    <span className="ml-2 font-bold">
                     {currency} {
                        filteredSales.reduce((sum, sale) => sum + sale.paidAmount, 0) / filteredSales.length
                      }
                    </span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};
