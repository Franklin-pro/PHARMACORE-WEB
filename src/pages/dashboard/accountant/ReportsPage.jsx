import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Badge } from '../../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { accountantService } from '../../../services/accountant.service';
import { FileText, Download, Calendar, TrendingUp, DollarSign, Package, Printer } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { toast } from 'sonner';
import { formatCurrency } from '../../../utils/currency';

export const ReportsPage = () => {
  const [reportData, setReportData] = useState({
    financial: null,
    inventory: null,
    sales: null
  });
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReportData();
  }, [dateRange]);

  const loadReportData = async () => {
    try {
      setLoading(true);
      
      const filters = {
        startDate: dateRange.startDate,
        endDate: dateRange.endDate
      };

      const [financialRes, inventoryRes, salesRes] = await Promise.all([
        accountantService.getFinancialReport(filters),
        accountantService.getInventoryReport(filters),
        accountantService.getSalesReport(filters)
      ]);

      setReportData({
        financial: financialRes?.data || financialRes || {},
        inventory: inventoryRes?.data || inventoryRes || {},
        sales: salesRes?.data || salesRes || {}
      });

    } catch (error) {
      console.error('Failed to load report data:', error);
      toast.error('Failed to load report data');
    } finally {
      setLoading(false);
    }
  };

  const exportReport = async (type) => {
    try {
      const filters = {
        startDate: dateRange.startDate,
        endDate: dateRange.endDate
      };

      const response = await accountantService.exportReport(type.toUpperCase(), filters);
      
      if (response?.data) {
        const blob = new Blob([response.data], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${type}-report-${dateRange.startDate}-to-${dateRange.endDate}.csv`;
        a.click();
        toast.success(`${type} report exported successfully`);
      }
    } catch (error) {
      console.error('Export failed:', error);
      toast.error('Failed to export report');
    }
  };

  const printReport = (reportType) => {
    const report = reportData[reportType];
    if (!report) return;

    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { color: #333; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
            .header { text-align: center; margin-bottom: 30px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>PharmaSaaS - ${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Report</h1>
            <p>Period: ${dateRange.startDate} to ${dateRange.endDate}</p>
            <p>Generated on: ${new Date().toLocaleDateString()}</p>
          </div>
          ${generatePrintContent(reportType, report)}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const generatePrintContent = (reportType, report) => {
    switch (reportType) {
      case 'financial':
        return `
          <h2>Financial Summary</h2>
          <table>
            <tr><th>Metric</th><th>Value</th></tr>
            <tr><td>Total Revenue</td><td>${formatCurrency(report.totalRevenue || 0)}</td></tr>
            <tr><td>Net Profit</td><td>${formatCurrency(report.netProfit || 0)}</td></tr>
            <tr><td>Profit Margin</td><td>${report.profitMargin || 0}%</td></tr>
            <tr><td>Transactions</td><td>${report.transactions || 0}</td></tr>
          </table>
          
          <h2 style="margin-top: 30px;">Financial Breakdown</h2>
          <table>
            <tr><th>Metric</th><th>Amount</th><th>% of Revenue</th></tr>
            ${(report.breakdown || []).map(item => `
              <tr>
                <td>${item.metric}</td>
                <td>${formatCurrency(item.amount || 0)}</td>
                <td>${item.percentageOfRevenue || 0}%</td>
              </tr>
            `).join('')}
          </table>
        `;
      case 'inventory':
        return `
          <h2>Inventory Summary</h2>
          <table>
            <tr><th>Metric</th><th>Value</th></tr>
            <tr><td>Total Medicines</td><td>${report.totalMedicines || 0}</td></tr>
            <tr><td>Total Stock Value</td><td>${formatCurrency(report.totalStockValue || 0)}</td></tr>
            <tr><td>Low Stock Items</td><td>${report.lowStockItems || 0}</td></tr>
            <tr><td>Expiring Soon</td><td>${report.expiringSoon || 0}</td></tr>
            <tr><td>Out of Stock</td><td>${report.outOfStock || 0}</td></tr>
          </table>
          
          <h2 style="margin-top: 30px;">Top Selling Medicines</h2>
          <table>
            <tr><th>Medicine</th><th>Quantity Sold</th></tr>
            ${(report.topSellingMedicines || []).map(item => `
              <tr>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
              </tr>
            `).join('')}
          </table>
        `;
      case 'sales':
        return `
          <h2>Sales Summary</h2>
          <table>
            <tr><th>Metric</th><th>Value</th></tr>
            <tr><td>Total Sales</td><td>${report.totalSales || 0}</td></tr>
            <tr><td>Total Revenue</td><td>${formatCurrency(report.totalRevenue || 0)}</td></tr>
          </table>
          
          <h2 style="margin-top: 30px;">Payment Methods</h2>
          <table>
            <tr><th>Method</th><th>Amount</th><th>%</th></tr>
            ${Object.entries(report.paymentMethodBreakdown || {}).map(([method, amount]) => `
              <tr>
                <td>${method}</td>
                <td>${formatCurrency(amount)}</td>
                <td>${((amount / (report.totalRevenue || 1)) * 100).toFixed(1)}%</td>
              </tr>
            `).join('')}
          </table>
        `;
      default:
        return '';
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  const financial = reportData.financial || {};
  const inventory = reportData.inventory || {};
  const sales = reportData.sales || {};

  return (
    <DashboardLayout>
      <div className="space-y-6 p-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Financial Reports</h1>
            <p className="text-muted-foreground mt-1">View and analyze your business performance</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <Input
                type="date"
                value={dateRange.startDate}
                onChange={(e) => setDateRange(prev => ({ ...prev, startDate: e.target.value }))}
                className="w-40"
              />
              <span className="text-muted-foreground">to</span>
              <Input
                type="date"
                value={dateRange.endDate}
                onChange={(e) => setDateRange(prev => ({ ...prev, endDate: e.target.value }))}
                className="w-40"
              />
            </div>
          </div>
        </div>

        <Tabs defaultValue="financial" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="financial">Financial Report</TabsTrigger>
            <TabsTrigger value="inventory">Inventory Report</TabsTrigger>
            <TabsTrigger value="sales">Sales Report</TabsTrigger>
          </TabsList>

          <TabsContent value="financial" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-semibold">Financial Summary</h2>
              <div className="flex space-x-2">
                <Button variant="outline" onClick={() => printReport('financial')}>
                  <Printer className="h-4 w-4 mr-2" />
                  Print
                </Button>
                <Button onClick={() => exportReport('financial')}>
                  <Download className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {formatCurrency(financial.totalRevenue || 0)}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {financial.transactions || 0} transactions
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">
                    {formatCurrency(financial.netProfit || 0)}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Profit Margin</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {financial.profitMargin || 0}%
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Average Order Value</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {formatCurrency(
                      (financial.totalRevenue || 0) / (financial.transactions || 1)
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Financial Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Metric</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Percentage of Revenue</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(financial.breakdown || []).map((item, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{item.metric}</TableCell>
                        <TableCell className={
                          item.metric.includes('Revenue') ? 'text-green-600 font-bold' :
                          item.metric.includes('Profit') ? 'text-green-600 font-bold' :
                          'text-red-600'
                        }>
                          {item.metric.includes('Revenue') || item.metric.includes('Profit')
                            ? formatCurrency(item.amount || 0)
                            : `-${formatCurrency(item.amount || 0)}`}
                        </TableCell>
                        <TableCell>{item.percentageOfRevenue || 0}%</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="inventory" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-semibold">Inventory Analysis</h2>
              <div className="flex space-x-2">
                <Button variant="outline" onClick={() => printReport('inventory')}>
                  <Printer className="h-4 w-4 mr-2" />
                  Print
                </Button>
                <Button onClick={() => exportReport('inventory')}>
                  <Download className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Total Medicines</CardTitle>
                  <Package className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {inventory.totalMedicines || 0}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Stock Value</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {formatCurrency(inventory.totalStockValue || 0)}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
                  <Package className="h-4 w-4 text-yellow-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-yellow-600">
                    {inventory.lowStockItems || 0}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
                  <Package className="h-4 w-4 text-red-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">
                    {inventory.expiringSoon || 0}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Top Selling Medicines</CardTitle>
              </CardHeader>
              <CardContent>
                {(inventory.topSellingMedicines || []).length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Medicine Name</TableHead>
                        <TableHead>Quantity Sold</TableHead>
                        <TableHead>Rank</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(inventory.topSellingMedicines || []).map((medicine, index) => (
                        <TableRow key={medicine.name || index}>
                          <TableCell className="font-medium">{medicine.name}</TableCell>
                          <TableCell>{medicine.quantity}</TableCell>
                          <TableCell>
                            <Badge variant={index < 3 ? 'default' : 'secondary'}>
                              #{index + 1}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <p className="text-muted-foreground text-center py-8">No sales data available</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sales" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-semibold">Sales Analysis</h2>
              <div className="flex space-x-2">
                <Button variant="outline" onClick={() => printReport('sales')}>
                  <Printer className="h-4 w-4 mr-2" />
                  Print
                </Button>
                <Button onClick={() => exportReport('sales')}>
                  <Download className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Daily Sales Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  {(sales.dailySales || []).length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={sales.dailySales}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip formatter={(value) => [formatCurrency(value), 'Revenue']} />
                        <Line type="monotone" dataKey="amount" stroke="#3b82f6" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-muted-foreground text-center py-12">No sales data available</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Sales by Hour</CardTitle>
                </CardHeader>
                <CardContent>
                  {(sales.salesByHour || []).length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={sales.salesByHour}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="hour" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="sales" fill="#10b981" />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-muted-foreground text-center py-12">No hourly data available</p>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Payment Methods</CardTitle>
                </CardHeader>
                <CardContent>
                  {sales.paymentMethodBreakdown && Object.keys(sales.paymentMethodBreakdown).length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Payment Method</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Percentage</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {Object.entries(sales.paymentMethodBreakdown).map(([method, amount]) => (
                          <TableRow key={method}>
                            <TableCell className="font-medium capitalize">{method.toLowerCase()}</TableCell>
                            <TableCell>{formatCurrency(amount)}</TableCell>
                            <TableCell>
                              {((amount / (sales.totalRevenue || 1)) * 100).toFixed(1)}%
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <p className="text-muted-foreground text-center py-8">No payment data available</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Top Customers</CardTitle>
                </CardHeader>
                <CardContent>
                  {(sales.topCustomers || []).length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Customer Name</TableHead>
                          <TableHead>Total Spent</TableHead>
                          <TableHead>Rank</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(sales.topCustomers || []).map((customer, index) => (
                          <TableRow key={customer.name || index}>
                            <TableCell className="font-medium">{customer.name}</TableCell>
                            <TableCell>{formatCurrency(customer.amount || 0)}</TableCell>
                            <TableCell>
                              <Badge variant={index < 3 ? 'default' : 'secondary'}>
                                #{index + 1}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <p className="text-muted-foreground text-center py-8">No customer data available</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};