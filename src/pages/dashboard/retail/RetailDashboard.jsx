import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { retailsService } from '../../../services/retails.service';
import { 
  Package, 
  DollarSign, 
  AlertTriangle, 
  TrendingUp,
  CreditCard,
  Pill,
  ArrowUpRight,
  Activity,
  ShoppingCart,
  Zap
} from 'lucide-react';
import useAuthStore from '../../../store/auth.store';
import { Navigate } from 'react-router-dom';
import { RetailDashboardLayout } from '../../../components/layout/RetailDashboardLayout';
import { formatCurrency, formatCompactNumber } from '../../../utils/currency';
import {
  BarChart as RechartsBarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

const RetailDashboard = () => {
  const { user, role } = useAuthStore();
  
  if (!user || user.business_type !== 'RETAIL' || role !== 'PHARMACIST') {
    return <Navigate to="/login" replace />;
  }

  const [dashboardData, setDashboardData] = useState({
    today: null,
    week: null,
    month: null,
    stock: null,
    expiring: null,
    top_medicines: [],
    payment_methods: null,
    daily_trend: [],
    currency: 'KES'
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const response = await retailsService.getDashboard();
      
      if (response?.success && response.data) {
        setDashboardData({
          today: response.data.today || null,
          week: response.data.week || null,
          month: response.data.month || null,
          stock: response.data.stock || null,
          expiring: response.data.expiring || null,
          top_medicines: Array.isArray(response.data.top_medicines) ? response.data.top_medicines : [],
          payment_methods: response.data.payment_methods || null,
          daily_trend: Array.isArray(response.data.daily_trend) ? response.data.daily_trend : [],
          currency: response.currency || 'KES'
        });
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <RetailDashboardLayout>
        <div className="p-6">
          <div className="flex justify-center items-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading dashboard...</p>
            </div>
          </div>
        </div>
      </RetailDashboardLayout>
    );
  }

  const prepareChartData = () => {
    const paymentData = [
      { name: 'Cash', value: dashboardData.payment_methods?.cash_sales || 0, color: '#10b981' },
      { name: 'Insurance', value: dashboardData.payment_methods?.insurance_sales || 0, color: '#3b82f6' },
      { name: 'Pending', value: dashboardData.payment_methods?.pending_insurance || 0, color: '#f97316' }
    ].filter(item => item.value > 0);

    return paymentData;
  };

  return (
    <RetailDashboardLayout>
      <div className="p-6 space-y-6 bg-gradient-to-br from-slate-50 to-white min-h-screen">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Retail Dashboard</h1>
            <p className="text-gray-500 mt-1">Track your pharmacy performance and key metrics</p>
          </div>
          <div className="text-right bg-white px-4 py-3 rounded-lg shadow">
            <div className="text-xs font-medium text-gray-600 uppercase">Currency</div>
            <div className="text-2xl font-bold text-blue-600">{dashboardData.currency}</div>
          </div>
        </div>

        {/* Top 4 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Today's Revenue */}
          <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-600 font-medium uppercase tracking-wider">Today's Revenue</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">
                    {formatCompactNumber(dashboardData.today?.revenue || 0)}
                  </p>
                  <p className="text-xs text-green-600 mt-2 flex items-center">
                    <ArrowUpRight className="h-3 w-3 mr-1" />
                    {dashboardData.today?.sales_count || 0} transactions
                  </p>
                </div>
                <div className="p-3 bg-blue-100 rounded-lg">
                  <DollarSign className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Today's Profit */}
          <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-600 font-medium uppercase tracking-wider">Today's Profit</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">
                    {formatCompactNumber(dashboardData.today?.profit || 0)}
                  </p>
                  <p className="text-xs text-green-600 mt-2 flex items-center">
                    <Zap className="h-3 w-3 mr-1" />
                    100% margin
                  </p>
                </div>
                <div className="p-3 bg-green-100 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stock Value */}
          <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-600 font-medium uppercase tracking-wider">Inventory Value</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">
                    {formatCompactNumber(dashboardData.stock?.total_stock_value || 0)}
                  </p>
                  <p className="text-xs text-purple-600 mt-2 flex items-center">
                    <Activity className="h-3 w-3 mr-1" />
                    {dashboardData.stock?.total_medicines || 0} items
                  </p>
                </div>
                <div className="p-3 bg-purple-100 rounded-lg">
                  <Package className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Expiring Medicines */}
          <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-600 font-medium uppercase tracking-wider">Expiring Soon</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">
                    {dashboardData.expiring?.count || 0}
                  </p>
                  <p className="text-xs text-orange-600 mt-2 flex items-center">
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    batches to monitor
                  </p>
                </div>
                <div className="p-3 bg-orange-100 rounded-lg">
                  <AlertTriangle className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sales Trend Chart - 2 columns */}
          <div className="lg:col-span-2">
            <Card className="border-0 shadow-lg h-full">
              <CardHeader className="pb-2 border-b">
                <CardTitle className="text-lg">7-Day Sales Trend</CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                {dashboardData.daily_trend && dashboardData.daily_trend.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={dashboardData.daily_trend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis 
                        dataKey="date" 
                        stroke="#6b7280"
                        tickFormatter={(date) => new Date(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                      />
                      <YAxis stroke="#6b7280" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }}
                        formatter={(value) => formatCompactNumber(value)}
                        labelFormatter={(label) => new Date(label).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="revenue" 
                        stroke="#3b82f6" 
                        strokeWidth={3}
                        dot={{ fill: '#3b82f6', r: 5 }}
                        activeDot={{ r: 7 }}
                        name="Revenue"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="sales_count" 
                        stroke="#10b981" 
                        strokeWidth={3}
                        dot={{ fill: '#10b981', r: 5 }}
                        activeDot={{ r: 7 }}
                        yAxisId="right"
                        name="Transactions"
                      />
                      <YAxis yAxisId="right" orientation="right" stroke="#6b7280" />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-64 flex items-center justify-center text-gray-400">
                    No data available
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Payment Methods Pie Chart */}
          <Card className="border-0 shadow-lg">
            <CardHeader className="pb-2 border-b">
              <CardTitle className="text-lg">Payment Distribution</CardTitle>
            </CardHeader>
            <CardContent className="pt-6 flex justify-center">
              {prepareChartData().length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={prepareChartData()}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {prepareChartData().map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => value} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-64 flex items-center justify-center text-gray-400">
                  No payment data available
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Period Performance & Stock Status */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Weekly vs Monthly Revenue */}
          <Card className="border-0 shadow-lg">
            <CardHeader className="pb-2 border-b">
              <CardTitle className="text-lg">Period Revenue Comparison</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <ResponsiveContainer width="100%" height={300}>
                <RechartsBarChart data={[
                  { period: 'This Week', revenue: dashboardData.week?.revenue || 0, profit: dashboardData.week?.profit || 0 },
                  { period: 'This Month', revenue: dashboardData.month?.revenue || 0, profit: dashboardData.month?.net_profit || 0 }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="period" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }}
                    formatter={(value) => formatCompactNumber(value)}
                  />
                  <Legend />
                  <Bar dataKey="revenue" fill="#3b82f6" name="Revenue" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="profit" fill="#10b981" name="Profit" radius={[8, 8, 0, 0]} />
                </RechartsBarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Top Products & Inventory Status */}
          <Card className="border-0 shadow-lg">
            <CardHeader className="pb-2 border-b">
              <CardTitle className="text-lg">Top Medicines & Inventory</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                {dashboardData.top_medicines && dashboardData.top_medicines.length > 0 ? (
                  <>
                    <div className="space-y-3 mb-6">
                      <h3 className="text-sm font-semibold text-gray-700">Best Sellers</h3>
                      {dashboardData.top_medicines.slice(0, 3).map((medicine, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gradient-to-r from-blue-50 to-transparent rounded-lg border border-blue-100">
                          <div className="flex items-center">
                            <div className="h-8 w-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold mr-3">
                              {index + 1}
                            </div>
                            <div>
                              <p className="font-medium text-gray-900 text-sm">{medicine.name}</p>
                              <p className="text-xs text-gray-500">{medicine.total_sold} units sold</p>
                            </div>
                          </div>
                          <p className="font-semibold text-blue-600 text-sm">
                            {formatCompactNumber(medicine.total_revenue || 0)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="text-center py-4 text-gray-400 flex flex-col items-center">
                    <ShoppingCart className="h-8 w-8 mb-2 opacity-50" />
                    <p className="text-sm">No sales data yet</p>
                  </div>
                )}

                <div className="pt-4 border-t space-y-2">
                  <h3 className="text-sm font-semibold text-gray-700">Inventory Status</h3>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-3 bg-purple-50 rounded-lg border border-purple-100">
                      <p className="text-2xl font-bold text-purple-600">{formatCompactNumber(dashboardData.stock?.total_medicines || 0)}</p>
                      <p className="text-xs text-gray-600">Total Items</p>
                    </div>
                    <div className="p-3 bg-red-50 rounded-lg border border-red-100">
                      <p className="text-2xl font-bold text-red-600">{dashboardData.stock?.low_stock || 0}</p>
                      <p className="text-xs text-gray-600">Low Stock</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Expiring Medicines Details - Simplified */}
        {dashboardData.expiring?.batches && dashboardData.expiring.batches.length > 0 && (
          <Card className="border-0 shadow-lg border-l-4 border-l-orange-600">
            <CardHeader className="pb-2 border-b bg-orange-50">
              <CardTitle className="text-lg text-orange-900">⚠️ Expiring Medicines Alert</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {dashboardData.expiring.batches.map((batch, index) => {
                  const expiryDate = new Date(batch.expiry_date);
                  const today = new Date();
                  const daysLeft = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
                  
                  return (
                    <div key={index} className={`p-4 rounded-lg border-2 ${
                      daysLeft <= 7 
                        ? 'border-red-300 bg-red-50' 
                        : daysLeft <= 30
                        ? 'border-orange-300 bg-orange-50'
                        : 'border-yellow-300 bg-yellow-50'
                    }`}>
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-semibold text-gray-900">{batch.medicine_name}</p>
                          <p className="text-xs text-gray-600 font-mono mt-1">{batch.batch_number}</p>
                        </div>
                        <span className={`px-2 py-1 rounded text-xs font-bold whitespace-nowrap ${
                          daysLeft <= 7 
                            ? 'bg-red-200 text-red-800'
                            : daysLeft <= 30
                            ? 'bg-orange-200 text-orange-800'
                            : 'bg-yellow-200 text-yellow-800'
                        }`}>
                          {daysLeft}d
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">📦 {batch.quantity} units</span>
                        <span className="text-gray-600">📅 {expiryDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </RetailDashboardLayout>
  );
};

export default RetailDashboard;
