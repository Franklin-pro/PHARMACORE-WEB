import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './dialog';
import { Button } from './button';
import { Input } from './input';
import { Label } from './label';
import { Alert, AlertDescription } from './alert';
import { Loader2, CheckCircle2, XCircle, Smartphone, AlertCircle } from 'lucide-react';
import { subscriptionPaymentService } from '../../services/payment.subscription.service';

export const MTNPaymentModal = ({ isOpen, onClose, plan, billingCycle = 'MONTHLY', onSuccess, tenantEmail }) => {
  const [step, setStep] = useState('phone'); // phone, processing, verifying, success, error
  const [phoneNumber, setPhoneNumber] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(120); // 2 minutes

  useEffect(() => {
    if (step === 'processing' && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
    if (countdown === 0 && step === 'processing') {
      setError('Payment timeout. Please try again.');
      setStep('error');
    }
  }, [countdown, step]);

  const formatPhoneNumber = (value) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.startsWith('250')) {
      return cleaned.slice(0, 12);
    }
    if (cleaned.startsWith('0')) {
      return cleaned.slice(0, 10);
    }
    return cleaned.slice(0, 9);
  };

  const handlePhoneChange = (e) => {
    const formatted = formatPhoneNumber(e.target.value);
    setPhoneNumber(formatted);
  };

  const handleInitiatePayment = async (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    
    if (!phoneNumber || phoneNumber.length < 9) {
      setError('Please enter a valid phone number');
      return;
    }

    setLoading(true);
    setError('');

    try {
      console.log('Initiating payment...', { planId: plan.id, billingCycle, phoneNumber, email: tenantEmail });
      const response = await subscriptionPaymentService.initiatePayment(
        plan.id,
        billingCycle,
        phoneNumber,
        tenantEmail
      );

      console.log('Payment response:', response);

      if (response.success) {
        setTransactionId(response.data.invoiceId);
        setStep('processing');
        setCountdown(120);
        // Start auto-verification
        startAutoVerification(response.data.invoiceId);
      } else {
        setError(response.message || 'Failed to initiate payment');
        setStep('phone');
      }
    } catch (err) {
      console.error('Payment initiation error:', err);
      setError(err.message || err.error || 'Failed to initiate payment. Please try again.');
      setStep('phone');
    } finally {
      setLoading(false);
    }
  };

  const getPaymentStatus = (response) => {
    return response?.data?.status || response?.status || response?.payment_status;
  };

  const startAutoVerification = (txnId) => {
    const interval = setInterval(async () => {
      try {
        const response = await subscriptionPaymentService.verifyPayment(txnId);
        const status = getPaymentStatus(response);

        if (response.success && status === 'COMPLETED') {
          clearInterval(interval);
          setStep('success');
          setTimeout(() => {
            onSuccess?.(response.data);
            onClose();
          }, 2000);
        } else if (status === 'FAILED') {
          clearInterval(interval);
          setError('Payment failed. Please try again.');
          setStep('error');
        }
      } catch (err) {
        console.error('Verification error:', err);
      }
    }, 3000); // Check every 3 seconds

    // Clear interval after 2 minutes
    setTimeout(() => clearInterval(interval), 120000);
  };

  const handleManualVerify = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await subscriptionPaymentService.verifyPayment(transactionId);
      const status = getPaymentStatus(response);

      if (response.success && status === 'COMPLETED') {
        setStep('success');
        setTimeout(() => {
          onSuccess?.(response.data);
          onClose();
        }, 2000);
      } else if (status === 'FAILED') {
        setError('Payment failed. Please try again.');
        setStep('error');
      } else {
        setError('Payment is still pending. Please complete the payment on your phone.');
      }
    } catch (err) {
      setError(err.message || 'Failed to verify payment');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (step === 'processing') {
      // Don't allow closing during processing
      return;
    }
    setStep('phone');
    setPhoneNumber('');
    setTransactionId('');
    setError('');
    setCountdown(120);
    onClose();
  };

  const handleDialogChange = (open) => {
    // Prevent closing if there's an error or during processing
    if (!open && (step === 'processing' || error)) {
      return;
    }
    if (!open) {
      handleClose();
    }
  };

  const getAmount = () => {
    if (billingCycle === 'YEARLY' && plan.pricing?.annual) {
      return plan.pricing.annual.amount;
    }
    return plan.pricing?.monthly?.amount || plan.price;
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleDialogChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>MTN Mobile Money Payment</DialogTitle>
          <DialogDescription>
            {step === 'phone' && 'Enter your MTN Mobile Money number'}
            {step === 'processing' && 'Complete payment on your phone'}
            {step === 'verifying' && 'Verifying payment...'}
            {step === 'success' && 'Payment successful!'}
            {step === 'error' && 'Payment failed'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Plan Summary */}
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-muted-foreground">Plan</p>
                <p className="font-semibold">{plan.name}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Amount</p>
                <p className="text-2xl font-bold">
                  {getAmount()?.toLocaleString()} {plan.currency || 'RWF'}
                </p>
              </div>
            </div>
          </div>

          {/* Error Alert */}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Phone Input Step */}
          {step === 'phone' && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="phone">MTN Mobile Money Number</Label>
                <div className="relative mt-2">
                  <Smartphone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="phone"
                    placeholder="078 123 4567"
                    value={phoneNumber}
                    onChange={handlePhoneChange}
                    className="pl-10"
                    maxLength={12}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Enter your MTN number (e.g., 078XXXXXXX)
                </p>
              </div>

              <Button
                onClick={handleInitiatePayment}
                disabled={loading || !phoneNumber}
                className="w-full"
                type="button"
              >
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Continue to Payment
              </Button>
            </div>
          )}

          {/* Processing Step */}
          {step === 'processing' && (
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <div className="relative">
                  <Loader2 className="h-16 w-16 animate-spin text-primary" />
                  <Smartphone className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-8 w-8" />
                </div>
              </div>
              
              <div>
                <p className="font-semibold text-lg">Check your phone</p>
                <p className="text-sm text-muted-foreground mt-2">
                  A payment prompt has been sent to <span className="font-medium">{phoneNumber}</span>
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Enter your PIN to complete the payment
                </p>
              </div>

              <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <p className="text-sm text-blue-800 dark:text-blue-300">
                  Time remaining: <span className="font-bold">{Math.floor(countdown / 60)}:{(countdown % 60).toString().padStart(2, '0')}</span>
                </p>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={handleManualVerify}
                  disabled={loading}
                  variant="outline"
                  className="flex-1"
                  type="button"
                >
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Verify Payment
                </Button>
                <Button
                  onClick={() => setStep('phone')}
                  variant="ghost"
                  className="flex-1"
                  type="button"
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {/* Success Step */}
          {step === 'success' && (
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <div className="h-16 w-16 rounded-full bg-green-100 dark:bg-green-950/20 flex items-center justify-center">
                  <CheckCircle2 className="h-10 w-10 text-green-600 dark:text-green-400" />
                </div>
              </div>
              
              <div>
                <p className="font-semibold text-lg">Payment Successful!</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Your subscription has been activated
                </p>
              </div>
            </div>
          )}

          {/* Error Step */}
          {step === 'error' && (
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <div className="h-16 w-16 rounded-full bg-red-100 dark:bg-red-950/20 flex items-center justify-center">
                  <XCircle className="h-10 w-10 text-red-600 dark:text-red-400" />
                </div>
              </div>
              
              <div>
                <p className="font-semibold text-lg">Payment Failed</p>
                <p className="text-sm text-muted-foreground mt-2">
                  {error || 'Something went wrong. Please try again.'}
                </p>
              </div>

              <Button onClick={() => setStep('phone')} className="w-full" type="button">
                Try Again
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
