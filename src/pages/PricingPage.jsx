import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { PricingCard, PricingCardSkeleton } from '../components/ui/PricingCard';
import { PlanComparisonTable } from '../components/ui/PlanComparisonTable';
import { TrialBanner } from '../components/ui/TrialBanner';
import { UpgradeConfirmationModal, DowngradeConfirmationModal } from '../components/ui/UpgradeConfirmationModal';
import { planService, subscriptionService } from '../services/plan.service';
import useSubscriptionStore from '../store/subscription.store';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/button';
import { Alert, AlertDescription } from '../components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export const PricingPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { setSubscriptionData, currentPlan, subscriptionStatus, trialDaysRemaining } = useSubscriptionStore();

  const [plans, setPlans] = useState([]);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [upgradeLoading, setUpgradeLoading] = useState(false);
  const [upgradeError, setUpgradeError] = useState(null);
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [faqs, setFaqs] = useState([]);

  // Modal states
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showDowngradeModal, setShowDowngradeModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [activeTab, setActiveTab] = useState('pricing');

  useEffect(() => {
    fetchPlansAndSubscription();
  }, []);

  const fetchPlansAndSubscription = async () => {
    try {
      setLoading(true);
      setError(null);

      // Determine tenant type (default to retail if not found)
      const tenantType = user?.tenant_type || 'retail';

      try {
        // Fetch plans for tenant type
        const plansResponse = await planService.getPlans(tenantType);
        
        if (plansResponse?.success && plansResponse.data) {
          const plansData = Array.isArray(plansResponse.data) ? plansResponse.data : [];
          setPlans(plansData);
          
          if (plansData.length === 0) {
            setError('No plans available. Please try again later.');
          }
        } else {
          setError('No plans available. Please try again later.');
          setPlans([]);
        }

        // Fetch comparison
        try {
          const comparisonResponse = await planService.getPlanComparison();
          if (comparisonResponse?.success) {
            setComparison(comparisonResponse.data);
          }
        } catch (err) {
          console.warn('Could not fetch plan comparison:', err);
        }

        // Fetch FAQs
        try {
          const faqResponse = await planService.getPricingFAQ();
          if (faqResponse?.success && faqResponse.data) {
            setFaqs(faqResponse.data);
          }
        } catch (err) {
          console.warn('Could not fetch FAQs:', err);
        }

        // Fetch current subscription (optional)
        try {
          const subscriptionResponse = await subscriptionService.getSubscription();
          if (subscriptionResponse?.success) {
            setSubscriptionData(subscriptionResponse.data);
          }
        } catch (err) {
          console.warn('Could not fetch subscription:', err);
        }
      } catch (err) {
        console.error('Error fetching plans:', err?.message);
        setError('Failed to load pricing plans. Please try again later.');
        setPlans([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPlan = (plan) => {
    setSelectedPlan(plan);

    // If selecting a cheaper plan, show downgrade modal
    if (currentPlan && plan.price < currentPlan.price) {
      setShowDowngradeModal(true);
    } else {
      setShowUpgradeModal(true);
    }
  };

  const handleUpgradeConfirm = async (data) => {
    if (!selectedPlan) return;

    try {
      setUpgradeLoading(true);
      setUpgradeError(null);

      const response = await subscriptionService.upgradeSubscription(selectedPlan.id, {
        email: data?.email,
        billingCycle: data?.billingCycle || billingCycle.toUpperCase(),
        paymentMethod: 'mtn',
        transactionId: data?.paymentData?.transaction_id || data?.paymentData?.transactionId,
        promoCode: data?.promoCode,
      });

      if (response.success) {
        toast.success('Upgrade successful! Your plan has been updated.');
        setShowUpgradeModal(false);
        
        // Refresh subscription data
        const updatedSubscription = await subscriptionService.getSubscription();
        if (updatedSubscription.success) {
          setSubscriptionData(updatedSubscription.data);
        }

        // Optionally redirect
        setTimeout(() => {
          navigate('/dashboard');
        }, 1500);
      }
    } catch (err) {
      setUpgradeError(err.message || 'Upgrade failed. Please try again.');
      toast.error('Upgrade failed');
    } finally {
      setUpgradeLoading(false);
    }
  };

  const handleDowngradeConfirm = async (data) => {
    if (!selectedPlan) return;

    try {
      setUpgradeLoading(true);
      setUpgradeError(null);

      const response = await subscriptionService.downgradeSubscription(selectedPlan.id, data?.reason || '');

      if (response.success) {
        toast.success('Downgrade successful! Your plan has been updated.');
        setShowDowngradeModal(false);

        // Refresh subscription data
        const updatedSubscription = await subscriptionService.getSubscription();
        if (updatedSubscription.success) {
          setSubscriptionData(updatedSubscription.data);
        }

        setTimeout(() => {
          navigate('/dashboard');
        }, 1500);
      }
    } catch (err) {
      setUpgradeError(err.message || 'Downgrade failed. Please try again.');
      toast.error('Downgrade failed');
    } finally {
      setUpgradeLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary/10 to-primary/5 border-b py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold text-foreground">Pricing & Plans</h1>
          <p className="text-lg text-muted-foreground mt-2">
            Choose the perfect plan for your pharmacy
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Trial Banner */}
        {subscriptionStatus === 'trial' && (
          <TrialBanner
            daysRemaining={trialDaysRemaining}
            onUpgradeClick={() => setActiveTab('pricing')}
          />
        )}

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-12">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="pricing">Pricing</TabsTrigger>
            <TabsTrigger value="comparison">Comparison</TabsTrigger>
          </TabsList>

          {/* Pricing Tab */}
          <TabsContent value="pricing" className="space-y-8">
            {/* Info Banner */}
            <div className="bg-blue-50 border border-blue-200 text-blue-800 p-4 rounded-lg text-sm">
              <p>
                <strong>Billing Information:</strong> All plans are billed monthly in RWF. You can cancel or change your plan anytime.
              </p>
            </div>

            {/* Billing Cycle Toggle */}
            <div className="flex justify-center mb-8">
              <div className="inline-flex items-center bg-muted rounded-lg p-1">
                <button
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
                    billingCycle === 'monthly'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Monthly
                </button>
                <button
                  onClick={() => setBillingCycle('annual')}
                  className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
                    billingCycle === 'annual'
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Annual
                  <span className="ml-2 text-xs text-green-600 font-semibold">Save 20%</span>
                </button>
              </div>
            </div>

            {/* Pricing Cards */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => (
                  <PricingCardSkeleton key={i} />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.isArray(plans) && plans.length > 0 ? plans.map(plan => {
                  const isCurrentPlan = currentPlan?.id === plan.id;
                  const isRecommended = plan.recommended === true;
                  const isTrialActive = subscriptionStatus === 'trial' && !isCurrentPlan;
                  
                  // Calculate price based on billing cycle
                  const displayPrice = billingCycle === 'annual' && plan.pricing?.annual
                    ? plan.pricing.annual.monthly_equivalent
                    : plan.pricing?.monthly?.amount || plan.price;
                  
                  const displayPlan = {
                    ...plan,
                    price: displayPrice,
                    interval: billingCycle === 'annual' ? 'year' : 'month',
                    savings: billingCycle === 'annual' && plan.pricing?.annual ? plan.pricing.annual.savings_display : null
                  };

                  return (
                    <PricingCard
                      key={plan.id}
                      plan={displayPlan}
                      isCurrentPlan={isCurrentPlan}
                      isRecommended={isRecommended}
                      isTrialActive={isTrialActive}
                      onSelectPlan={handleSelectPlan}
                      loading={upgradeLoading}
                      billingCycle={billingCycle}
                    />
                  );
                }) : (
                  <div className="col-span-full text-center py-12">
                    <p className="text-muted-foreground">No plans available</p>
                  </div>
                )}
              </div>
            )}
          </TabsContent>

          {/* Comparison Tab */}
          <TabsContent value="comparison" className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-4">
                Complete Plan Comparison
              </h3>
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="h-12 bg-muted rounded animate-pulse" />
                  ))}
                </div>
              ) : (
                <PlanComparisonTable
                  plans={plans}
                  currentPlanId={currentPlan?.id}
                  onSelectPlan={handleSelectPlan}
                  loading={upgradeLoading}
                />
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* FAQ Section */}
        <div className="mt-16 bg-muted/30 rounded-lg p-8">
          <h2 className="text-2xl font-bold text-foreground mb-6">Frequently Asked Questions</h2>

          {faqs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {faqs.map((faq, index) => (
                <div key={index}>
                  <h3 className="font-semibold text-foreground mb-2">{faq.question}</h3>
                  <p className="text-sm text-muted-foreground">{faq.answer}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold text-foreground mb-2">Can I change my plan?</h3>
                <p className="text-sm text-muted-foreground">
                  Yes! You can upgrade or downgrade your plan anytime. Changes take effect immediately.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-foreground mb-2">What payment methods do you accept?</h3>
                <p className="text-sm text-muted-foreground">
                  We accept all major credit cards, MTN Mobile Money, and Airtel Money.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-foreground mb-2">Is there a free trial?</h3>
                <p className="text-sm text-muted-foreground">
                  Yes! All new accounts get a 30-day free trial with full access to all features.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-foreground mb-2">What happens if I cancel?</h3>
                <p className="text-sm text-muted-foreground">
                  Your data is retained for 30 days. You can reactivate your account anytime.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-foreground mb-2">Do you offer discounts?</h3>
                <p className="text-sm text-muted-foreground">
                  Yes! Annual subscriptions get a 20% discount. Contact us for bulk pricing.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-foreground mb-2">Need help?</h3>
                <p className="text-sm text-muted-foreground">
                  Contact our support team at support@pharmacy.rw or call +250 700 000 000
                </p>
              </div>
            </div>
          )}
        </div>

        {/* CTA Section */}
        <div className="mt-16 text-center bg-gradient-to-r from-primary/10 to-primary/5 rounded-lg p-8 border">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            Ready to get started?
          </h2>
          <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
            Join thousands of pharmacies that trust our platform. Start with our free 30-day trial today.
          </p>
          <Button
            size="lg"
            onClick={() => {
              if (plans.length > 0) {
                setSelectedPlan(plans[0]);
                setShowUpgradeModal(true);
              }
            }}
            disabled={loading}
          >
            Start Free Trial
          </Button>
        </div>
      </div>

      {/* Upgrade Modal */}
      <UpgradeConfirmationModal
        isOpen={showUpgradeModal}
        onClose={() => {
          setShowUpgradeModal(false);
          navigate('/dashboard');
        }}
        onConfirm={handleUpgradeConfirm}
        plan={selectedPlan}
        currentPlan={currentPlan}
        loading={upgradeLoading}
        error={upgradeError}
      />

      {/* Downgrade Modal */}
      <DowngradeConfirmationModal
        isOpen={showDowngradeModal}
        onClose={() => {
          setShowDowngradeModal(false);
          setUpgradeError(null);
        }}
        onConfirm={handleDowngradeConfirm}
        currentPlan={currentPlan}
        targetPlan={selectedPlan}
        loading={upgradeLoading}
      />
    </div>
  );
};

export default PricingPage;
