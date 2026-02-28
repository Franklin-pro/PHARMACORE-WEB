import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { subscriptionService } from '../../../services/plan.service';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { CreditCard, Download, Calendar, TrendingUp, AlertCircle, CheckCircle2, Clock, Gift, Package } from 'lucide-react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';

export const OwnerSubscriptionPage = () => {
  const navigate = useNavigate();
  const [subscription, setSubscription] = useState(null);
  const [trialStatus, setTrialStatus] = useState(null);
  const [usage, setUsage] = useState(null);
  const [limits, setLimits] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSubscriptionData();
  }, []);

  const loadSubscriptionData = async () => {
    try {
      setLoading(true);
      const [subData, trialData, usageData, limitsData, invoiceData, historyData] = await Promise.all([
        subscriptionService.getSubscription(),
        subscriptionService.getTrialStatus(),
        subscriptionService.getUsageStats(),
        subscriptionService.getFeatureLimits(),
        subscriptionService.getInvoices(),
        subscriptionService.getSubscriptionHistory()
      ]);

      setSubscription(subData.data);
      console.log('subData:', subData.data);
      setTrialStatus(trialData.data);
      console.log("trial data", trialData.data);
      setUsage(usageData.data);
      console.log("usage data", usageData.data);
      setLimits(limitsData.data);
      console.log("limitsData data", limitsData.data);
      setInvoices(invoiceData.data || []);
      console.log("invoice data", invoiceData.data);
      setHistory(historyData.data || []);
      console.log("history data", historyData.data);
    } catch (error) {
      console.error('Failed to load subscription data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadInvoice = async (invoiceId) => {
    try {
      const blob = await subscriptionService.downloadInvoice(invoiceId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${invoiceId}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to download invoice:', error);
    }
  };

  const handleRenewTrial = async () => {
    try {
      await subscriptionService.renewTrial();
      loadSubscriptionData();
    } catch (error) {
      console.error('Failed to renew trial:', error);
    }
  };

  const handleUpgrade = () => {
    navigate('/pricing');
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return 'Invalid date';
    }
  };

  const formatCurrency = (amount, currency = 'RWF') => {
    if (!amount && amount !== 0) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const isOnTrial = trialStatus?.is_trial === true;
  const hasPaidSubscription = subscription && subscription.status === 'active';
  const currentPlan = subscription?.plan || subscription;
  const planDetails = currentPlan || subscription?.plans?.find(p => p.id === subscription?.plan_id);

  return (
    <DashboardLayout>
      <div className="space-y-6 p-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Subscription Management</h1>
          {!hasPaidSubscription && !isOnTrial && (
            <Button onClick={handleUpgrade}>Choose a Plan</Button>
          )}
          {hasPaidSubscription && (
            <Button onClick={handleUpgrade} variant="outline">Change Plan</Button>
          )}
        </div>

        {/* Current Plan - Enhanced Display */}
        <Card className={isOnTrial ? 'border-blue-200' : ''}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {isOnTrial ? (
                <Gift className="w-5 h-5 text-blue-600" />
              ) : (
                <Package className="w-5 h-5" />
              )}
              {isOnTrial ? 'Trial Plan' : 'Current Plan'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {planDetails && (
              <div className="space-y-6">
                {/* Plan Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h3 className="text-2xl font-bold">{planDetails.name || 'Current Plan'}</h3>
                    <p className="text-gray-600">{planDetails.description}</p>
                  </div>
                  <div className="text-right">
                    {!isOnTrial && planDetails.pricing && (
                      <>
                        <p className="text-3xl font-bold">
                          {formatCurrency(planDetails.pricing?.monthly?.amount, planDetails.pricing?.monthly?.currency)}
                          <span className="text-sm font-normal text-gray-600">/month</span>
                        </p>
                        {planDetails.pricing?.annual && (
                          <p className="text-sm text-gray-600">
                            or {formatCurrency(planDetails.pricing.annual.amount, planDetails.pricing.annual.currency)}/year
                            {planDetails.pricing.annual.savings && (
                              <span className="text-green-600 ml-2">
                                (Save {formatCurrency(planDetails.pricing.annual.savings, planDetails.pricing.annual.currency)})
                              </span>
                            )}
                          </p>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* Status and Dates */}
                <div className="flex flex-wrap gap-4 items-center">
                  {/* Status Badge */}
                  {isOnTrial ? (
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                        Trial Period
                      </span>
                      {trialStatus && (
                        <span className="text-sm text-gray-600">
                          {trialStatus.days_remaining} days remaining
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      subscription?.status === 'active' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {subscription?.status === 'active' ? 'Active Subscription' : subscription?.status || 'Unknown'}
                    </span>
                  )}

                  {/* Dates */}
                  {isOnTrial && trialStatus?.trial_end_date && (
                    <span className="text-sm text-gray-600">
                      Trial ends: {formatDate(trialStatus.trial_end_date)}
                    </span>
                  )}
                  
                  {hasPaidSubscription && subscription?.start_date && (
                    <>
                      <span className="text-sm text-gray-600">
                        Started: {formatDate(subscription.start_date)}
                      </span>
                      {subscription.next_billing_date && (
                        <span className="text-sm text-gray-600">
                          Next billing: {formatDate(subscription.next_billing_date)}
                        </span>
                      )}
                    </>
                  )}
                </div>

                {/* Plan Features */}
                {planDetails.features && (
                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-3">Plan Features</h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {Object.entries(planDetails.features).map(([key, value]) => (
                        <div key={key} className="flex items-center gap-2">
                          {value ? (
                            <CheckCircle2 className="w-4 h-4 text-green-500" />
                          ) : (
                            <div className="w-4 h-4 rounded-full border border-gray-300" />
                          )}
                          <span className="text-sm capitalize">
                            {key.replace(/_/g, ' ')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Trial Action */}
                {isOnTrial && trialStatus?.can_renew && (
                  <div className="border-t pt-4">
                    <Button onClick={handleRenewTrial} variant="outline" className="mr-2">
                      Extend Trial
                    </Button>
                    <Button onClick={handleUpgrade}>
                      Upgrade Now
                    </Button>
                  </div>
                )}
              </div>
            )}
            
            {!planDetails && !isOnTrial && (
              <div className="text-center py-8">
                <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">No active subscription or trial</p>
                <Button onClick={handleUpgrade}>Get Started with a Plan</Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Trial Status Card - Only show if on trial and we want additional info */}
        {isOnTrial && trialStatus && (
          <Card className="border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-900">
                <Clock className="w-5 h-5" />
                Trial Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-blue-700">Days Remaining</p>
                  <p className="text-2xl font-bold text-blue-900">
                    {trialStatus.days_remaining || 0} days
                  </p>
                </div>
                <div>
                  <p className="text-sm text-blue-700">Trial End Date</p>
                  <p className="text-lg font-semibold text-blue-900">
                    {formatDate(trialStatus.trial_end_date)}
                  </p>
                </div>
                <div className="md:col-span-2">
                  <div className="w-full bg-blue-200 rounded-full h-2.5">
                    <div 
                      className="bg-blue-600 h-2.5 rounded-full" 
                      style={{ 
                        width: `${trialStatus.days_remaining && trialStatus.total_trial_days 
                          ? (trialStatus.days_remaining / trialStatus.total_trial_days) * 100 
                          : 100}%` 
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Usage & Limits */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Usage Statistics
              </CardTitle>
            </CardHeader>
            <CardContent>
              {usage && Object.keys(usage).length > 0 ? (
                <div className="space-y-4">
                  {Object.entries(usage).map(([key, value]) => {
                    const limit = limits?.[key];
                    const percentage = limit && limit > 0 ? Math.round((value / limit) * 100) : null;
                    
                    return (
                      <div key={key} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600 capitalize">{key.replace(/_/g, ' ')}</span>
                          <span className="font-semibold">
                            {value !== null && value !== undefined ? value : 0}
                            {limit && limit > 0 && ` / ${limit === -1 ? 'Unlimited' : limit}`}
                          </span>
                        </div>
                        {limit && limit > 0 && percentage !== null && (
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${
                                percentage > 90 ? 'bg-red-500' : 
                                percentage > 70 ? 'bg-yellow-500' : 
                                'bg-green-500'
                              }`}
                              style={{ width: `${Math.min(percentage, 100)}%` }}
                            ></div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">No usage data available</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                Plan Limits
              </CardTitle>
            </CardHeader>
            <CardContent>
              {limits && Object.keys(limits).length > 0 ? (
                <div className="space-y-3">
                  {Object.entries(limits).map(([key, value]) => (
                    <div key={key} className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                      <span className="text-gray-600 capitalize">{key.replace(/_/g, ' ')}</span>
                      <span className="font-semibold px-3 py-1 bg-gray-100 rounded-full text-sm">
                        {value === -1 ? 'Unlimited' : (value !== null && value !== undefined ? value : 0)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">No limits data available</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Invoices - Only show for paid subscriptions */}
        {hasPaidSubscription && invoices.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="w-5 h-5" />
                Invoices
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {invoices.map((invoice) => (
                  <div key={invoice.id} className="flex justify-between items-center p-3 border rounded-lg hover:bg-gray-50">
                    <div>
                      <p className="font-semibold">Invoice #{invoice.invoice_number || 'N/A'}</p>
                      <p className="text-sm text-gray-600">
                        {formatDate(invoice.date)} • {formatCurrency(invoice.amount, invoice.currency)}
                      </p>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        invoice.status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {invoice.status || 'Unknown'}
                      </span>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDownloadInvoice(invoice.id)}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      PDF
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Subscription History */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Subscription History
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {history.length > 0 ? (
                history.map((item, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 border-l-2 border-primary hover:bg-gray-50">
                    <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="font-semibold">{item.action || 'Action'}</p>
                      <p className="text-sm text-gray-600">{item.description || ''}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatDate(item.date)} {item.time ? `at ${item.time}` : ''}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-500">No history available</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};