import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import superAdminService from '../../../services/superAdmin.service';
import { Building2, Users, Activity, CreditCard, UserPlus, AlertTriangle, CheckCircle, Clock, Settings, RefreshCw } from 'lucide-react';

export const AdminDashboard = () => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadMetrics();
  }, []);

  const loadMetrics = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await superAdminService.getMetrics();
      // Transform API response to match component expectations
      const transformedMetrics = {
        total_tenants: res?.data.data?.summary?.totalTenants || 0,
        active_tenants: res?.data.data?.summary?.activeTenants || 0,
        inactive_tenants: res?.data.data?.summary?.inactiveTenants || 0,
        trial_tenants: res?.data.data?.summary?.trialsCount || 0,
        active_subscriptions: res?.data.data?.summary?.activeSubscriptions || 0,
        expired_subscriptions: res?.data.data?.summary?.expiredSubscriptions || 0,
        total_users: res?.data.data?.summary?.totalUsers || 0,
        recent_activity: res?.data.data?.summary?.recentActivity24h || 0,
        subscription_breakdown: res?.data.data?.subscriptionBreakdown || [],
        business_types: res?.data.data?.businessTypeDistribution || [],
        trial_metrics: res?.data.data?.trialMetrics || [],
        timestamp: res?.data.data?.timestamp || new Date().toISOString()
      };
      
      setMetrics(transformedMetrics);
    } catch (error) {
      console.error('Failed to load metrics:', error);
      setError('Failed to load dashboard metrics. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Calculate total subscriptions (trials + active + expired)
  const getTotalSubscriptions = () => {
    if (!metrics?.subscription_breakdown?.length) return 0;
    return metrics.subscription_breakdown.reduce((sum, item) => {
      return sum + parseInt(item.count || 0);
    }, 0);
  };

  // Get subscription count by status
  const getSubscriptionCount = (status) => {
    if (!metrics?.subscription_breakdown?.length) return 0;
    const item = metrics.subscription_breakdown.find(item => item.status === status);
    return item ? parseInt(item.count || 0) : 0;
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <div className="text-lg text-muted-foreground">Loading dashboard metrics...</div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
          <AlertTriangle className="h-12 w-12 text-red-500" />
          <div className="text-lg text-red-600">{error}</div>
          <Button 
            onClick={loadMetrics}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
          >
            Retry
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">System Administration</h1>
            <p className="text-muted-foreground mt-1">
              Last updated: {formatDate(metrics?.timestamp)}
            </p>
          </div>
          <Button 
            onClick={loadMetrics}
            variant="outline"
            className="flex items-center gap-2"
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Refreshing...' : 'Refresh Data'}
          </Button>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Tenants Card */}
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Tenants</CardTitle>
              <Building2 className="h-5 w-5 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics?.total_tenants ?? 0}</div>
              <div className="flex items-center gap-2 mt-1">
                <span className={`text-xs px-2 py-1 rounded-full ${metrics?.active_tenants > 0 ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                  {metrics?.active_tenants ?? 0} active
                </span>
                <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-800">
                  {metrics?.inactive_tenants ?? 0} inactive
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Active Tenants Card */}
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Active Tenants</CardTitle>
              <CheckCircle className="h-5 w-5 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{metrics?.active_tenants ?? 0}</div>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-800">
                  {getSubscriptionCount('ACTIVE')} paid
                </span>
                <span className="text-xs px-2 py-1 rounded-full bg-amber-100 text-amber-800">
                  {metrics?.trial_tenants ?? 0} on trial
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Subscription Status Card - FIXED */}
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">All Subscriptions</CardTitle>
              <CreditCard className="h-5 w-5 text-purple-500" />
            </CardHeader>
            <CardContent>
              {/* Show total subscriptions including trials */}
              <div className="text-2xl font-bold">{getTotalSubscriptions()}</div>
              <div className="flex flex-wrap items-center gap-1 mt-1">
                <span className="text-xs px-2 py-1 rounded-full bg-amber-100 text-amber-800">
                  {getSubscriptionCount('TRIAL')} trial
                </span>
                <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-800">
                  {getSubscriptionCount('ACTIVE')} paid
                </span>
                <span className="text-xs px-2 py-1 rounded-full bg-red-100 text-red-800">
                  {getSubscriptionCount('EXPIRED')} expired
                </span>
              </div>
            </CardContent>
          </Card>

          {/* System Users Card */}
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">System Users</CardTitle>
              <UserPlus className="h-5 w-5 text-indigo-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics?.total_users ?? 0}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Recent activity: {metrics?.recent_activity ?? 0} in last 24h
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Insights Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Subscription Breakdown */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Subscription Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent>
              {metrics?.subscription_breakdown?.length > 0 ? (
                <div className="space-y-4">
                  {metrics.subscription_breakdown.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`h-3 w-3 rounded-full ${
                          item.status === 'ACTIVE' ? 'bg-green-500' :
                          item.status === 'TRIAL' ? 'bg-amber-500' :
                          item.status === 'EXPIRED' ? 'bg-red-500' : 'bg-gray-500'
                        }`}></div>
                        <span className="font-medium capitalize">{item.status.toLowerCase()}</span>
                        {item.status === 'TRIAL' && (
                          <span className="text-xs px-2 py-1 rounded-full bg-amber-100 text-amber-800">
                            Free Trial
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-lg font-bold">{item.count}</div>
                        {item.status === 'TRIAL' && (
                          <span className="text-xs text-muted-foreground">
                            {Math.round((parseInt(item.count) / getTotalSubscriptions()) * 100)}% of total
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                  <div className="pt-4 border-t">
                    <div className="flex items-center justify-between font-medium">
                      <span>Total Subscriptions</span>
                      <span className="text-lg">{getTotalSubscriptions()}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No subscription data available
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Link 
                  to="/dashboard/admin/tenants" 
                  className="flex items-center justify-between p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <Building2 className="h-5 w-5 text-blue-600" />
                    <span className="font-medium text-blue-700">Manage Tenants</span>
                  </div>
                  <div className="text-blue-600 group-hover:translate-x-1 transition-transform">→</div>
                </Link>

                <Link 
                  to="/dashboard/admin/subscriptions" 
                  className="flex items-center justify-between p-3 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-5 w-5 text-purple-600" />
                    <span className="font-medium text-purple-700">Manage Subscriptions</span>
                  </div>
                  <div className="text-purple-600 group-hover:translate-x-1 transition-transform">→</div>
                </Link>

                <Link 
                  to="/dashboard/admin/plans" 
                  className="flex items-center justify-between p-3 bg-green-50 hover:bg-green-100 rounded-lg transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <Settings className="h-5 w-5 text-green-600" />
                    <span className="font-medium text-green-700">Manage Plans</span>
                  </div>
                  <div className="text-green-600 group-hover:translate-x-1 transition-transform">→</div>
                </Link>

                <Link 
                  to="/dashboard/admin/audit-logs" 
                  className="flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-gray-600" />
                    <span className="font-medium text-gray-700">View Audit Logs</span>
                  </div>
                  <div className="text-gray-600 group-hover:translate-x-1 transition-transform">→</div>
                </Link>

                <Link 
                  to="/dashboard/admin/users" 
                  className="flex items-center justify-between p-3 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <UserPlus className="h-5 w-5 text-indigo-600" />
                    <span className="font-medium text-indigo-700">Manage Users</span>
                  </div>
                  <div className="text-indigo-600 group-hover:translate-x-1 transition-transform">→</div>
                </Link>

                <Link 
                  to="/dashboard/admin/settings" 
                  className="flex items-center justify-between p-3 bg-yellow-50 hover:bg-yellow-100 rounded-lg transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <Activity className="h-5 w-5 text-yellow-600" />
                    <span className="font-medium text-yellow-700">System Settings</span>
                  </div>
                  <div className="text-yellow-600 group-hover:translate-x-1 transition-transform">→</div>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Additional Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Business Types */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Business Types Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              {metrics?.business_types?.length > 0 ? (
                <div className="space-y-4">
                  {metrics.business_types.map((item, index) => {
                    const totalBusinesses = metrics.business_types.reduce((sum, bt) => sum + parseInt(bt.count || 0), 0);
                    const percentage = totalBusinesses > 0 
                      ? Math.round((parseInt(item.count || 0) / totalBusinesses) * 100) 
                      : 0;
                    
                    return (
                      <div key={index} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className={`h-3 w-3 rounded-full ${
                              item.business_type === 'RETAIL' ? 'bg-blue-500' :
                              item.business_type === 'WHOLESALE' ? 'bg-green-500' :
                              item.business_type === 'BOTH' ? 'bg-purple-500' : 'bg-gray-500'
                            }`}></div>
                            <span className="font-medium capitalize">{item.business_type.toLowerCase().replace('_', ' ')}</span>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="font-bold">{item.count}</span>
                            <span className="text-sm text-muted-foreground">{percentage}%</span>
                          </div>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${
                              item.business_type === 'RETAIL' ? 'bg-blue-500' :
                              item.business_type === 'WHOLESALE' ? 'bg-green-500' :
                              item.business_type === 'BOTH' ? 'bg-purple-500' : 'bg-gray-500'
                            }`}
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                  <div className="pt-4 border-t">
                    <div className="flex items-center justify-between font-medium">
                      <span>Total Businesses</span>
                      <span className="text-lg">
                        {metrics.business_types.reduce((sum, bt) => sum + parseInt(bt.count || 0), 0)}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No business type data available
                </div>
              )}
            </CardContent>
          </Card>

          {/* Trial Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Trial Status Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              {metrics?.trial_metrics?.length > 0 ? (
                <div className="space-y-4">
                  {metrics.trial_metrics.map((item, index) => {
                    const totalTrials = metrics.trial_metrics.reduce((sum, tm) => sum + parseInt(tm.count || 0), 0);
                    const percentage = totalTrials > 0 
                      ? Math.round((parseInt(item.count || 0) / totalTrials) * 100) 
                      : 0;
                    
                    return (
                      <div key={index} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className={`h-3 w-3 rounded-full ${
                              item.trial_status === 'active' ? 'bg-green-500' :
                              item.trial_status === 'expired' ? 'bg-red-500' :
                              item.trial_status === 'converted' ? 'bg-blue-500' : 'bg-gray-500'
                            }`}></div>
                            <span className="font-medium capitalize">{item.trial_status}</span>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="font-bold">{item.count}</span>
                            <span className="text-sm text-muted-foreground">{percentage}%</span>
                          </div>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${
                              item.trial_status === 'active' ? 'bg-green-500' :
                              item.trial_status === 'expired' ? 'bg-red-500' :
                              item.trial_status === 'converted' ? 'bg-blue-500' : 'bg-gray-500'
                            }`}
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                  <div className="pt-4 border-t">
                    <div className="flex items-center justify-between font-medium">
                      <span>Total Trials</span>
                      <span className="text-lg">
                        {metrics.trial_metrics.reduce((sum, tm) => sum + parseInt(tm.count || 0), 0)}
                      </span>
                    </div>
                    <div className="mt-2 text-sm text-muted-foreground">
                      {getSubscriptionCount('TRIAL')} currently on trial
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No trial data available
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Summary Stats */}
        <Card>
          <CardHeader>
            <CardTitle>System Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <h3 className="font-medium text-sm text-muted-foreground">Tenant Statistics</h3>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span>Total Tenants:</span>
                    <span className="font-medium">{metrics?.total_tenants ?? 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Active Rate:</span>
                    <span className="font-medium text-green-600">
                      {metrics?.total_tenants > 0 
                        ? `${Math.round((metrics.active_tenants / metrics.total_tenants) * 100)}%` 
                        : '0%'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Trial Conversion:</span>
                    <span className="font-medium">
                      {metrics?.trial_tenants > 0 
                        ? `${Math.round((getSubscriptionCount('ACTIVE') / metrics.trial_tenants) * 100)}%` 
                        : '0%'}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                <h3 className="font-medium text-sm text-muted-foreground">Subscription Overview</h3>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span>Total Subscriptions:</span>
                    <span className="font-medium">{getTotalSubscriptions()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Paid Rate:</span>
                    <span className="font-medium text-green-600">
                      {getTotalSubscriptions() > 0 
                        ? `${Math.round((getSubscriptionCount('ACTIVE') / getTotalSubscriptions()) * 100)}%` 
                        : '0%'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Trial Rate:</span>
                    <span className="font-medium text-amber-600">
                      {getTotalSubscriptions() > 0 
                        ? `${Math.round((getSubscriptionCount('TRIAL') / getTotalSubscriptions()) * 100)}%` 
                        : '0%'}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                <h3 className="font-medium text-sm text-muted-foreground">User Activity</h3>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span>Total Users:</span>
                    <span className="font-medium">{metrics?.total_users ?? 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Activity (24h):</span>
                    <span className="font-medium">{metrics?.recent_activity ?? 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Users per Tenant:</span>
                    <span className="font-medium">
                      {metrics?.total_tenants > 0 
                        ? (metrics.total_users / metrics.total_tenants).toFixed(1) 
                        : '0.0'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};