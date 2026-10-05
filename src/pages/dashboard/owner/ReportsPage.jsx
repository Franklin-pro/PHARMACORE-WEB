import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { ownerService } from '../../../services/owner.service';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Skeleton } from '../../../components/ui/skeleton';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, DollarSign, Package, Calendar, Download, ArrowUp, ArrowDown } from 'lucide-react';
import { format, parseISO, subDays } from 'date-fns';
import { useCurrency } from '../../../hooks/useCurrency';

export const ReportsPage = () => {
  const { formatCurrency } = useCurrency();
  const [loading, setLoading] = useState(true);
  const [salesTrendData, setSalesTrendData] = useState([]);
  const [revenueByDayData, setRevenueByDayData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [summary, setSummary] = useState({
    totalRevenue: 0,
    totalSales: 0,
    averageSale: 0,
    topProduct: 'N/A',
    dailyAverage: 0,
    weeklyAverage: 0,
    monthlyRevenue: 0,
    growthRate: 0,
    totalCategories: 0,
    currency: 'RWF'
  });
  const [dateRange, setDateRange] = useState({
    startDate: format(subDays(new Date(), 7), 'yyyy-MM-dd'),
    endDate: format(new Date(), 'yyyy-MM-dd')
  });

  useEffect(() => {
    loadReports();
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

  const loadReports = async () => {
    try {
      setLoading(true);
      const response = await ownerService.getReportsDashboard();
      
      // Handle the API response structure
      const apiData = response?.data || response || {};
      
      // Extract summary data
      const summaryData = apiData.summary || {};
      const salesTrend = apiData.salesTrend || {};
      const revenueByDay = apiData.revenueByDay || {};
      const categoryDistribution = apiData.categoryDistribution || {};

      // Set summary data
      setSummary({
        totalRevenue: parseFloat(summaryData.totalRevenue || 0),
        totalSales: parseInt(summaryData.totalSales || 0),
        averageSale: parseFloat(summaryData.averageSale || 0),
        topProduct: summaryData.topProduct || 'N/A',
        dailyAverage: parseFloat(apiData.keyMetrics?.dailyAverage || 0),
        weeklyAverage: parseFloat(apiData.keyMetrics?.weeklyAverage || 0),
        monthlyRevenue: parseFloat(apiData.keyMetrics?.monthlyRevenue || 0),
        growthRate: parseFloat(apiData.keyMetrics?.growthRate || 0),
        totalCategories: parseInt(categoryDistribution.totalCategories || 0),
        currency: summaryData.currency || 'RWF'
      });

      // Process sales trend data
      if (salesTrend.labels && salesTrend.data) {
        const trendData = salesTrend.labels.map((label, index) => ({
          date: label,
          revenue: salesTrend.data[index] || 0
        }));
        setSalesTrendData(trendData);
      }

      // Process revenue by day data
      if (revenueByDay.labels && revenueByDay.data) {
        const dayData = revenueByDay.labels.map((label, index) => ({
          date: label,
          revenue: revenueByDay.data[index] || 0
        }));
        setRevenueByDayData(dayData);
      }

      // Process category distribution
      if (categoryDistribution.items && categoryDistribution.items.length > 0) {
        const catData = categoryDistribution.items.map(item => ({
          name: item.category || 'Unknown',
          value: parseFloat(item.percentage || 0),
          amount: parseFloat(item.amount || 0)
        }));
        setCategoryData(catData);
      } else {
        setCategoryData([]);
      }

    } catch (error) {
      console.error('Failed to load reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = async () => {
    try {
      setLoading(true);
      // You can add date range filter logic here if your API supports it
      // For now, just reload with default data
      await loadReports();
    } catch (error) {
      console.error('Failed to generate report:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExportReport = () => {
    try {
      // Create CSV content
      const csvContent = [
        ['Metric', 'Value'],
        ['Total Revenue', summary.totalRevenue],
        ['Total Sales', summary.totalSales],
        ['Average Sale', summary.averageSale],
        ['Top Product', summary.topProduct],
        ['Daily Average', summary.dailyAverage],
        ['Weekly Average', summary.weeklyAverage],
        ['Monthly Revenue', summary.monthlyRevenue],
        ['Growth Rate', `${summary.growthRate}%`],
        ['Total Categories', summary.totalCategories],
        [],
        ['Sales Trend'],
        ['Date', 'Revenue'],
        ...salesTrendData.map(item => [item.date, item.revenue]),
        [],
        ['Category Distribution'],
        ['Category', 'Percentage', 'Amount'],
        ...categoryData.map(item => [item.name, `${item.value}%`, item.amount])
      ].map(row => row.join(',')).join('\n');

      // Download CSV
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `report-${dateRange.startDate}-to-${dateRange.endDate}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export report:', error);
    }
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];

  const getGrowthRateColor = () => {
    if (summary.growthRate > 0) return 'text-green-600';
    if (summary.growthRate < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const getGrowthRateIcon = () => {
    if (summary.growthRate > 0) return <ArrowUp className="h-4 w-4 text-green-600" />;
    if (summary.growthRate < 0) return <ArrowDown className="h-4 w-4 text-red-600" />;
    return null;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Reports & Analytics</h1>
            <p className="text-gray-600">Track your business performance and sales metrics</p>
          </div>
          <Button onClick={handleExportReport} disabled={loading}>
            <Download className="mr-2 h-4 w-4" />
            Export Report
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Date Range</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <Label>Start Date</Label>
                <Input
                  type="date"
                  value={dateRange.startDate}
                  onChange={(e) => setDateRange({...dateRange, startDate: e.target.value})}
                  max={dateRange.endDate}
                />
              </div>
              <div>
                <Label>End Date</Label>
                <Input
                  type="date"
                  value={dateRange.endDate}
                  onChange={(e) => setDateRange({...dateRange, endDate: e.target.value})}
                  min={dateRange.startDate}
                  max={format(new Date(), 'yyyy-MM-dd')}
                />
              </div>
              <div className="flex items-end">
                <Button onClick={handleGenerateReport} className="w-full" disabled={loading}>
                  <Calendar className="mr-2 h-4 w-4" />
                  Generate Report
                </Button>
              </div>
              <div className="flex items-end">
                <div className="text-sm text-gray-500">
                  Period: {salesTrendData.length} days
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-24" />
              ) : (
                <>
                  <div className="text-2xl font-bold">{formatCurrency(summary.totalRevenue)}</div>
                  <p className="text-xs text-muted-foreground">{summary.currency}</p>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <>
                  <div className="text-2xl font-bold">{summary.totalSales}</div>
                  <p className="text-xs text-muted-foreground">Transactions</p>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Average Sale</CardTitle>
              <DollarSign className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <>
                  <div className="text-2xl font-bold">{formatCurrency(summary.averageSale)}</div>
                  <p className="text-xs text-muted-foreground">Per transaction</p>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Top Product</CardTitle>
              <Package className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-24" />
              ) : (
                <>
                  <div className="text-lg font-bold truncate">{summary.topProduct}</div>
                  <p className="text-xs text-muted-foreground">Best seller</p>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Growth Rate</CardTitle>
              {getGrowthRateIcon()}
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <>
                  <div className={`text-2xl font-bold ${getGrowthRateColor()}`}>
                    {summary.growthRate > 0 ? '+' : ''}{summary.growthRate}%
                  </div>
                  <p className="text-xs text-muted-foreground">vs previous period</p>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Sales Trend</CardTitle>
              <p className="text-sm text-muted-foreground">{salesTrendData.period || 'Last 7 Days'}</p>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-[300px] w-full" />
              ) : salesTrendData.length === 0 ? (
                <div className="h-[300px] flex items-center justify-center text-gray-500">
                  No sales data available
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={salesTrendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis tickFormatter={formatNumberCompact}/>
                    <Tooltip 
                      formatter={(value) => [formatCurrency(value), 'Revenue']}
                      labelFormatter={(label) => `Date: ${label}`}
                    />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="#3b82f6" 
                      strokeWidth={2}
                      dot={{ r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Revenue by Day</CardTitle>
              <p className="text-sm text-muted-foreground">Daily revenue breakdown</p>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-[300px] w-full" />
              ) : revenueByDayData.length === 0 ? (
                <div className="h-[300px] flex items-center justify-center text-gray-500">
                  No revenue data available
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={revenueByDayData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis tickFormatter={formatNumberCompact} />
                    <Tooltip 
                      formatter={(value) => [formatCurrency(value), 'Revenue']}
                      labelFormatter={(label) => `Date: ${label}`}
                    />
                    <Legend />
                    <Bar 
                      dataKey="revenue" 
                      fill="#10b981"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Category Distribution</CardTitle>
              <p className="text-sm text-muted-foreground">
                {categoryData.length} {categoryData.length === 1 ? 'category' : 'categories'} • Total: {formatCurrency(summary.totalRevenue)}
              </p>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-[300px] w-full" />
              ) : categoryData.length === 0 ? (
                <div className="h-[300px] flex items-center justify-center text-gray-500">
                  No category data available
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value, name, props) => {
                          if (name === 'value') return [`${value}%`, 'Percentage'];
                          return [value, name];
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-2">
                    {categoryData.map((category, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          />
                          <span className="text-sm">{category.name}</span>
                        </div>
                        <div className="text-sm font-medium">
                          {formatCurrency(category.amount)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Key Metrics</CardTitle>
              <p className="text-sm text-muted-foreground">Performance indicators</p>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  <Skeleton className="h-6 w-full" />
                  <Skeleton className="h-6 w-full" />
                  <Skeleton className="h-6 w-full" />
                  <Skeleton className="h-6 w-full" />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex justify-between items-center pb-2 border-b">
                    <span className="text-sm text-muted-foreground">Daily Average</span>
                    <span className="font-medium">{formatCurrency(summary.dailyAverage)}</span>
                  </div>
                  <div className="flex justify-between items-center pb-2 border-b">
                    <span className="text-sm text-muted-foreground">Weekly Average</span>
                    <span className="font-medium">{formatCurrency(summary.weeklyAverage)}</span>
                  </div>
                  <div className="flex justify-between items-center pb-2 border-b">
                    <span className="text-sm text-muted-foreground">Monthly Revenue</span>
                    <span className="font-medium">{formatCurrency(summary.monthlyRevenue)}</span>
                  </div>
                  <div className="flex justify-between items-center pb-2 border-b">
                    <span className="text-sm text-muted-foreground">Growth Rate</span>
                    <span className={`font-medium ${getGrowthRateColor()}`}>
                      {summary.growthRate > 0 ? '+' : ''}{summary.growthRate}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center pb-2 border-b">
                    <span className="text-sm text-muted-foreground">Total Categories</span>
                    <span className="font-medium">{summary.totalCategories}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Raw Data Section (Optional) */}
        {!loading && salesTrendData.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Detailed Sales Data</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Date</th>
                      <th className="text-right py-2">Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {salesTrendData.map((item, index) => (
                      <tr key={index} className="border-b last:border-0">
                        <td className="py-2">{item.date}</td>
                        <td className="text-right py-2 font-medium">{formatCurrency(item.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};