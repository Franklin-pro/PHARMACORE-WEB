import { useState } from 'react';
import { AlertCircle, Check, CreditCard, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './dialog';
import { Button } from './button';
import { Input } from './input';
import { Label } from './label';
import { Alert, AlertDescription } from './alert';
import { cn } from '../../utils/cn';
import { MTNPaymentModal } from './MTNPaymentModal';

export const UpgradeConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  plan,
  currentPlan,
  loading = false,
  error = null,
}) => {
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [email, setEmail] = useState('');
  const [showPayment, setShowPayment] = useState(false);
  const [billingCycle, setBillingCycle] = useState('MONTHLY');

  if (!plan) return null;

  const priceDifference = plan.price - (currentPlan?.price || 0);

  const handleProceedToPayment = () => {
    if (!acceptTerms || !email) return;
    setShowPayment(true);
  };

  const handlePaymentSuccess = (paymentData) => {
    setShowPayment(false);
    onConfirm?.({ email, plan, paymentData, billingCycle });
  };

  const handleUpgradeClose = () => {
    if (!showPayment) {
      onClose();
    }
  };

  return (
    <>
      <Dialog open={isOpen && !showPayment} onOpenChange={handleUpgradeClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">Upgrade Your Plan</DialogTitle>
          <DialogDescription>
            {currentPlan
              ? `Upgrade from ${currentPlan.name} to ${plan.name}`
              : `Subscribe to ${plan.name}`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Error Message */}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Plan Summary */}
          <div className="space-y-3 rounded-lg border bg-muted/50 p-4">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-muted-foreground">Plan Name</p>
                <p className="font-semibold text-foreground">{plan.name}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Monthly Cost</p>
                <p className="text-2xl font-bold text-foreground">
                  {plan.price}
                  <span className="text-xs ml-1">{plan.currency || 'RWF'}/{billingCycle}</span>
                </p>
              </div>
            </div>

            {currentPlan && priceDifference !== 0 && (
              <div className="pt-2 border-t flex justify-between items-center">
                <span className="text-sm text-muted-foreground">
                  {priceDifference > 0 ? 'Upgrade Difference' : 'Downgrade Savings'}
                </span>
                <span className={cn(
                  'font-semibold',
                  priceDifference > 0 ? 'text-green-600' : 'text-blue-600'
                )}>
                  {priceDifference > 0 ? '+' : ''}{priceDifference} {plan.currency || 'RWF'}/{billingCycle}
                </span>
              </div>
            )}
          </div>

          {/* Key Features */}
          <div>
            <p className="text-sm font-semibold text-foreground mb-3">What You'll Get:</p>
            <div className="space-y-2">
              {plan.highlights?.slice(0, 4).map((highlight, index) => (
                <div key={index} className="flex gap-2 items-start">
                  <Check className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-foreground">{highlight}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Email Input */}
          <div>
            <Label htmlFor="email" className="text-sm font-medium">
              Email Address *
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              className="mt-2"
              required
            />
            <p className="text-xs text-muted-foreground mt-1">
              Payment confirmation will be sent to this email
            </p>
          </div>

          {/* Billing Information */}
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Billing Cycle</span>
              <span className="font-medium">Monthly</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Next Billing Date</span>
              <span className="font-medium">
                {new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t">
              <span className="font-semibold">Total Due Today</span>
              <span className="font-bold text-lg">
                {plan.price} {plan.currency || 'RWF'}
              </span>
            </div>
          </div>

          {/* Terms Agreement */}
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              disabled={loading}
              className="mt-1 h-4 w-4 rounded border-gray-300"
            />
            <span className="text-sm text-muted-foreground">
              I agree to the <a href="#" className="text-primary hover:underline">billing terms</a> and <a href="#" className="text-primary hover:underline">service agreement</a>
            </span>
          </label>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={loading}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleProceedToPayment}
              disabled={!acceptTerms || !email || loading}
              className="flex-1"
            >
              {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Proceed to Payment
            </Button>
          </div>

          {/* Security Note */}
          <div className="flex gap-2 items-start text-xs text-muted-foreground bg-primary/5 p-3 rounded">
            <CreditCard className="h-4 w-4 flex-shrink-0 mt-0.5" />
            <span>
              Your payment information is processed securely. We never store full card details.
            </span>
          </div>
        </div>
      </DialogContent>
      </Dialog>

      {/* MTN Payment Modal */}
      <MTNPaymentModal
        isOpen={showPayment}
        onClose={() => setShowPayment(false)}
        plan={plan}
        billingCycle={billingCycle}
        onSuccess={handlePaymentSuccess}
        tenantEmail={email}
      />
    </>
  );
};

export const DowngradeConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  currentPlan,
  targetPlan,
  loading = false,
}) => {
  const [reason, setReason] = useState('');

  if (!currentPlan || !targetPlan) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">Downgrade Plan</DialogTitle>
          <DialogDescription>
            You're about to downgrade from {currentPlan.name} to {targetPlan.name}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Warning */}
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Some features and limits may be reduced after downgrade. Please review the plan differences.
            </AlertDescription>
          </Alert>

          {/* Feature Comparison */}
          <div className="space-y-3">
            <p className="text-sm font-semibold">Features You'll Lose:</p>
            <div className="space-y-2 text-sm">
              {currentPlan.highlights
                ?.filter(h => !targetPlan.highlights?.includes(h))
                ?.slice(0, 3)
                ?.map((feature, index) => (
                  <div key={index} className="flex gap-2 text-red-600">
                    <span>✕</span>
                    <span>{feature}</span>
                  </div>
                ))}
            </div>
          </div>

          {/* Reason (Optional) */}
          <div>
            <Label htmlFor="reason" className="text-sm font-medium">
              Why are you downgrading? (Optional)
            </Label>
            <textarea
              id="reason"
              placeholder="Help us improve..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              disabled={loading}
              className="w-full mt-2 px-3 py-2 border rounded-md text-sm bg-background text-foreground"
              rows={3}
            />
          </div>

          {/* Refund Info */}
          <div className="text-sm bg-blue-50 border border-blue-200 text-blue-800 p-3 rounded">
            Your current plan will be downgraded at the end of your billing cycle. No partial refunds will be issued.
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={loading}
              className="flex-1"
            >
              Keep Current Plan
            </Button>
            <Button
              variant="destructive"
              onClick={() => onConfirm({ reason })}
              disabled={loading}
              className="flex-1"
            >
              {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Confirm Downgrade
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
