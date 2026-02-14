import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { accountantService } from '../../../services/accountant.service';
import { TrendingUp, TrendingDown, BarChart3, PieChart, Activity, Target, AlertTriangle, CheckCircle } from 'lucide-react';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart as RechartsPieChart, Pie, Cell, AreaChart, Area, ComposedChart, Legend,
  RadialBarChart, RadialBar, ScatterChart, Scatter
} from 'recharts';
import { toast } from 'sonner';
import { useCurrency } from '../../../hooks/useCurrency';

export const AnalyticsPage = () => {
  const { formatCurrency } = useCurrency();
  const [analyticsData, setAnalyticsData] = useState({
    analytics: {},
    kpis: {},
    trends: {},
    forecasts: {},
    insights: []
  });
  const [timeframe, setTimeframe] = useState('30'); // days
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalyticsData();
  }, [timeframe]);

  const loadAnalyticsData = async () => {
    try {
      setLoading(true);
      
      const filters = { days: timeframe };
      
      const [
        analytics,
        kpis,
        trends,
        forecasts,
        insights
      ] = await Promise.all([
        accountantService.getAnalytics(),
        accountantService.getAnalyticsKPIs(),
        accountantService.getAnalyticsTrends(filters),
        accountantService.getAnalyticsForecasts(filters),
        accountantService.getAnalyticsInsights()
      ]);

      setAnalyticsData({
        analytics: analytics?.results || analytics?.data || {},
        kpis: kpis?.results || kpis?.data || {},
        trends: trends?.results || trends?.data || {},
        forecasts: forecasts?.results || forecasts?.data || {},
        insights: insights?.results || insights?.data || []
      });
    } catch (error) {
      console.error('Failed to load analytics data:', error);
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  const calculateKPIs = (recentSales, allSales, medicines) => {
    const currentRevenue = recentSales.reduce((sum, sale) => 
      sum + parseFloat(sale.final_amount || sale.total_amount || 0), 0
    );

    // Calculate previous period for comparison
    const previousPeriodStart = new Date();
    previousPeriodStart.setDate(previousPeriodStart.getDate() - (parseInt(timeframe) * 2));
    const previousPeriodEnd = new Date();
    previousPeriodEnd.setDate(previousPeriodEnd.getDate() - parseInt(timeframe));

    const previousSales = allSales.filter(sale => {
      const saleDate = new Date(sale.created_at || sale.createdAt);
      return saleDate >= previousPeriodStart && saleDate <= previousPeriodEnd;
    });

    const previousRevenue = previousSales.reduce((sum, sale) => 
      sum + parseFloat(sale.final_amount || sale.total_amount || 0), 0
    );

    const revenueGrowth = previousRevenue > 0 ? 
      ((currentRevenue - previousRevenue) / previousRevenue * 100) : 0;

    const averageOrderValue = recentSales.length > 0 ? 
      currentRevenue / recentSales.length : 0;

    const previousAOV = previousSales.length > 0 ? 
      previousRevenue / previousSales.length : 0;

    const aovGrowth = previousAOV > 0 ? 
      ((averageOrderValue - previousAOV) / previousAOV * 100) : 0;

    // Customer metrics
    const uniqueCustomers = new Set(
      recentSales
        .filter(sale => sale.customer_name && sale.customer_name !== 'Walk-in Customer')
        .map(sale => sale.customer_name)
    ).size;

    const previousUniqueCustomers = new Set(
      previousSales
        .filter(sale => sale.customer_name && sale.customer_name !== 'Walk-in Customer')
        .map(sale => sale.customer_name)
    ).size;

    const customerGrowth = previousUniqueCustomers > 0 ? 
      ((uniqueCustomers - previousUniqueCustomers) / previousUniqueCustomers * 100) : 0;

    // Inventory turnover
    const totalStockValue = medicines.reduce((sum, med) => 
      sum + (parseFloat(med.unit_price || 0) * parseInt(med.stock_quantity || 0)), 0
    );

    const cogs = recentSales.reduce((sum, sale) => {
      const saleItems = sale.SaleItems || [];
      return sum + saleItems.reduce((itemSum, item) => {
        const medicine = medicines.find(med => med.id === item.medicine_id);
        return itemSum + (parseFloat(medicine?.unit_price || 0) * parseInt(item.quantity || 0));
      }, 0);
    }, 0);

    const inventoryTurnover = totalStockValue > 0 ? cogs / totalStockValue : 0;

    return {
      revenue: {
        current: currentRevenue,
        growth: revenueGrowth,
        trend: revenueGrowth >= 0 ? 'up' : 'down'
      },
      averageOrderValue: {
        current: averageOrderValue,
        growth: aovGrowth,
        trend: aovGrowth >= 0 ? 'up' : 'down'
      },
      customers: {
        current: uniqueCustomers,
        growth: customerGrowth,
        trend: customerGrowth >= 0 ? 'up' : 'down'
      },
      inventoryTurnover: {
        current: inventoryTurnover,
        trend: inventoryTurnover > 1 ? 'up' : 'down'
      },
      transactionCount: {
        current: recentSales.length,
        growth: previousSales.length > 0 ? 
          ((recentSales.length - previousSales.length) / previousSales.length * 100) : 0
      }
    };
  };

  const calculateTrends = (sales) => {
    // Daily revenue trend
    const dailyRevenue = {};
    sales.forEach(sale => {
      const date = new Date(sale.created_at || sale.createdAt).toISOString().split('T')[0];
      dailyRevenue[date] = (dailyRevenue[date] || 0) + parseFloat(sale.final_amount || sale.total_amount || 0);
    });

    const dailyTrend = Object.entries(dailyRevenue)
      .sort(([a], [b]) => new Date(a) - new Date(b))
      .map(([date, revenue]) => ({
        date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        revenue,
        transactions: sales.filter(sale => 
          new Date(sale.created_at || sale.createdAt).toISOString().split('T')[0] === date
        ).length
      }));

    // Hourly sales pattern
    const hourlySales = Array(24).fill(0);
    sales.forEach(sale => {
      const hour = new Date(sale.created_at || sale.createdAt).getHours();
      hourlySales[hour]++;
    });

    const hourlyPattern = hourlySales.map((count, hour) => ({
      hour: `${hour}:00`,
      sales: count,
      revenue: sales
        .filter(sale => new Date(sale.created_at || sale.createdAt).getHours() === hour)
        .reduce((sum, sale) => sum + parseFloat(sale.final_amount || sale.total_amount || 0), 0)
    }));

    // Payment method trends
    const paymentTrends = {};
    sales.forEach(sale => {
      const method = sale.payment_method || 'CASH';
      const date = new Date(sale.created_at || sale.createdAt).toISOString().split('T')[0];
      if (!paymentTrends[method]) paymentTrends[method] = {};
      paymentTrends[method][date] = (paymentTrends[method][date] || 0) + 1;
    });

    return {
      daily: dailyTrend,
      hourly: hourlyPattern,
      paymentMethods: paymentTrends
    };
  };

  const generateForecasts = (allSales) => {
    // Simple linear regression for revenue forecast
    const monthlyRevenue = {};
    allSales.forEach(sale => {
      const month = new Date(sale.created_at || sale.createdAt).toISOString().substring(0, 7);
      monthlyRevenue[month] = (monthlyRevenue[month] || 0) + parseFloat(sale.final_amount || sale.total_amount || 0);
    });

    const months = Object.keys(monthlyRevenue).sort();
    const revenues = months.map(month => monthlyRevenue[month]);

    // Calculate trend
    const n = revenues.length;
    if (n < 2) return { nextMonth: 0, trend: 'stable' };

    const sumX = n * (n - 1) / 2;
    const sumY = revenues.reduce((sum, rev) => sum + rev, 0);
    const sumXY = revenues.reduce((sum, rev, i) => sum + (i * rev), 0);
    const sumX2 = n * (n - 1) * (2 * n - 1) / 6;

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    const nextMonthForecast = slope * n + intercept;
    const trend = slope > 0 ? 'growing' : slope < 0 ? 'declining' : 'stable';

    return {
      nextMonth: Math.max(0, nextMonthForecast),
      trend,
      confidence: Math.min(95, Math.max(60, 80 + (n - 2) * 5)) // Confidence increases with more data
    };
  };

  const generateInsights = (sales, medicines, payments) => {
    const insights = [];

    // Revenue insights
    const totalRevenue = sales.reduce((sum, sale) => 
      sum + parseFloat(sale.final_amount || sale.total_amount || 0), 0
    );

    if (sales.length > 0) {
      const avgOrderValue = totalRevenue / sales.length;
      if (avgOrderValue > 50) {
        insights.push({
          type: 'positive',
          title: 'High Average Order Value',
          description: `Your average order value of ${formatCurrency(avgOrderValue)} is performing well.`,
          action: 'Consider upselling strategies to maintain this trend.'
        });
      } else if (avgOrderValue < 20) {
        insights.push({
          type: 'warning',
          title: 'Low Average Order Value',
          description: `Average order value of ${formatCurrency(avgOrderValue)} could be improved.`,
          action: 'Implement bundling or minimum order promotions.'
        });
      }
    }

    // Inventory insights
    const lowStockItems = medicines.filter(med => med.stock_quantity < 10).length;
    if (lowStockItems > 0) {
      insights.push({
        type: 'warning',
        title: 'Low Stock Alert',
        description: `${lowStockItems} medicines are running low on stock.`,
        action: 'Review and reorder inventory to prevent stockouts.'
      });
    }

    // Payment method insights
    const paymentMethods = {};
    sales.forEach(sale => {
      const method = sale.payment_method || 'CASH';
      paymentMethods[method] = (paymentMethods[method] || 0) + 1;
    });

    const cashPercentage = ((paymentMethods.CASH || 0) / sales.length) * 100;
    if (cashPercentage > 80) {
      insights.push({
        type: 'info',
        title: 'High Cash Transactions',
        description: `${cashPercentage.toFixed(1)}% of transactions are cash-based.`,
        action: 'Consider promoting digital payment options for better tracking.'
      });
    }

    // Peak hours insight
    const hourlySales = Array(24).fill(0);
    sales.forEach(sale => {
      const hour = new Date(sale.created_at || sale.createdAt).getHours();
      hourlySales[hour]++;
    });

    const peakHour = hourlySales.indexOf(Math.max(...hourlySales));
    if (hourlySales[peakHour] > 0) {
      insights.push({
        type: 'info',
        title: 'Peak Sales Hour',
        description: `Most sales occur around ${peakHour}:00.`,
        action: 'Ensure adequate staffing during peak hours.'
      });
    }

    return insights;
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading analytics...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Business Analytics</h1>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground">Timeframe:</span>
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              className="px-3 py-2 border rounded-md"
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
              <option value="365">Last year</option>
            </select>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Revenue</CardTitle>
              {analyticsData.kpis.revenue?.trend === 'up' ? (
                <TrendingUp className="h-4 w-4 text-green-500" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500" />
              )}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(analyticsData.kpis.revenue?.current || 0)}
              </div>
              <p className={`text-xs ${
                analyticsData.kpis.revenue?.growth >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {analyticsData.kpis.revenue?.growth >= 0 ? '+' : ''}
                {analyticsData.kpis.revenue?.growth?.toFixed(1) || 0}% from previous period
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Avg Order Value</CardTitle>
              {analyticsData.kpis.averageOrderValue?.trend === 'up' ? (
                <TrendingUp className="h-4 w-4 text-green-500" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500" />
              )}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(analyticsData.kpis.averageOrderValue?.current || 0)}
              </div>
              <p className={`text-xs ${
                analyticsData.kpis.averageOrderValue?.growth >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {analyticsData.kpis.averageOrderValue?.growth >= 0 ? '+' : ''}
                {analyticsData.kpis.averageOrderValue?.growth?.toFixed(1) || 0}% from previous period
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Unique Customers</CardTitle>
              {analyticsData.kpis.customers?.trend === 'up' ? (
                <TrendingUp className="h-4 w-4 text-green-500" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500" />
              )}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {analyticsData.kpis.customers?.current || 0}
              </div>
              <p className={`text-xs ${
                analyticsData.kpis.customers?.growth >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {analyticsData.kpis.customers?.growth >= 0 ? '+' : ''}
                {analyticsData.kpis.customers?.growth?.toFixed(1) || 0}% from previous period
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Inventory Turnover</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {analyticsData.kpis.inventoryTurnover?.current?.toFixed(2) || '0.00'}
              </div>
              <p className="text-xs text-muted-foreground">
                {analyticsData.kpis.inventoryTurnover?.current > 1 ? 'Good turnover rate' : 'Low turnover rate'}
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="trends" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="trends">Trends Analysis</TabsTrigger>
            <TabsTrigger value="forecasts">Forecasts</TabsTrigger>
            <TabsTrigger value="insights">Business Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="trends" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Daily Revenue Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={analyticsData.trends.daily || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip formatter={(value) => [formatCurrency(value), 'Revenue']} />
                      <Area type="monotone" dataKey="revenue" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Hourly Sales Pattern</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={analyticsData.trends.hourly || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="hour" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="sales" fill="#10b981" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Revenue vs Transactions</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <ComposedChart data={analyticsData.trends.daily || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Bar yAxisId="right" dataKey="transactions" fill="#f59e0b" name="Transactions" />
                    <Line yAxisId="left" type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} name="Revenue" />
                  </ComposedChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="forecasts" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Revenue Forecast</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-blue-600">
                        {formatCurrency(analyticsData.forecasts.nextMonth || 0)}
                      </div>
                      <p className="text-sm text-muted-foreground">Predicted next month revenue</p>
                    </div>
                    
                    <div className="flex items-center justify-center space-x-4">
                      <Badge variant={
                        analyticsData.forecasts.trend === 'growing' ? 'default' : 
                        analyticsData.forecasts.trend === 'declining' ? 'destructive' : 'secondary'
                      }>
                        {analyticsData.forecasts.trend === 'growing' && <TrendingUp className="h-3 w-3 mr-1" />}
                        {analyticsData.forecasts.trend === 'declining' && <TrendingDown className="h-3 w-3 mr-1" />}
                        {analyticsData.forecasts.trend || 'Stable'}
                      </Badge>
                      
                      <div className="text-sm text-muted-foreground">
                        {analyticsData.forecasts.confidence || 75}% confidence
                      </div>
                    </div>

                    <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-medium text-blue-900">Forecast Insights</h4>
                      <p className="text-sm text-blue-700 mt-1">
                        {analyticsData.forecasts.trend === 'growing' && 
                          'Revenue is projected to grow. Consider increasing inventory and staffing.'}
                        {analyticsData.forecasts.trend === 'declining' && 
                          'Revenue may decline. Review pricing and marketing strategies.'}
                        {analyticsData.forecasts.trend === 'stable' && 
                          'Revenue is expected to remain stable. Focus on operational efficiency.'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Key Performance Indicators</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                      <div>
                        <div className="font-medium text-green-900">Revenue Growth</div>
                        <div className="text-sm text-green-700">
                          {analyticsData.kpis.revenue?.growth >= 0 ? 'Positive' : 'Negative'} trend
                        </div>
                      </div>
                      <div className="text-2xl font-bold text-green-600">
                        {analyticsData.kpis.revenue?.growth >= 0 ? '+' : ''}
                        {analyticsData.kpis.revenue?.growth?.toFixed(1) || 0}%
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                      <div>
                        <div className="font-medium text-blue-900">Customer Growth</div>
                        <div className="text-sm text-blue-700">
                          {analyticsData.kpis.customers?.growth >= 0 ? 'Expanding' : 'Contracting'} customer base
                        </div>
                      </div>
                      <div className="text-2xl font-bold text-blue-600">
                        {analyticsData.kpis.customers?.growth >= 0 ? '+' : ''}
                        {analyticsData.kpis.customers?.growth?.toFixed(1) || 0}%
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                      <div>
                        <div className="font-medium text-purple-900">Order Value Growth</div>
                        <div className="text-sm text-purple-700">
                          Average order value trend
                        </div>
                      </div>
                      <div className="text-2xl font-bold text-purple-600">
                        {analyticsData.kpis.averageOrderValue?.growth >= 0 ? '+' : ''}
                        {analyticsData.kpis.averageOrderValue?.growth?.toFixed(1) || 0}%
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="insights" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {analyticsData.insights.map((insight, index) => (
                <Card key={index}>
                  <CardHeader>
                    <div className="flex items-center space-x-2">
                      {insight.type === 'positive' && <CheckCircle className="h-5 w-5 text-green-500" />}
                      {insight.type === 'warning' && <AlertTriangle className="h-5 w-5 text-yellow-500" />}
                      {insight.type === 'info' && <Target className="h-5 w-5 text-blue-500" />}
                      <CardTitle className="text-lg">{insight.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-3">{insight.description}</p>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm font-medium">Recommended Action:</p>
                      <p className="text-sm text-muted-foreground mt-1">{insight.action}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {analyticsData.insights.length === 0 && (
              <Card>
                <CardContent className="text-center py-12">
                  <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No Insights Available</h3>
                  <p className="text-muted-foreground">
                    Insights will appear as more data becomes available. Continue using the system to generate meaningful analytics.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};