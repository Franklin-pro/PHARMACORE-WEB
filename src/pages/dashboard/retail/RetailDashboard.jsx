import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { retailsService } from '../../../services/retails.service';
import { 
  Package, 
  DollarSign, 
  AlertTriangle, 
  TrendingUp,
  TrendingDown,
  CreditCard,
  Calendar,
  Clock,
  Store,
  CircleDollarSign,
  BarChart3,
  PieChart as PieChartIcon,
  RefreshCw,
  ChevronRight,
  AlertCircle,
  CheckCircle,
  Users,
  ShoppingCart,
  Award,
  Activity
} from 'lucide-react';
import useAuthStore from '../../../store/auth.store';
import { Navigate } from 'react-router-dom';
import { RetailDashboardLayout } from '../../../components/layout/RetailDashboardLayout';
import { formatCurrency, formatCompactNumber } from '../../../utils/currency';
import {
  BarChart,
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
  ResponsiveContainer,
  AreaChart,
  Area,
  ComposedChart
} from 'recharts';

// Custom Tooltip Component
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 rounded-md shadow-sm border border-gray-100">
        <p className="text-sm font-semibold text-gray-900 mb-2">{label}</p>
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center gap-2 text-sm">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-gray-600">{entry.name}:</span>
            <span className="font-medium text-gray-900">{formatCompactNumber(entry.value)}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

// Stat Card Component
const StatCard = ({ title, value, icon: Icon, color, subtitle }) => {
  const getColorClasses = () => {
    const colors = {
      blue: 'bg-blue-50 text-blue-600 border-blue-100',
      green: 'bg-green-50 text-green-600 border-green-100',
      purple: 'bg-purple-50 text-purple-600 border-purple-100',
      orange: 'bg-orange-50 text-orange-600 border-orange-100',
      red: 'bg-red-50 text-red-600 border-red-100',
      indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    };
    return colors[color] || colors.blue;
  };

  return (
    <div className="group relative">
      <div className="absolute -inset-0.5 bg-gradient-to-r from-gray-100 to-gray-50 rounded-md blur opacity-0 group-hover:opacity-100 transition duration-300"></div>
      <div className="relative bg-white rounded-md p-6 shadow-sm border border-gray-100 hover:shadow-sm transition-all duration-300">
        <div className="flex items-start justify-between">
          <div className="space-y-3">
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">{title}</p>
            <div>
              <p className="text-3xl font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-500 mt-2">{subtitle}</p>
            </div>
          </div>
          <div className={`p-4 rounded-md ${getColorClasses()} border`}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
      </div>
    </div>
  );
};

// Progress Bar Component
const ProgressBar = ({ value, max, color }) => {
  const percentage = max > 0 ? (value / max) * 100 : 0;
  return (
    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
      <div 
        className="h-full rounded-full transition-all duration-500"
        style={{ 
          width: `${percentage}%`,
          background: color === 'red' ? 'linear-gradient(90deg, #f87171, #ef4444)' :
                     color === 'green' ? 'linear-gradient(90deg, #4ade80, #22c55e)' :
                     color === 'blue' ? 'linear-gradient(90deg, #60a5fa, #3b82f6)' :
                     'linear-gradient(90deg, #fbbf24, #f59e0b)'
        }}
      />
    </div>
  );
};

