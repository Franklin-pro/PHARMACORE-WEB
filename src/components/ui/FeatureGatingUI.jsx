import { AlertCircle } from 'lucide-react';
import { Badge } from './badge';
import { Button } from './button';
import { cn } from '../../utils/cn';

/**
 * Renders component only if feature is available
 * Shows fallback UI if feature is locked
 */
export const FeatureGated = ({
  children,
  featureName,
  featureInfo = null,
  fallback = null,
  showBadge = true,
  onUpgradeClick = null,
}) => {
  // This component should be wrapped with useFeature hook by parent
  // Or used as a higher-order component

  if (!children) return null;

  // If no fallback provided, show default
  if (!fallback) {
    return (
      <div className="relative">
        {showBadge && (
          <Badge
            variant="outline"
            className="absolute top-2 right-2 z-10 bg-blue-50 border-blue-200"
          >
            Premium
          </Badge>
        )}
        <div className="opacity-50 pointer-events-none">{children}</div>
        <div className="absolute inset-0 flex items-center justify-center bg-black/5 rounded-lg">
          <div className="text-center">
            <AlertCircle className="h-8 w-8 text-muted-foreground/50 mx-auto mb-2" />
            <p className="text-sm font-medium text-muted-foreground/70">
              This feature is not available in your plan
            </p>
            {onUpgradeClick && (
              <Button
                size="sm"
                variant="outline"
                onClick={onUpgradeClick}
                className="mt-2"
              >
                Upgrade
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return fallback;
};

/**
 * Conditionally render UI based on feature availability
 */
export const ConditionalFeature = ({
  feature,
  available,
  children,
  locked = null,
  lockedMessage = 'This feature is not available in your plan',
  onUpgradeClick,
}) => {
  if (available) {
    return children;
  }

  if (locked) {
    return locked;
  }

  return (
    <div className="flex items-center gap-3 p-4 rounded-lg border bg-amber-50 border-amber-200">
      <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0" />
      <div className="flex-1">
        <p className="text-sm font-medium text-amber-800">{lockedMessage}</p>
        <p className="text-xs text-amber-700 mt-1">
          Upgrade your plan to unlock this feature.
        </p>
      </div>
      {onUpgradeClick && (
        <Button
          size="sm"
          onClick={onUpgradeClick}
          className="ml-4"
        >
          Upgrade
        </Button>
      )}
    </div>
  );
};

/**
 * Shows warning badge when approaching limits
 */
export const LimitWarningBadge = ({
  current,
  limit,
  name = 'Items',
  onUpgradeClick,
  threshold = 0.8,
}) => {
  if (!limit || limit === 0) return null;

  const percentage = (current / limit) * 100;
  const isApproaching = percentage >= threshold * 100;
  const isAtLimit = current >= limit;

  if (!isApproaching && !isAtLimit) return null;

  return (
    <div className={cn(
      'flex items-center gap-2 p-3 rounded-lg border text-sm',
      isAtLimit
        ? 'bg-red-50 border-red-200 text-red-800'
        : 'bg-amber-50 border-amber-200 text-amber-800'
    )}>
      <AlertCircle className="h-4 w-4 flex-shrink-0" />
      <span>
        {isAtLimit ? (
          <>
            <strong>Limit reached:</strong> You've hit your {name.toLowerCase()} limit ({current}/{limit})
          </>
        ) : (
          <>
            <strong>Approaching limit:</strong> {current} of {limit} {name.toLowerCase()} ({Math.round(percentage)}%)
          </>
        )}
      </span>
      {onUpgradeClick && (
        <Button
          size="sm"
          variant={isAtLimit ? 'destructive' : 'outline'}
          onClick={onUpgradeClick}
          className="ml-auto"
        >
          Upgrade
        </Button>
      )}
    </div>
  );
};

/**
 * Shows menu item as disabled/locked
 */
export const LockedMenuItem = ({
  icon: Icon,
  label,
  onUpgradeClick,
}) => {
  return (
    <div className="group relative">
      <button
        disabled
        className={cn(
          'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 w-full',
          'text-muted-foreground/50 cursor-not-allowed opacity-50'
        )}
        title={`${label} - Upgrade your plan to unlock`}
      >
        {Icon && <Icon size={20} />}
        <span className="flex-1 text-left">{label}</span>
        <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded">
          Pro
        </span>
      </button>

      {/* Tooltip */}
      <div className="absolute left-full ml-2 px-2 py-1 bg-popover text-popover-foreground text-sm rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
        Upgrade to access
      </div>
    </div>
  );
};

/**
 * Feature availability indicator badge
 */
export const FeatureAvailabilityBadge = ({ available, plan = 'Premium' }) => {
  return (
    <Badge
      variant={available ? 'default' : 'secondary'}
      className={available ? 'bg-green-600' : 'bg-muted'}
    >
      {available ? '✓ Included' : `${plan} Feature`}
    </Badge>
  );
};
