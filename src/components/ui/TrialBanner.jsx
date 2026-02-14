import { AlertCircle, Clock, Zap } from 'lucide-react';
import { Button } from './button';
import { Alert, AlertDescription, AlertTitle } from './alert';
import { cn } from '../../utils/cn';

export const TrialBanner = ({
  daysRemaining,
  onUpgradeClick,
  isExpired = false,
  isWarning = false,
  compact = false,
}) => {
  if (!daysRemaining && !isExpired) return null;

  // Determine severity
  const isDanger = daysRemaining <= 3 || isExpired;
  const isWarningLevel = daysRemaining <= 7 && daysRemaining > 3;

  if (compact) {
    return (
      <div className={cn(
        'px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2',
        isExpired && 'bg-red-100 text-red-800 border border-red-300',
        isDanger && !isExpired && 'bg-orange-100 text-orange-800 border border-orange-300',
        isWarningLevel && 'bg-amber-100 text-amber-800 border border-amber-300'
      )}>
        <Clock className="h-4 w-4" />
        {isExpired ? (
          <span>Your trial has expired</span>
        ) : (
          <span>{daysRemaining} day{daysRemaining !== 1 ? 's' : ''} remaining</span>
        )}
      </div>
    );
  }

  return (
    <Alert className={cn(
      'border-2 mb-6',
      isExpired && 'border-red-300 bg-red-50',
      isDanger && !isExpired && 'border-orange-300 bg-orange-50',
      isWarningLevel && 'border-amber-300 bg-amber-50'
    )}>
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0">
          {isExpired ? (
            <AlertCircle className="h-6 w-6 text-red-600" />
          ) : isDanger ? (
            <Zap className="h-6 w-6 text-orange-600" />
          ) : (
            <Clock className="h-6 w-6 text-amber-600" />
          )}
        </div>

        <div className="flex-1">
          <AlertTitle className={cn(
            'text-lg font-bold',
            isExpired && 'text-red-800',
            isDanger && !isExpired && 'text-orange-800',
            isWarningLevel && 'text-amber-800'
          )}>
            {isExpired ? (
              'Trial Period Expired'
            ) : (
              `Free Trial: ${daysRemaining} Day${daysRemaining !== 1 ? 's' : ''} Remaining`
            )}
          </AlertTitle>

          <AlertDescription className={cn(
            'mt-2 text-sm',
            isExpired && 'text-red-700',
            isDanger && !isExpired && 'text-orange-700',
            isWarningLevel && 'text-amber-700'
          )}>
            {isExpired ? (
              <>
                <p>Your free trial has ended. To continue using our service and access all features, please upgrade your plan.</p>
                <p className="mt-2 font-medium">Current system access is limited. Please upgrade now to continue.</p>
              </>
            ) : (
              <>
                <p>You're currently on a free 30-day trial with full access to all features.</p>
                {isDanger && (
                  <p className="mt-1 font-medium">Your trial is ending soon. Upgrade to a paid plan to continue without interruption.</p>
                )}
              </>
            )}
          </AlertDescription>

          <div className="flex gap-2 mt-4">
            <Button
              onClick={onUpgradeClick}
              className={cn(
                isExpired && 'bg-red-600 hover:bg-red-700',
                isDanger && !isExpired && 'bg-orange-600 hover:bg-orange-700',
                isWarningLevel && 'bg-amber-600 hover:bg-amber-700'
              )}
            >
              Upgrade Now
            </Button>

            {!isExpired && (
              <Button
                variant="outline"
                className={cn(
                  isDanger && 'border-orange-300 text-orange-700 hover:bg-orange-50',
                  isWarningLevel && 'border-amber-300 text-amber-700 hover:bg-amber-50'
                )}
              >
                Learn More
              </Button>
            )}
          </div>
        </div>
      </div>
    </Alert>
  );
};

export const ExpiredSubscriptionOverlay = ({ onUpgradeClick }) => {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-lg shadow-xl max-w-md w-full p-8 border-2 border-red-300">
        <div className="flex justify-center mb-4">
          <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center">
            <AlertCircle className="h-6 w-6 text-red-600" />
          </div>
        </div>

        <h2 className="text-2xl font-bold text-center text-foreground mb-2">
          Subscription Expired
        </h2>

        <p className="text-center text-muted-foreground mb-6">
          Your subscription has expired. To continue using Pharmacy Management System, please upgrade your plan immediately.
        </p>

        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-red-800">
            <strong>⚠️ Limited Access:</strong> You can only access the pricing page to upgrade. All other features are temporarily disabled.
          </p>
        </div>

        <Button
          onClick={onUpgradeClick}
          className="w-full bg-red-600 hover:bg-red-700 mb-3"
          size="lg"
        >
          Upgrade Subscription
        </Button>

        <Button
          variant="outline"
          className="w-full"
        >
          View Plans
        </Button>

        <p className="text-xs text-center text-muted-foreground mt-4">
          Questions? Contact our support team at support@pharmacy.rw
        </p>
      </div>
    </div>
  );
};

export const TrialExpiringWarning = ({ daysRemaining, onDismiss }) => {
  if (daysRemaining > 7) return null;

  return (
    <div className="fixed top-4 right-4 bg-card border-2 border-amber-300 rounded-lg shadow-lg p-4 max-w-sm z-40 animate-in fade-in slide-in-from-top-2">
      <div className="flex gap-3">
        <Clock className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <h3 className="font-semibold text-amber-900">Trial Ending Soon</h3>
          <p className="text-sm text-amber-800 mt-1">
            {daysRemaining} day{daysRemaining !== 1 ? 's' : ''} left in your free trial.
          </p>
          <p className="text-xs text-amber-700 mt-2">
            Upgrade now to avoid service interruption.
          </p>
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="text-amber-600 hover:text-amber-700"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
};
