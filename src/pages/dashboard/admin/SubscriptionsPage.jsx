import { useEffect, useState } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Input } from '../../../components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../../components/ui/dialog';
import superAdminService from '../../../services/superAdmin.service';
import { Calendar, CreditCard, Building2, Clock, AlertTriangle, CheckCircle, XCircle, RefreshCw, Filter } from 'lucide-react';
import { formatCurrency } from '../../../utils/currency';

export const SubscriptionsPage = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [showPlanDialog, setShowPlanDialog] = useState(false);
  const [showExtendDialog, setShowExtendDialog] = useState(false);
  const [newPlanId, setNewPlanId] = useState('');
  const [extensionDays, setExtensionDays] = useState(7);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [actionType, setActionType] = useState('');

  useEffect(() => {
    loadSubscriptions();
  }, [page, statusFilter]);

  const loadSubscriptions = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20 };
      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }
      
      const res = await superAdminService.listSubscriptions(params);
      console.log('Subscriptions API Response:', res); // Debug log
      
      const data = res?.data || res;
      const subscriptionsList = Array.isArray(data) ? data : data?.data || [];
      const pagination = data?.pagination || res?.pagination || {};
      
      setSubscriptions(subscriptionsList);
      setTotal(pagination.total || subscriptionsList.length);
      setTotalPages(pagination.pages || 1);
    } catch (err) {
      console.error('Failed to load subscriptions', err);
      alert('Failed to load subscriptions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getDaysRemaining = (endDate) => {
    if (!endDate) return null;
    const today = new Date();
    const end = new Date(endDate);
    const diffTime = end - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'TRIAL': { 
        variant: 'secondary', 
        text: 'Trial', 
        icon: <Clock className="h-3 w-3" />,
        className: 'bg-amber-100 text-amber-800 hover:bg-amber-100'
      },
      'ACTIVE': { 
        variant: 'default', 
        text: 'Active', 
        icon: <CheckCircle className="h-3 w-3" />,
        className: 'bg-green-100 text-green-800 hover:bg-green-100'
      },
      'EXPIRED': { 
        variant: 'destructive', 
        text: 'Expired', 
        icon: <XCircle className="h-3 w-3" /> 
      },
      'CANCELLED': { 
        variant: 'destructive', 
        text: 'Cancelled', 
        icon: <XCircle className="h-3 w-3" /> 
      }
    };

    const config = statusConfig[status?.toUpperCase()] || { 
      variant: 'outline', 
      text: status || 'Unknown',
      icon: <AlertTriangle className="h-3 w-3" />
    };

    return (
      <Badge variant={config.variant} className={`flex items-center gap-1 ${config.className || ''}`}>
        {config.icon}
        {config.text}
      </Badge>
    );
  };

  const getTrialBadge = (subscription) => {
    if (subscription.status === 'TRIAL' && subscription.trial_end_date) {
      const daysRemaining = getDaysRemaining(subscription.trial_end_date);
      if (daysRemaining !== null) {
        return (
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
            {daysRemaining > 0 ? `${daysRemaining} days left` : 'Trial ended'}
          </Badge>
        );
      }
    }
    return null;
  };

  const handleChangePlan = async () => {
    if (!selectedSubscription || !newPlanId) return;
    
    try {
      await superAdminService.changePlan(selectedSubscription.id, { plan_id: newPlanId });
      setShowPlanDialog(false);
      setNewPlanId('');
      await loadSubscriptions();
      alert('Plan changed successfully!');
    } catch (err) {
      console.error('Failed to change plan', err);
      alert('Failed to change plan. Please try again.');
    }
  };

  const handleExtendTrial = async () => {
    if (!selectedSubscription || !extensionDays) return;
    
    try {
      await superAdminService.extendTrial(selectedSubscription.id, { days: Number(extensionDays) });
      setShowExtendDialog(false);
      setExtensionDays(7);
      await loadSubscriptions();
      alert(`Trial extended by ${extensionDays} days successfully!`);
    } catch (err) {
      console.error('Failed to extend trial', err);
      alert('Failed to extend trial. Please try again.');
    }
  };

  const handleMarkExpired = async () => {
    if (!selectedSubscription) return;
    
    try {
      await superAdminService.markExpired(selectedSubscription.id);
      setShowConfirmDialog(false);
      await loadSubscriptions();
      alert('Subscription marked as expired!');
    } catch (err) {
      console.error('Failed to mark expired', err);
      alert('Failed to mark subscription as expired. Please try again.');
    }
  };

  const handleCancelSubscription = async () => {
    if (!selectedSubscription) return;
    
    try {
      await superAdminService.cancelSubscription(selectedSubscription.id);
      setShowConfirmDialog(false);
      await loadSubscriptions();
      alert('Subscription cancelled successfully!');
    } catch (err) {
      console.error('Failed to cancel subscription', err);
      alert('Failed to cancel subscription. Please try again.');
    }
  };

  const openPlanDialog = (subscription) => {
    setSelectedSubscription(subscription);
    setShowPlanDialog(true);
  };

  const openExtendDialog = (subscription) => {
    setSelectedSubscription(subscription);
    setShowExtendDialog(true);
  };

  const openConfirmDialog = (subscription, type) => {
    setSelectedSubscription(subscription);
    setActionType(type);
    setShowConfirmDialog(true);
  };

  const getConfirmMessage = () => {
    if (!selectedSubscription) return '';
    
    switch (actionType) {
      case 'expire':
        return `Are you sure you want to mark ${selectedSubscription.Tenant?.name}'s subscription as expired?`;
      case 'cancel':
        return `Are you sure you want to cancel ${selectedSubscription.Tenant?.name}'s subscription?`;
      default:
        return 'Are you sure?';
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">Subscription Management</h1>
            <p className="text-muted-foreground mt-1">
              Manage all subscription plans and trial periods
            </p>
          </div>
          <Button onClick={loadSubscriptions} variant="outline" className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filter Subscriptions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <label className="text-sm font-medium mb-2 block">Status</label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="TRIAL">Trial</SelectItem>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="EXPIRED">Expired</SelectItem>
                    <SelectItem value="CANCELLED">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button onClick={() => setStatusFilter('all')} variant="secondary">
                  Clear Filters
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Subscriptions List */}
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <CardTitle>
                Subscriptions ({total} total)
                {statusFilter !== 'all' && (
                  <span className="text-muted-foreground text-sm font-normal ml-2">
                    (Filtered by: {statusFilter.toLowerCase()})
                  </span>
                )}
              </CardTitle>
              <div className="text-sm text-muted-foreground">
                Page {page} of {totalPages}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-4"></div>
                <div className="text-muted-foreground">Loading subscriptions...</div>
              </div>
            ) : subscriptions.length === 0 ? (
              <div className="text-center py-12">
                <CreditCard className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No subscriptions found</h3>
                <p className="text-muted-foreground">
                  {statusFilter !== 'all' 
                    ? 'No subscriptions match the selected filter' 
                    : 'No subscriptions have been created yet'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Desktop Table View */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-medium">Subscription ID</th>
                        <th className="text-left py-3 px-4 font-medium">Tenant</th>
                        <th className="text-left py-3 px-4 font-medium">Plan</th>
                        <th className="text-left py-3 px-4 font-medium">Status</th>
                        <th className="text-left py-3 px-4 font-medium">Trial Period</th>
                        <th className="text-left py-3 px-4 font-medium">Amount Paid</th>
                        <th className="text-left py-3 px-4 font-medium">Created</th>
                        <th className="text-left py-3 px-4 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {subscriptions.map(sub => (
                        <tr key={sub.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div className="font-mono text-sm">{sub.subscription_number}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-medium">{sub.Tenant?.name || 'Unknown Tenant'}</div>
                            <div className="text-sm text-muted-foreground flex items-center gap-1">
                              <Building2 className="h-3 w-3" />
                              {sub.Tenant?.business_type || 'N/A'}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-medium">{sub.Plan?.name || 'No Plan'}</div>
                            <div className="text-sm text-muted-foreground">
                              {sub.Plan?.price ? formatCurrency(sub.Plan.price, 'RWF') : 'Free'}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex flex-col gap-1">
                              {getStatusBadge(sub.status)}
                              {getTrialBadge(sub)}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-sm">
                              {sub.trial_start_date ? (
                                <div>
                                  <div className="flex items-center gap-1">
                                    <Calendar className="h-3 w-3" />
                                    {formatDate(sub.trial_start_date)}
                                  </div>
                                  <div className="text-muted-foreground mt-1">
                                    → {formatDate(sub.trial_end_date)}
                                  </div>
                                </div>
                              ) : (
                                'No trial'
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-medium">
                              {sub.amount_paid ? formatCurrency(sub.amount_paid, 'RWF') : formatCurrency(0, 'RWF')}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-sm text-muted-foreground">
                            {formatDate(sub.createdAt)}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex flex-col gap-2">
                              {sub.status === 'TRIAL' && (
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => openExtendDialog(sub)}
                                >
                                  Extend Trial
                                </Button>
                              )}
                              <Button 
                                size="sm" 
                                variant="secondary"
                                onClick={() => openPlanDialog(sub)}
                              >
                                Change Plan
                              </Button>
                              {sub.status !== 'EXPIRED' && sub.status !== 'CANCELLED' && (
                                <Button 
                                  size="sm" 
                                  variant="destructive"
                                  onClick={() => openConfirmDialog(sub, 'expire')}
                                >
                                  Mark Expired
                                </Button>
                              )}
                              {sub.status === 'ACTIVE' && (
                                <Button 
                                  size="sm" 
                                  variant="destructive"
                                  onClick={() => openConfirmDialog(sub, 'cancel')}
                                >
                                  Cancel
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Card View */}
                <div className="md:hidden space-y-4">
                  {subscriptions.map(sub => (
                    <Card key={sub.id}>
                      <CardContent className="pt-6">
                        <div className="space-y-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="font-semibold text-lg">{sub.Tenant?.name || 'Unknown Tenant'}</h3>
                              <div className="flex items-center gap-2 mt-1">
                                {getStatusBadge(sub.status)}
                                {getTrialBadge(sub)}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-mono text-sm">{sub.subscription_number}</div>
                              <div className="text-xs text-muted-foreground">
                                {formatDate(sub.createdAt)}
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Plan:</span>
                              <span className="font-medium">{sub.Plan?.name || 'No Plan'}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Price:</span>
                              <span className="font-medium">
                                {sub.Plan?.price ? formatCurrency(sub.Plan.price, 'RWF') : 'Free'}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Amount Paid:</span>
                              <span className="font-medium">
                                {sub.amount_paid ? formatCurrency(sub.amount_paid, 'RWF') : formatCurrency(0, 'RWF')}
                              </span>
                            </div>
                            {sub.trial_start_date && (
                              <>
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">Trial Start:</span>
                                  <span>{formatDate(sub.trial_start_date)}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">Trial End:</span>
                                  <span>{formatDate(sub.trial_end_date)}</span>
                                </div>
                              </>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-2 pt-2">
                            {sub.status === 'TRIAL' && (
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => openExtendDialog(sub)}
                              >
                                Extend Trial
                              </Button>
                            )}
                            <Button 
                              size="sm" 
                              variant="secondary"
                              onClick={() => openPlanDialog(sub)}
                            >
                              Change Plan
                            </Button>
                            {sub.status !== 'EXPIRED' && sub.status !== 'CANCELLED' && (
                              <Button 
                                size="sm" 
                                variant="destructive"
                                onClick={() => openConfirmDialog(sub, 'expire')}
                              >
                                Mark Expired
                              </Button>
                            )}
                            {sub.status === 'ACTIVE' && (
                              <Button 
                                size="sm" 
                                variant="destructive"
                                onClick={() => openConfirmDialog(sub, 'cancel')}
                              >
                                Cancel
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Pagination */}
                {total > 0 && (
                  <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-6 border-t">
                    <div className="text-sm text-muted-foreground">
                      Showing {subscriptions.length} of {total} subscriptions
                    </div>
                    <div className="flex items-center gap-2">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        disabled={page <= 1}
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                      >
                        Previous
                      </Button>
                      <div className="px-3 py-1 text-sm">
                        Page {page} of {totalPages}
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline"
                        disabled={page >= totalPages}
                        onClick={() => setPage(p => p + 1)}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Change Plan Dialog */}
        <Dialog open={showPlanDialog} onOpenChange={setShowPlanDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Change Subscription Plan</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Tenant: {selectedSubscription?.Tenant?.name}
                </label>
                <label className="text-sm font-medium mb-2 block">
                  Current Plan: {selectedSubscription?.Plan?.name}
                </label>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">New Plan ID</label>
                <Input 
                  placeholder="Enter new plan ID"
                  value={newPlanId}
                  onChange={(e) => setNewPlanId(e.target.value)}
                />
                <p className="text-xs text-muted-foreground mt-2">
                  Note: Changing plans will affect the tenant's features and pricing
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowPlanDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleChangePlan} disabled={!newPlanId}>
                Change Plan
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Extend Trial Dialog */}
        <Dialog open={showExtendDialog} onOpenChange={setShowExtendDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Extend Trial Period</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Tenant: {selectedSubscription?.Tenant?.name}
                </label>
                <label className="text-sm font-medium mb-2 block">
                  Current Trial End: {formatDate(selectedSubscription?.trial_end_date)}
                </label>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Extension Days</label>
                <Input 
                  type="number"
                  min="1"
                  max="90"
                  placeholder="Enter number of days"
                  value={extensionDays}
                  onChange={(e) => setExtensionDays(parseInt(e.target.value) || 7)}
                />
                <p className="text-xs text-muted-foreground mt-2">
                  Extend trial period by additional days (max 90 days)
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowExtendDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleExtendTrial} disabled={!extensionDays || extensionDays > 90}>
                Extend Trial
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Confirmation Dialog */}
        <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirm Action</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-6 w-6 text-red-500" />
                <div>
                  <p className="font-medium">{getConfirmMessage()}</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    This action cannot be undone. The tenant will lose access to paid features.
                  </p>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowConfirmDialog(false)}>
                Cancel
              </Button>
              <Button 
                variant="destructive" 
                onClick={() => {
                  if (actionType === 'expire') {
                    handleMarkExpired();
                  } else if (actionType === 'cancel') {
                    handleCancelSubscription();
                  }
                }}
              >
                Confirm
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default SubscriptionsPage;
