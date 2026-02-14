import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Badge } from '../../../components/ui/badge';
import { accountantService } from '../../../services/accountant.service';
import { DollarSign, TrendingUp, ShoppingCart, Users, Search, Calendar, Download, Filter } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { toast } from 'sonner';
import { useCurrency } from '../../../hooks/useCurrency';
import { formatDateTime } from '../../../utils/dateFormat';

export const SalesPage = () => {
  const { formatCurrency } = useCurrency();
  const [sales, setSales] = useState([]);
  const [filteredSales, setFilteredSales] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('ALL');
  const [paymentFilter, setPaymentFilter] = useState('ALL');
  const [stats, setStats] = useState({
    totalSales: 0,
    totalRevenue: 0,
    averageOrderValue: 0,
    topCustomers: 0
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

  useEffect(() => {
    filterSales();
  }, [sales, searchTerm, dateFilter, paymentFilter]);

  const loadSalesData = async () => {
    try {
      setLoading(true);
      
      // Call all sales-related APIs
      const [summaryRes, dailyTrendRes, paymentDistRes] = await Promise.all([
        accountantService.getSalesSummary(),
        accountantService.getSalesDailyTrend(),
        accountantService.getSalesPaymentDistribution()
      ]);
      
      const salesData = summaryRes?.data || [];
      const dailyTrend = dailyTrendRes?.data || [];
      const paymentDist = paymentDistRes?.data || [];
      
      setSales(salesData);
      calculateStats(salesData);
      generateChartData(salesData, dailyTrend, paymentDist);
    } catch (error) {
      console.error('Failed to load sales data:', error);
      toast.error('Failed to load sales data');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (salesData) => {
    const totalSales = salesData.length;
    const totalRevenue = salesData.reduce((sum, sale) => 
      sum + parseFloat(sale.final_amount || sale.total_amount || 0), 0
    );
    const averageOrderValue = totalSales > 0 ? totalRevenue / totalSales : 0;
    
    // Count unique customers
    const uniqueCustomers = new Set(
      salesData
        .filter(sale => sale.customer_name && sale.customer_name !== 'Walk-in Customer')
        .map(sale => sale.customer_name)
    ).size;

    setStats({
      totalSales,
      totalRevenue,
      averageOrderValue,
      topCustomers: uniqueCustomers
    });
  };

  const generateChartData = (salesData, dailyTrend = [], paymentDist = []) => {
    // Use API data if available, otherwise calculate from salesData
    const dailyData = dailyTrend.length > 0 ? dailyTrend : [];
    
    // If no API data, calculate from salesData
    if (dailyData.length === 0) {
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        
        const daySales = salesData.filter(sale => {
          const saleDate = new Date(sale.created_at || sale.createdAt);
          return saleDate.toISOString().split('T')[0] === dateStr;
        });
        
        dailyData.push({
          date: date.toLocaleDateString('en-US', { weekday: 'short' }),
          sales: daySales.length,
          revenue: daySales.reduce((sum, sale) => sum + parseFloat(sale.final_amount || sale.total_amount || 0), 0)
        });
      }
    }

    // Monthly sales for last 6 months
    const monthlyData = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      
      const monthSales = salesData.filter(sale => {
        const saleDate = new Date(sale.created_at || sale.createdAt);
        return saleDate.getMonth() === date.getMonth() && 
               saleDate.getFullYear() === date.getFullYear();
      });
      
      monthlyData.push({
        month: date.toLocaleDateString('en-US', { month: 'short' }),
        sales: monthSales.length,
        revenue: monthSales.reduce((sum, sale) => sum + parseFloat(sale.final_amount || sale.total_amount || 0), 0)
      });
    }

    // Use payment distribution from API if available
    const paymentData = paymentDist.length > 0 ? paymentDist : [];
    
    // If no API data, calculate from salesData
    if (paymentData.length === 0) {
      const paymentMethods = {};
      salesData.forEach(sale => {
        const method = sale.payment_method || 'CASH';
        paymentMethods[method] = (paymentMethods[method] || 0) + 1;
      });

      paymentData.push(...Object.entries(paymentMethods).map(([method, count]) => ({
        name: method,
        value: count,
        percentage: ((count / salesData.length) * 100).toFixed(1)
      })));
    }

    setChartData({
      daily: dailyData,
      monthly: monthlyData,
      paymentMethods: paymentData
    });
  };

  const filterSales = () => {
    let filtered = sales;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(sale =>
        (sale.customer_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (sale.customer_phone || '').includes(searchTerm) ||
        sale.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (sale.Cashier?.name || '').toLowerCase().includes(searchTerm.toLowerCase())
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
          const saleDate = new Date(sale.created_at || sale.createdAt);
          return saleDate >= startDate;
        });
      }
    }

    // Payment method filter
    if (paymentFilter !== 'ALL') {
      filtered = filtered.filter(sale => sale.payment_method === paymentFilter);
    }

    setFilteredSales(filtered);
  };

  const exportSales = async () => {
    try {
      // Use API export if available
      const filters = {
        dateFilter,
        paymentFilter: paymentFilter !== 'ALL' ? paymentFilter : undefined,
        searchTerm: searchTerm || undefined
      };
      
      const response = await accountantService.exportSales(filters);
      
      // If API returns data, use it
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
      ['Sale ID', 'Customer', 'Phone', 'Items', 'Total Amount', 'Payment Method', 'Cashier', 'Date'],
      ...filteredSales.map(sale => [
        sale.id,
        sale.customer_name || 'Walk-in',
        sale.customer_phone || 'N/A',
        sale.SaleItems?.length || 0,
        sale.final_amount || sale.total_amount || 0,
        sale.payment_method || 'CASH',
        sale.Cashier?.name || 'Unknown',
        formatDateTime(sale.created_at || sale.createdAt)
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

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading sales data...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Sales Management</h1>
          <Button onClick={exportSales}>
            <Download className="h-4 w-4 mr-2" />
            Export Sales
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
              <div className="text-2xl font-bold">{formatCurrency(stats.totalRevenue)}</div>
              <p className="text-xs text-muted-foreground">Total earnings</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Average Order Value</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(stats.averageOrderValue)}</div>
              <p className="text-xs text-muted-foreground">Per transaction</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Unique Customers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.topCustomers}</div>
              <p className="text-xs text-muted-foreground">Registered customers</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Daily Sales Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData.daily}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip formatter={(value, name) => [
                    name === 'revenue' ? formatCurrency(value) : value,
                    name === 'revenue' ? 'Revenue' : 'Sales Count'
                  ]} />
                  <Line type="monotone" dataKey="sales" stroke="#3b82f6" strokeWidth={2} name="sales" />
                  <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} name="revenue" />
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
                    labelLine={false}
                    label={({ name, percentage }) => `${name} (${percentage}%)`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {chartData.paymentMethods.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Sales Table */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Sales Transactions</CardTitle>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search sales..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-64"
                  />
                </div>
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="px-3 py-2 border rounded-md"
                >
                  <option value="ALL">All Time</option>
                  <option value="TODAY">Today</option>
                  <option value="WEEK">This Week</option>
                  <option value="MONTH">This Month</option>
                </select>
                <select
                  value={paymentFilter}
                  onChange={(e) => setPaymentFilter(e.target.value)}
                  className="px-3 py-2 border rounded-md"
                >
                  <option value="ALL">All Payments</option>
                  <option value="CASH">Cash</option>
                  <option value="CARD">Card</option>
                  <option value="INSURANCE">Insurance</option>
                  <option value="MOBILE">Mobile Payment</option>
                </select>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              {filteredSales.length} transactions found
            </p>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sale ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total Amount</TableHead>
                  <TableHead>Discount</TableHead>
                  <TableHead>Final Amount</TableHead>
                  <TableHead>Payment Method</TableHead>
                  <TableHead>Cashier</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSales.map((sale) => (
                  <TableRow key={sale.id}>
                    <TableCell className="font-medium">
                      {sale.id.substring(0, 8)}...
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {sale.customer_name || 'Walk-in Customer'}
                        </div>
                        {sale.customer_phone && (
                          <div className="text-xs text-muted-foreground">
                            {sale.customer_phone}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {sale.SaleItems?.length || 0} items
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {formatCurrency(sale.total_amount || 0)}
                    </TableCell>
                    <TableCell>
                      {sale.discount_amount ? (
                        <span className="text-green-600">
                          -{formatCurrency(sale.discount_amount)}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">No discount</span>
                      )}
                    </TableCell>
                    <TableCell className="font-bold">
                      {formatCurrency(sale.final_amount || sale.total_amount || 0)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={sale.payment_method === 'CASH' ? 'default' : 'secondary'}>
                        {sale.payment_method || 'CASH'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {sale.Cashier?.name || 'Unknown'}
                    </TableCell>
                    <TableCell>
                      {formatDateTime(sale.created_at || sale.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};