const RetailDashboard = () => {
  const { user, role } = useAuthStore();
  const businessType = (user?.business_type || user?.pharmacyType || user?.pharmacy_type || '').toString().toUpperCase();
  const department = (user?.department || user?.department_type || user?.departmentType || '').toString().toUpperCase();
  const canAccessRetailDashboard =
    role === 'PHARMACIST' &&
    department === 'RETAIL' &&
    (businessType === 'RETAIL' || businessType === 'WHOLESALE');
  
  if (!user || !canAccessRetailDashboard) {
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
    currency: 'RWF'
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const response = await retailsService.getDashboard();
      
      if (response?.success && response.data) {
        setDashboardData({
          today: response.data.today || { revenue: 0, profit: 0, sales_count: 0 },
          week: response.data.week || { revenue: 0, profit: 0, sales_count: 0 },
          month: response.data.month || { revenue: 0, profit: 0, sales_count: 0 },
          stock: response.data.stock || { total_stock_value: 0, total_medicines: 0, low_stock: 0 },
          expiring: response.data.expiring || { count: 0, batches: [] },
          top_medicines: Array.isArray(response.data.top_medicines) ? response.data.top_medicines : [],
          payment_methods: response.data.payment_methods || { cash_sales: 0, insurance_sales: 0, pending_insurance: 0 },
          daily_trend: Array.isArray(response.data.daily_trend) ? response.data.daily_trend : [],
          currency: response.currency || 'RWF'
        });
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <RetailDashboardLayout>
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="relative">
              <div className="w-20 h-20 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-10 h-10 bg-blue-600 rounded-full animate-pulse"></div>
              </div>
            </div>
            <p className="text-gray-600 font-medium">Loading your dashboard...</p>
          </div>
        </div>
      </RetailDashboardLayout>
    );
  }

  // Prepare payment data for pie chart - filter out zero values
  const paymentData = [
    { name: 'Cash', value: dashboardData.payment_methods?.cash_sales || 0, color: '#10b981' },
    { name: 'Insurance', value: dashboardData.payment_methods?.insurance_sales || 0, color: '#3b82f6' },
    { name: 'Pending', value: dashboardData.payment_methods?.pending_insurance || 0, color: '#f97316' }
  ].filter(item => item.value > 0);

  const hasData = {
    today: (dashboardData.today?.revenue || 0) > 0,
    week: (dashboardData.week?.revenue || 0) > 0,
    month: (dashboardData.month?.revenue || 0) > 0,
    stock: (dashboardData.stock?.total_medicines || 0) > 0,
    expiring: (dashboardData.expiring?.count || 0) > 0,
    topMedicines: dashboardData.top_medicines.length > 0,
    paymentMethods: paymentData.length > 0,
    dailyTrend: dashboardData.daily_trend.length > 0
  };

  return (
    <RetailDashboardLayout>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
        {/* Header Section */}
        <div className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
          <div className="px-8 py-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-md flex items-center justify-center shadow-sm shadow-blue-200">
                    <Store className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">Pharmacy Dashboard</h1>
                    <p className="text-sm text-gray-500">Welcome back, {user?.name}</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <button 
                  onClick={handleRefresh}
                  className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-md text-gray-600 hover:bg-gray-50 transition-colors shadow-sm"
                >
                  <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                  <span className="text-sm font-medium">Refresh</span>
                </button>
                <div className="flex items-center gap-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-2 rounded-md shadow-sm shadow-blue-200">
                  <CircleDollarSign className="h-5 w-5" />
                  <div>
                    <p className="text-xs opacity-90">Base Currency</p>
                    <p className="text-lg font-bold leading-5">{dashboardData.currency}</p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Quick Stats Row */}
            <div className="grid grid-cols-4 gap-4 mt-6">
              <div className="bg-blue-50 rounded-md p-4 border border-blue-100">
                <p className="text-xs text-blue-600 font-medium">Today's Date</p>
                <p className="text-lg font-semibold text-gray-900">{new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
              </div>
              <div className="bg-green-50 rounded-md p-4 border border-green-100">
                <p className="text-xs text-green-600 font-medium">Business Status</p>
                <p className="text-lg font-semibold text-green-600 flex items-center gap-2">
                  <span className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></span>
                  Active
                </p>
              </div>
              <div className="bg-purple-50 rounded-md p-4 border border-purple-100">
                <p className="text-xs text-purple-600 font-medium">Inventory Items</p>
                <p className="text-lg font-semibold text-gray-900">{dashboardData.stock?.total_medicines || 0}</p>
              </div>
              <div className="bg-amber-50 rounded-md p-4 border border-amber-100">
                <p className="text-xs text-amber-600 font-medium">Low Stock Alert</p>
                <p className="text-lg font-semibold text-amber-600">{dashboardData.stock?.low_stock || 0}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="px-8 py-6 space-y-8">
          {/* KPI Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Today's Revenue"
              value={formatCompactNumber(dashboardData.today?.revenue || 0)}
              icon={DollarSign}
              color="blue"
              subtitle={dashboardData.today?.sales_count > 0 ? `${dashboardData.today.sales_count} transactions` : 'No transactions today'}
            />
            <StatCard
              title="Today's Profit"
              value={formatCompactNumber(dashboardData.today?.profit || 0)}
              icon={TrendingUp}
              color="green"
              subtitle={dashboardData.today?.profit > 0 ? 'Gross profit' : 'No profit data'}
            />
            <StatCard
              title="Inventory Value"
              value={formatCompactNumber(dashboardData.stock?.total_stock_value || 0)}
              icon={Package}
              color="purple"
              subtitle={`${dashboardData.stock?.total_medicines || 0} total items`}
            />
            <StatCard
              title="Expiring Soon"
              value={dashboardData.expiring?.count || 0}
              icon={AlertTriangle}
              color="orange"
              subtitle={dashboardData.expiring?.count > 0 ? 'Batches need attention' : 'No expiring medicines'}
            />
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Sales Trend */}
            <div className="lg:col-span-2">
              <Card className="border-0 shadow-sm rounded-md overflow-hidden hover:shadow-md transition-shadow">
                <CardHeader className="bg-gradient-to-r from-gray-50 to-white border-b border-gray-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-md">
                      <BarChart3 className="h-5 w-5 text-blue-600" />
                    </div>
                    <CardTitle className="text-lg font-semibold text-gray-900">7-Day Sales Trend</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pt-6 pb-4">
                  {hasData.dailyTrend ? (
                    <ResponsiveContainer width="100%" height={350}>
                      <ComposedChart data={dashboardData.daily_trend}>
                        <defs>
                          <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                        <XAxis 
                          dataKey="date" 
                          tickFormatter={(date) => {
                            try {
                              return new Date(date).toLocaleDateString('en-US', { weekday: 'short' });
                            } catch {
                              return date;
                            }
                          }}
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#6b7280', fontSize: 12 }}
                        />
                        <YAxis 
                          yAxisId="left"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#6b7280', fontSize: 12 }}
                          tickFormatter={(value) => formatCompactNumber(value)}
                        />
                        <YAxis 
                          yAxisId="right"
                          orientation="right"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: '#6b7280', fontSize: 12 }}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend 
                          verticalAlign="top" 
                          height={36}
                          iconType="circle"
                          iconSize={8}
                        />
                        <Area
                          yAxisId="left"
                          type="monotone"
                          dataKey="revenue"
                          stroke="#3b82f6"
                          strokeWidth={3}
                          fill="url(#revenueGradient)"
                          name="Revenue"
                          dot={false}
                          activeDot={{ r: 6, fill: '#3b82f6' }}
                        />
                        <Bar
                          yAxisId="right"
                          dataKey="sales_count"
                          fill="#10b981"
                          radius={[4, 4, 0, 0]}
                          name="Transactions"
                          barSize={20}
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-[350px] flex items-center justify-center text-gray-400">
                      <div className="text-center">
                        <BarChart3 className="h-12 w-12 mx-auto mb-3 opacity-30" />
                        <p className="text-sm">No sales trend data available</p>
                        <p className="text-xs text-gray-300 mt-1">Start making sales to see trends</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Payment Distribution */}
            <Card className="border-0 shadow-sm rounded-md overflow-hidden hover:shadow-md transition-shadow">
              <CardHeader className="bg-gradient-to-r from-gray-50 to-white border-b border-gray-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 rounded-md">
                    <PieChartIcon className="h-5 w-5 text-purple-600" />
                  </div>
                  <CardTitle className="text-lg font-semibold text-gray-900">Payment Methods</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                {hasData.paymentMethods ? (
                  <div className="space-y-6">
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie
                          data={paymentData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {paymentData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                    
                    <div className="space-y-3">
                      {paymentData.map((item, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                          <div className="flex items-center gap-3">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                            <span className="text-sm font-medium text-gray-700">{item.name}</span>
                          </div>
                          <span className="text-sm font-semibold text-gray-900">
                            {formatCompactNumber(item.value)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-gray-400">
                    <div className="text-center">
                      <CreditCard className="h-12 w-12 mx-auto mb-3 opacity-30" />
                      <p className="text-sm">No payment data available</p>
                      <p className="text-xs text-gray-300 mt-1">Sales will appear here</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Bottom Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Top Medicines */}
            <Card className="border-0 shadow-sm rounded-md overflow-hidden hover:shadow-md transition-shadow lg:col-span-1">
              <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-100 pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-amber-200 rounded-md">
                      <Award className="h-5 w-5 text-amber-700" />
                    </div>
                    <CardTitle className="text-lg font-semibold text-gray-900">Top Medicines</CardTitle>
                  </div>
                  {hasData.topMedicines && (
                    <button className="text-amber-600 hover:text-amber-700">
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                {hasData.topMedicines ? (
                  <div className="space-y-4">
                    {dashboardData.top_medicines.slice(0, 5).map((medicine, index) => (
                      <div key={index} className="group relative">
                        <div className="absolute -inset-1 bg-gradient-to-r from-amber-100 to-transparent rounded-md blur opacity-0 group-hover:opacity-100 transition duration-300"></div>
                        <div className="relative flex items-center justify-between p-3 bg-white border border-gray-100 rounded-md hover:border-amber-200 transition-all">
                          <div className="flex items-center gap-3">
                            <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold ${
                              index === 0 ? 'bg-amber-100 text-amber-700' :
                              index === 1 ? 'bg-gray-100 text-gray-700' :
                              index === 2 ? 'bg-orange-100 text-orange-700' :
                              'bg-blue-50 text-blue-600'
                            }`}>
                              {index + 1}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900 text-sm">{medicine.name}</p>
                              <p className="text-xs text-gray-500">{medicine.total_sold || 0} units sold</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-blue-600 text-sm">
                              {formatCompactNumber(medicine.total_revenue || 0)}
                            </p>
                            <p className="text-xs text-gray-400">revenue</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center text-gray-400">
                    <ShoppingCart className="h-10 w-10 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">No sales data yet</p>
                    <p className="text-xs text-gray-300 mt-1">Top medicines will appear here</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Expiring Medicines Alert */}
            <Card className="border-0 shadow-sm rounded-md overflow-hidden hover:shadow-md transition-shadow lg:col-span-2">
              <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50 border-b border-red-100 pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-red-200 rounded-md">
                      <AlertCircle className="h-5 w-5 text-red-700" />
                    </div>
                    <CardTitle className="text-lg font-semibold text-gray-900">Expiring Medicines Alert</CardTitle>
                  </div>
                  {hasData.expiring && (
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-semibold">
                        {dashboardData.expiring?.count || 0} Batches
                      </span>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                {hasData.expiring && dashboardData.expiring?.batches?.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {dashboardData.expiring.batches.map((batch, index) => {
                      const expiryDate = new Date(batch.expiry_date);
                      const today = new Date();
                      const daysLeft = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
                      
                      const urgencyLevel = daysLeft <= 7 ? 'critical' : daysLeft <= 30 ? 'warning' : 'notice';
                      
                      return (
                        <div key={index} className="relative overflow-hidden group">
                          <div className={`absolute inset-0 bg-gradient-to-r opacity-10 ${
                            urgencyLevel === 'critical' ? 'from-red-500 to-red-600' :
                            urgencyLevel === 'warning' ? 'from-orange-500 to-orange-600' :
                            'from-yellow-500 to-yellow-600'
                          }`}></div>
                          <div className={`relative p-4 rounded-md border-2 ${
                            urgencyLevel === 'critical' ? 'border-red-200 bg-red-50/30' :
                            urgencyLevel === 'warning' ? 'border-orange-200 bg-orange-50/30' :
                            'border-yellow-200 bg-yellow-50/30'
                          }`}>
                            <div className="flex items-start justify-between mb-3">
                              <div>
                                <p className="font-bold text-gray-900">{batch.medicine_name}</p>
                                <p className="text-xs text-gray-500 font-mono mt-1">Batch: {batch.batch_number}</p>
                              </div>
                              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                urgencyLevel === 'critical' ? 'bg-red-200 text-red-800' :
                                urgencyLevel === 'warning' ? 'bg-orange-200 text-orange-800' :
                                'bg-yellow-200 text-yellow-800'
                              }`}>
                                {daysLeft} days left
                              </span>
                            </div>
                            
                            <div className="flex items-center justify-between text-sm mb-2">
                              <span className="text-gray-600 flex items-center gap-1">
                                <Package className="h-3 w-3" /> {batch.quantity} units
                              </span>
                              <span className="text-gray-600 flex items-center gap-1">
                                <Calendar className="h-3 w-3" /> 
                                {expiryDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                              </span>
                            </div>
                            
                            <ProgressBar 
                              value={30 - daysLeft} 
                              max={30} 
                              color={urgencyLevel === 'critical' ? 'red' : urgencyLevel === 'warning' ? 'orange' : 'yellow'}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-12 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                      <CheckCircle className="h-8 w-8 text-green-600" />
                    </div>
                    <p className="text-gray-600 font-medium">No expiring medicines</p>
                    <p className="text-sm text-gray-400 mt-1">All medicines are within expiry date</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Weekly vs Monthly Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-0 shadow-sm rounded-md overflow-hidden hover:shadow-md transition-shadow">
              <CardHeader className="bg-gradient-to-r from-indigo-50 to-blue-50 border-b border-indigo-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-200 rounded-md">
                    <Activity className="h-5 w-5 text-indigo-700" />
                  </div>
                  <CardTitle className="text-lg font-semibold text-gray-900">Period Comparison</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                {(hasData.week || hasData.month) ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={[
                      { period: 'This Week', revenue: dashboardData.week?.revenue || 0, profit: dashboardData.week?.profit || 0 },
                      { period: 'This Month', revenue: dashboardData.month?.revenue || 0, profit: dashboardData.month?.profit || 0 }
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                      <XAxis dataKey="period" axisLine={false} tickLine={false} />
                      <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => formatCompactNumber(value)} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend iconType="circle" iconSize={8} />
                      <Bar dataKey="revenue" fill="#3b82f6" name="Revenue" radius={[8, 8, 0, 0]} barSize={40} />
                      <Bar dataKey="profit" fill="#10b981" name="Profit" radius={[8, 8, 0, 0]} barSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[250px] flex items-center justify-center text-gray-400">
                    <div className="text-center">
                      <Activity className="h-10 w-10 mx-auto mb-2 opacity-30" />
                      <p className="text-sm">No comparison data available</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Inventory Summary */}
            <Card className="border-0 shadow-sm rounded-md overflow-hidden hover:shadow-md transition-shadow">
              <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 border-b border-purple-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-200 rounded-md">
                    <Package className="h-5 w-5 text-purple-700" />
                  </div>
                  <CardTitle className="text-lg font-semibold text-gray-900">Inventory Summary</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-purple-50 rounded-md border border-purple-100">
                    <p className="text-sm text-purple-600 font-medium">Total Items</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">{dashboardData.stock?.total_medicines || 0}</p>
                    <p className="text-xs text-gray-500 mt-2">Unique medicines</p>
                  </div>
                  <div className="p-4 bg-green-50 rounded-md border border-green-100">
                    <p className="text-sm text-green-600 font-medium">Stock Value</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">{formatCompactNumber(dashboardData.stock?.total_stock_value || 0)}</p>
                    <p className="text-xs text-gray-500 mt-2">Total investment</p>
                  </div>
                  <div className="p-4 bg-amber-50 rounded-md border border-amber-100">
                    <p className="text-sm text-amber-600 font-medium">Low Stock</p>
                    <p className="text-2xl font-bold text-amber-600 mt-1">{dashboardData.stock?.low_stock || 0}</p>
                    <p className="text-xs text-gray-500 mt-2">Items below threshold</p>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-md border border-blue-100">
                    <p className="text-sm text-blue-600 font-medium">Categories</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">-</p>
                    <p className="text-xs text-gray-500 mt-2">Medicine types</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </RetailDashboardLayout>
  );
};

export default RetailDashboard;
