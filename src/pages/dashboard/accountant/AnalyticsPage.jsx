import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { Badge } from '../../../components/ui/badge';
import { accountantService } from '../../../services/accountant.service';
import { TrendingUp, TrendingDown, BarChart3, AlertTriangle, CheckCircle, Target } from 'lucide-react';
import { 
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  ComposedChart, Legend, Line
} from 'recharts';
import { toast } from 'sonner';
import { useCurrency } from '../../../hooks/useCurrency';

export const AnalyticsPage = () => {
  const { formatCurrency } = useCurrency();
  const [analyticsData, setAnalyticsData] = useState({
    kpis: {},
    trendsAnalysis: {},
    forecasts: {},
    businessInsights: {}
  });
  const [timeframe, setTimeframe] = useState('30');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalyticsData();
  }, [timeframe]);

  const loadAnalyticsData = async () => {
    try {
      setLoading(true);
      
      const filters = { days: timeframe };
      
      const [kpisResult, trendsResult, forecastsResult, insightsResult] = await Promise.allSettled([
        accountantService.getAnalyticsKPIs(filters),
        accountantService.getAnalyticsTrends(filters),
        accountantService.getAnalyticsForecasts(filters),
        accountantService.getAnalyticsInsights(filters)
      ]);

      const newData = {
        kpis: kpisResult.status === 'fulfilled' && kpisResult.value 
          ? (kpisResult.value?.results || kpisResult.value?.data || {})
          : {},
        trendsAnalysis: trendsResult.status === 'fulfilled' && trendsResult.value
          ? (trendsResult.value?.results || trendsResult.value?.data || {})
          : {},
        forecasts: forecastsResult.status === 'fulfilled' && forecastsResult.value
          ? (forecastsResult.value?.results || forecastsResult.value?.data || {})
          : {},
        businessInsights: insightsResult.status === 'fulfilled' && insightsResult.value
          ? (insightsResult.value?.results || insightsResult.value?.data || {})
          : {}
      };

      console.log('Processed analytics data:', newData);
      setAnalyticsData(newData);
      
    } catch (error) {
      console.error('Failed to load analytics data:', error);
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  // Safe data extraction functions with logging
  const getDailyRevenueData = () => {
    try {
      const trends = analyticsData.trendsAnalysis;
      console.log('Daily revenue data source:', trends);
      
      // Try different possible data structures
      if (trends?.dailyRevenueTrend?.items) {
        return trends.dailyRevenueTrend.items.map(item => ({
          date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          revenue: parseFloat(item.revenue),
          transactions: item.transactions
        }));
      }
      
      // Alternative structure
      if (trends?.daily?.length > 0) {
        return trends.daily.map(item => ({
          date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          revenue: parseFloat(item.revenue),
          transactions: item.transactions
        }));
      }
      
      return [];
    } catch (error) {
      console.error('Error parsing daily revenue data:', error);
      return [];
    }
  };

  const getHourlySalesData = () => {
    try {
      const trends = analyticsData.trendsAnalysis;
      console.log('Hourly sales data source:', trends);
      
      if (trends?.hourlySalesPattern?.items) {
        return trends.hourlySalesPattern.items.map(item => ({
          hour: item.hour.substring(0, 5),
          sales: item.sales,
          revenue: parseFloat(item.revenue)
        }));
      }
      
      if (trends?.hourly?.length > 0) {
        return trends.hourly.map(item => ({
          hour: item.hour.substring(0, 5),
          sales: item.sales,
          revenue: parseFloat(item.revenue)
        }));
      }
      
      return [];
    } catch (error) {
      console.error('Error parsing hourly sales data:', error);
      return [];
    }
  };

  const getRevenueVsTransactionsData = () => {
    try {
      const trends = analyticsData.trendsAnalysis;
      console.log('Revenue vs transactions data source:', trends);
      
      if (trends?.revenueVsTransactions?.items) {
        return trends.revenueVsTransactions.items.map(item => ({
          date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          revenue: parseFloat(item.revenue),
          transactions: item.transactions
        }));
      }
      
      if (trends?.daily?.length > 0) {
        return trends.daily.map(item => ({
          date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          revenue: parseFloat(item.revenue),
          transactions: item.transactions
        }));
      }
      
      return [];
    } catch (error) {
      console.error('Error parsing revenue vs transactions data:', error);
      return [];
    }
  };

  const getForecastData = () => {
    try {
      const forecast = analyticsData.forecasts;
      console.log('Forecast data source:', forecast);
      
      if (forecast?.items) {
        return forecast.items.map(item => ({
          date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          revenue: parseFloat(item.forecastedRevenue),
          confidence: parseFloat(item.confidence)
        }));
      }
      
      if (forecast?.data?.length > 0) {
        return forecast.data.map(item => ({
          date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          revenue: parseFloat(item.revenue),
          confidence: parseFloat(item.confidence)
        }));
      }
      
      return [];
    } catch (error) {
      console.error('Error parsing forecast data:', error);
      return [];
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading analytics...</div>
        </div>
      </DashboardLayout>
    );
  }

  // Get data for display
  const dailyData = getDailyRevenueData();
  const hourlyData = getHourlySalesData();
  const rvtData = getRevenueVsTransactionsData();
  const forecastData = getForecastData();
  const insights = analyticsData.businessInsights?.insights || [];

  console.log('Processed data for display:', {
    dailyData,
    hourlyData,
    rvtData,
    forecastData,
    insights
  });

  return (
    <DashboardLayout>
      <div className="space-y-6 p-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Business Analytics</h1>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground">Timeframe:</span>
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              className="px-3 py-2 border rounded-md bg-background"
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
              {parseFloat(analyticsData.kpis?.percentChange || 0) >= 0 ? (
                <TrendingUp className="h-4 w-4 text-green-500" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500" />
              )}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(parseFloat(analyticsData.kpis?.revenue || 0))}
              </div>
              <p className={`text-xs ${
                parseFloat(analyticsData.kpis?.percentChange || 0) >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {parseFloat(analyticsData.kpis?.percentChange || 0) >= 0 ? '+' : ''}
                {analyticsData.kpis?.percentChange || 0}% from previous period
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Avg Order Value</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(parseFloat(analyticsData.kpis?.avgOrderValue || 0))}
              </div>
              <p className="text-xs text-muted-foreground">Per transaction</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Unique Customers</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {analyticsData.kpis?.uniqueCustomers || 0}
              </div>
              <p className="text-xs text-muted-foreground">In selected period</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Inventory Turnover</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {analyticsData.kpis?.inventoryTurnover || '0.00'}
              </div>
              <p className="text-xs text-muted-foreground">
                {parseFloat(analyticsData.kpis?.inventoryTurnover || 0) > 1 ? 'Good turnover rate' : 'Low turnover rate'}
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
            {dailyData.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <p className="text-muted-foreground">No trend data available for this period</p>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Daily Revenue Trend</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={dailyData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis />
                          <Tooltip formatter={(value) => [formatCurrency(value), 'Revenue']} />
                          <Area type="monotone" dataKey="revenue" stroke="#10B981" fill="#10B981" fillOpacity={0.3} />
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
                        <BarChart data={hourlyData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="hour" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="sales" fill="#10B981" />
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
                      <ComposedChart data={rvtData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis yAxisId="left" />
                        <YAxis yAxisId="right" orientation="right" />
                        <Tooltip />
                        <Legend />
                        <Bar yAxisId="right" dataKey="transactions" fill="#F59E0B" name="Transactions" />
                        <Line yAxisId="left" type="monotone" dataKey="revenue" stroke="#3B82F6" strokeWidth={2} name="Revenue" />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>

          <TabsContent value="forecasts" className="space-y-6">
            {forecastData.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <p className="text-muted-foreground">No forecast data available</p>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>7-Day Revenue Forecast</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <AreaChart data={forecastData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip formatter={(value) => [formatCurrency(value), 'Forecasted Revenue']} />
                      <Area 
                        type="monotone" 
                        dataKey="revenue" 
                        stroke="#8B5CF6" 
                        fill="#8B5CF6" 
                        fillOpacity={0.2}
                        strokeDasharray="5 5"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                  
                  <div className="mt-6 grid grid-cols-2 gap-4">
                    <div className="p-4 bg-purple-50 rounded-lg">
                      <p className="text-sm text-purple-600 font-medium">Next 7 Days Forecast</p>
                      <p className="text-2xl font-bold text-purple-900">
                        {formatCurrency(forecastData.reduce((sum, item) => sum + item.revenue, 0))}
                      </p>
                    </div>
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-600 font-medium">Average Confidence</p>
                      <p className="text-2xl font-bold text-blue-900">
                        {forecastData.length > 0 
                          ? (forecastData.reduce((sum, item) => sum + item.confidence, 0) / forecastData.length).toFixed(0)
                          : 85}%
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="insights" className="space-y-6">
            {insights.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No Insights Available</h3>
                  <p className="text-muted-foreground">
                    Insights will appear as more data becomes available.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {insights.map((insight, index) => (
                  <Card key={index}>
                    <CardHeader>
                      <div className="flex items-center space-x-2">
                        {insight.trend === 'up' && <CheckCircle className="h-5 w-5 text-green-500" />}
                        {insight.trend === 'down' && <AlertTriangle className="h-5 w-5 text-red-500" />}
                        {insight.trend === 'stable' && <Target className="h-5 w-5 text-blue-500" />}
                        <CardTitle className="text-lg">{insight.title}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground mb-3">{insight.description}</p>
                      <div className="mb-3">
                        <Badge variant={
                          insight.trend === 'up' ? 'default' : 
                          insight.trend === 'down' ? 'destructive' : 'secondary'
                        }>
                          {insight.metric}
                        </Badge>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm font-medium">Recommended Action:</p>
                        <p className="text-sm text-muted-foreground mt-1">{insight.recommendation}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};