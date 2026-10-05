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

      // Extract data from various possible response structures
      const extractData = (result, defaultValue = {}) => {
        if (result.status === 'fulfilled' && result.value) {
          // Handle different response structures
          if (result.value?.results) return result.value.results;
          if (result.value?.data) return result.value.data;
          return result.value;
        }
        return defaultValue;
      };

      const newData = {
        kpis: extractData(kpisResult, {}),
        trendsAnalysis: extractData(trendsResult, {}),
        forecasts: extractData(forecastsResult, {}),
        businessInsights: extractData(insightsResult, {})
      };
      
      setAnalyticsData(newData);
      
    } catch (error) {
      console.error('Failed to load analytics data:', error);
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  // Safe data extraction functions with proper handling of the actual data structure
  const getDailyRevenueData = () => {
    try {
      const trends = analyticsData.trendsAnalysis;
      
      // Check if we have the dailyRevenueTrend object with items array
      if (trends?.dailyRevenueTrend?.items && Array.isArray(trends.dailyRevenueTrend.items)) {
        return trends.dailyRevenueTrend.items.map(item => ({
          date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          revenue: typeof item.revenue === 'number' ? item.revenue : parseFloat(item.revenue || 0),
          transactions: item.transactions || 0
        }));
      }
      
      // Check if trends is directly an array
      if (Array.isArray(trends) && trends.length > 0) {
        return trends.map(item => ({
          date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          revenue: typeof item.revenue === 'number' ? item.revenue : parseFloat(item.revenue || 0),
          transactions: item.transactions || 0
        }));
      }
      
      // Check for daily property
      if (trends?.daily && Array.isArray(trends.daily)) {
        return trends.daily.map(item => ({
          date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          revenue: typeof item.revenue === 'number' ? item.revenue : parseFloat(item.revenue || 0),
          transactions: item.transactions || 0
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
      
      if (trends?.hourlySalesPattern?.items && Array.isArray(trends.hourlySalesPattern.items)) {
        return trends.hourlySalesPattern.items.map(item => ({
          hour: item.hour ? item.hour.substring(0, 5) : '00:00',
          sales: item.sales || 0,
          revenue: typeof item.revenue === 'number' ? item.revenue : parseFloat(item.revenue || 0)
        }));
      }
      
      if (trends?.hourly && Array.isArray(trends.hourly)) {
        return trends.hourly.map(item => ({
          hour: item.hour ? item.hour.substring(0, 5) : '00:00',
          sales: item.sales || 0,
          revenue: typeof item.revenue === 'number' ? item.revenue : parseFloat(item.revenue || 0)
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
      
      if (trends?.revenueVsTransactions?.items && Array.isArray(trends.revenueVsTransactions.items)) {
        return trends.revenueVsTransactions.items.map(item => ({
          date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          revenue: typeof item.revenue === 'number' ? item.revenue : parseFloat(item.revenue || 0),
          transactions: item.transactions || 0
        }));
      }
      
      if (Array.isArray(trends) && trends.length > 0) {
        return trends.map(item => ({
          date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          revenue: typeof item.revenue === 'number' ? item.revenue : parseFloat(item.revenue || 0),
          transactions: item.transactions || 0
        }));
      }
      
      if (trends?.daily && Array.isArray(trends.daily)) {
        return trends.daily.map(item => ({
          date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          revenue: typeof item.revenue === 'number' ? item.revenue : parseFloat(item.revenue || 0),
          transactions: item.transactions || 0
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
      
      if (forecast?.items && Array.isArray(forecast.items)) {
        return forecast.items.map(item => ({
          date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          revenue: typeof item.forecastedRevenue === 'number' ? item.forecastedRevenue : parseFloat(item.forecastedRevenue || 0),
          confidence: typeof item.confidence === 'number' ? item.confidence : parseFloat(item.confidence || 85)
        }));
      }
      
      if (forecast?.data && Array.isArray(forecast.data)) {
        return forecast.data.map(item => ({
          date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          revenue: typeof item.revenue === 'number' ? item.revenue : parseFloat(item.revenue || 0),
          confidence: typeof item.confidence === 'number' ? item.confidence : parseFloat(item.confidence || 85)
        }));
      }
      
      if (Array.isArray(forecast)) {
        return forecast.map(item => ({
          date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          revenue: typeof item.forecastedRevenue === 'number' ? item.forecastedRevenue : parseFloat(item.forecastedRevenue || 0),
          confidence: typeof item.confidence === 'number' ? item.confidence : parseFloat(item.confidence || 85)
        }));
      }
      
      return [];
    } catch (error) {
      console.error('Error parsing forecast data:', error);
      return [];
    }
  };

  const getKPIs = () => {
    const kpis = analyticsData.kpis;
    return {
      revenue: typeof kpis?.revenue === 'number' ? kpis.revenue : parseFloat(kpis?.revenue || 0),
      percentChange: typeof kpis?.percentChange === 'number' ? kpis.percentChange : parseFloat(kpis?.percentChange || 0),
      avgOrderValue: typeof kpis?.avgOrderValue === 'number' ? kpis.avgOrderValue : parseFloat(kpis?.avgOrderValue || 0),
      uniqueCustomers: kpis?.uniqueCustomers || 0,
      inventoryTurnover: typeof kpis?.inventoryTurnover === 'number' ? kpis.inventoryTurnover : parseFloat(kpis?.inventoryTurnover || 0)
    };
  };

  const getInsights = () => {
    const insights = analyticsData.businessInsights;
    
    if (insights?.insights && Array.isArray(insights.insights)) {
      return insights.insights;
    }
    
    if (Array.isArray(insights)) {
      return insights;
    }
    
    return [];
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
  const kpis = getKPIs();
  const insights = getInsights();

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
              {kpis.percentChange >= 0 ? (
                <TrendingUp className="h-4 w-4 text-green-500" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500" />
              )}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(kpis.revenue)}
              </div>
              <p className={`text-xs ${
                kpis.percentChange >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {kpis.percentChange >= 0 ? '+' : ''}{kpis.percentChange}% from previous period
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
                {formatCurrency(kpis.avgOrderValue)}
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
                {kpis.uniqueCustomers}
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
                {kpis.inventoryTurnover.toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground">
                {kpis.inventoryTurnover > 1 ? 'Good turnover rate' : 'Low turnover rate'}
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
            {dailyData.length === 0 && hourlyData.length === 0 && rvtData.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No trend data available for this period</p>
                  <p className="text-sm text-muted-foreground mt-2">Try selecting a different timeframe</p>
                </CardContent>
              </Card>
            ) : (
              <>
                {(dailyData.length > 0 || hourlyData.length > 0) && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {dailyData.length > 0 && (
                      <Card>
                        <CardHeader>
                          <CardTitle>Daily Revenue Trend</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ResponsiveContainer width="100%" height={300}>
                            <AreaChart data={dailyData}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="date" />
                              <YAxis tickFormatter={(value) => formatCurrency(value).replace('KES', '')} />
                              <Tooltip formatter={(value) => [formatCurrency(value), 'Revenue']} />
                              <Area type="monotone" dataKey="revenue" stroke="#10B981" fill="#10B981" fillOpacity={0.3} />
                            </AreaChart>
                          </ResponsiveContainer>
                        </CardContent>
                      </Card>
                    )}

                    {hourlyData.length > 0 && (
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
                              <Tooltip formatter={(value, name) => [value, name === 'sales' ? 'Sales Count' : 'Revenue']} />
                              <Bar dataKey="sales" fill="#10B981" name="Sales Count" />
                            </BarChart>
                          </ResponsiveContainer>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                )}

                {rvtData.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Revenue vs Transactions</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={400}>
                        <ComposedChart data={rvtData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis yAxisId="left" tickFormatter={(value) => formatCurrency(value).replace('KES', '')} />
                          <YAxis yAxisId="right" orientation="right" />
                          <Tooltip 
                            formatter={(value, name, props) => {
                              if (name === 'revenue') return [formatCurrency(value), 'Revenue'];
                              return [value, 'Transactions'];
                            }}
                          />
                          <Legend />
                          <Bar yAxisId="right" dataKey="transactions" fill="#F59E0B" name="Transactions" />
                          <Line yAxisId="left" type="monotone" dataKey="revenue" stroke="#3B82F6" strokeWidth={2} name="Revenue" />
                        </ComposedChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                )}
              </>
            )}
          </TabsContent>

          <TabsContent value="forecasts" className="space-y-6">
            {forecastData.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No Forecast Data Available</h3>
                  <p className="text-muted-foreground">
                    Forecast data will appear as more historical data becomes available.
                  </p>
                  <p className="text-sm text-muted-foreground mt-2">Try selecting a longer timeframe</p>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>Revenue Forecast</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <AreaChart data={forecastData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis tickFormatter={(value) => formatCurrency(value).replace('KES', '')} />
                      <Tooltip formatter={(value) => [formatCurrency(value), 'Forecasted Revenue']} />
                      <Area 
                        type="monotone" 
                        dataKey="revenue" 
                        stroke="#8B5CF6" 
                        fill="#8B5CF6" 
                        fillOpacity={0.2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                  
                  <div className="mt-6 grid grid-cols-2 gap-4">
                    <div className="p-4 bg-purple-50 rounded-lg">
                      <p className="text-sm text-purple-600 font-medium">Total Forecasted Revenue</p>
                      <p className="text-2xl font-bold text-purple-900">
                        {formatCurrency(forecastData.reduce((sum, item) => sum + item.revenue, 0))}
                      </p>
                    </div>
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-600 font-medium">Average Confidence</p>
                      <p className="text-2xl font-bold text-blue-900">
                        {(forecastData.reduce((sum, item) => sum + item.confidence, 0) / forecastData.length).toFixed(0)}%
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
                  <p className="text-sm text-muted-foreground mt-2">Check back after more transactions have been processed</p>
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
                      {insight.recommendation && (
                        <div className="p-3 bg-gray-50 rounded-lg">
                          <p className="text-sm font-medium">Recommended Action:</p>
                          <p className="text-sm text-muted-foreground mt-1">{insight.recommendation}</p>
                        </div>
                      )}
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