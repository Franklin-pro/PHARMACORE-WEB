import { useState, useEffect } from 'react';
import { subscriptionService } from '../../../services/plan.service';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { CreditCard, Download, Calendar, TrendingUp, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';

export const OwnerSubscriptionPage = () => {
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
      setTrialStatus(trialData.data);
      setUsage(usageData.data);
      setLimits(limitsData.data);
      setInvoices(invoiceData.data || []);
      setHistory(historyData.data || []);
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <DashboardLayout>
         <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Subscription Management</h1>
        <Button onClick={loadSubscriptionData}>Refresh</Button>
      </div>

      {/* Current Plan */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Current Plan
          </CardTitle>
        </CardHeader>
        <CardContent>
          {subscription && (
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-2xl font-bold">{subscription.trialDaysRemaining} Trial Days Remaining</h3>
                  <p className="text-gray-600">Ending Trial Date {subscription.trialEndDate}</p>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold">{subscription.currency} {subscription.amount}</p>
                     <span className={`px-3 py-1 rounded-full text-sm ${
                  subscription.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {subscription.status}
                </span>
                </div>
              </div>
              <div className="flex gap-2">
                <span className={`px-3 py-1 rounded-full text-sm ${
                  subscription.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {subscription.status}
                </span>
                {subscription.next_billing_date && (
                  <span className="px-3 py-1 bg-gray-100 rounded-full text-sm">
                    Next billing: {new Date(subscription.next_billing_date).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Trial Status */}
      {trialStatus && trialStatus.is_trial && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-900">
              <Clock className="w-5 h-5" />
              Trial Period
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between items-center">
              <div>
                <p className="text-lg font-semibold text-blue-900">
                  {trialStatus.days_remaining} days remaining
                </p>
                <p className="text-sm text-blue-700">
                  Expires on {new Date(trialStatus.trial_end_date).toLocaleDateString()}
                </p>
              </div>
              {trialStatus.can_renew && (
                <Button onClick={handleRenewTrial} variant="outline">
                  Renew Trial
                </Button>
              )}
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
            {usage && (
              <div className="space-y-3">
                {Object.entries(usage).map(([key, value]) => (
                  <div key={key} className="flex justify-between">
                    <span className="text-gray-600 capitalize">{key.replace(/_/g, ' ')}</span>
                    <span className="font-semibold">{value}</span>
                  </div>
                ))}
              </div>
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
            {limits && (
              <div className="space-y-3">
                {Object.entries(limits).map(([key, value]) => (
                  <div key={key} className="flex justify-between">
                    <span className="text-gray-600 capitalize">{key.replace(/_/g, ' ')}</span>
                    <span className="font-semibold">{value === -1 ? 'Unlimited' : value}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Invoices */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="w-5 h-5" />
            Invoices
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {invoices.length > 0 ? (
              invoices.map((invoice) => (
                <div key={invoice.id} className="flex justify-between items-center p-3 border rounded-lg">
                  <div>
                    <p className="font-semibold">Invoice #{invoice.invoice_number}</p>
                    <p className="text-sm text-gray-600">
                      {new Date(invoice.date).toLocaleDateString()} - {invoice.currency} {invoice.amount}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDownloadInvoice(invoice.id)}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No invoices available</p>
            )}
          </div>
        </CardContent>
      </Card>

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
                <div key={index} className="flex items-start gap-3 p-3 border-l-2 border-primary">
                  <CheckCircle2 className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <p className="font-semibold">{item.action}</p>
                    <p className="text-sm text-gray-600">{item.description}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(item.date).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No history available</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
    </DashboardLayout>
 
  );
};
