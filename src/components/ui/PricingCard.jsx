import { Check, X, ChevronRight } from 'lucide-react';
import { Button } from './button';
import { Badge } from './badge';
import { cn } from '../../utils/cn';

export const PricingCard = ({
  plan,
  isCurrentPlan = false,
  isRecommended = false,
  isTrialActive = false,
  onSelectPlan,
  loading = false,
  billingCycle = 'monthly',
}) => {
  const {
    id,
    name,
    price,
    currency = 'RWF',
    description,
    features = [],
    limits = {},
    interval = 'month',
    highlights = [],
    savings,
  } = plan;

  return (
    <div
      className={cn(
        'relative rounded-xl border bg-card transition-all duration-300 overflow-hidden',
        isRecommended && 'ring-2 ring-primary shadow-xl md:scale-105',
        isCurrentPlan && 'ring-2 ring-green-500 shadow-lg',
        !isCurrentPlan && !isRecommended && 'hover:shadow-lg hover:border-primary/50'
      )}
    >
      {/* Badges */}
      <div className="absolute top-4 right-4 flex gap-2">
        {isCurrentPlan && (
          <Badge variant="default" className="bg-green-600 hover:bg-green-700">
            Current Plan
          </Badge>
        )}
        {isRecommended && !isCurrentPlan && (
          <Badge variant="default" className="bg-blue-600 hover:bg-blue-700">
            Recommended
          </Badge>
        )}
        {isTrialActive && (
          <Badge variant="secondary" className="bg-amber-100 text-amber-800">
            Trial Active
          </Badge>
        )}
      </div>

      {/* Header */}
      <div className="p-6 border-b">
        <h3 className="text-xl font-bold text-foreground">{name}</h3>
        <p className="text-sm text-muted-foreground mt-1">{description}</p>

        {/* Price */}
        <div className="mt-4">
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-bold text-foreground">
              {price?.toLocaleString()}
            </span>
            <span className="text-sm text-muted-foreground">
              {currency}/{billingCycle === 'annual' ? 'month' : interval}
            </span>
          </div>
          {billingCycle === 'annual' && savings && (
            <p className="text-sm text-green-600 font-medium mt-2">
              {savings}
            </p>
          )}
        </div>
      </div>

      {/* Highlights */}
      {highlights && highlights.length > 0 && (
        <div className="px-6 pt-4 pb-2">
          {highlights.map((highlight, index) => (
            <div key={index} className="text-sm font-medium text-primary">
              ✓ {highlight}
            </div>
          ))}
        </div>
      )}

      {/* Limits */}
      {limits && Object.keys(limits).length > 0 && (
        <div className="px-6 py-4 bg-muted/30 border-y text-sm">
          <p className="font-semibold text-foreground mb-3">Limits & Quotas:</p>
          <div className="space-y-2">
            {Object.entries(limits).map(([key, value]) => (
              <div key={key} className="flex justify-between">
                <span className="text-muted-foreground capitalize">
                  {key.replace(/_/g, ' ')}:
                </span>
                <span className="font-medium text-foreground">
                  {value === -1 ? '∞' : value}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Features */}
      <div className="p-6">
        <p className="text-sm font-semibold text-foreground mb-4">Features:</p>
        <div className="space-y-3">
          {features.map((feature, index) => (
            <div key={index} className="flex gap-3">
              {feature.included ? (
                <Check className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
              ) : (
                <X className="h-5 w-5 text-muted-foreground/40 flex-shrink-0 mt-0.5" />
              )}
              <span className={cn(
                'text-sm leading-relaxed',
                feature.included ? 'text-foreground' : 'text-muted-foreground/60 line-through'
              )}>
                {feature.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Action Button */}
      <div className="p-6 border-t">
        <Button
          className="w-full group"
          variant={isCurrentPlan ? 'outline' : isRecommended ? 'default' : 'secondary'}
          onClick={() => onSelectPlan(plan)}
          disabled={isCurrentPlan || loading}
        >
          {isCurrentPlan ? (
            'Current Plan'
          ) : (
            <>
              Choose Plan
              <ChevronRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

export const PricingCardSkeleton = () => {
  return (
    <div className="rounded-xl border bg-card p-6">
      <div className="h-8 bg-muted rounded animate-pulse mb-4" />
      <div className="h-4 bg-muted rounded animate-pulse mb-6 w-3/4" />
      
      <div className="h-12 bg-muted rounded animate-pulse mb-6" />
      
      <div className="space-y-3 mb-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-4 bg-muted rounded animate-pulse w-full" />
        ))}
      </div>

      <div className="h-10 bg-muted rounded animate-pulse" />
    </div>
  );
};
