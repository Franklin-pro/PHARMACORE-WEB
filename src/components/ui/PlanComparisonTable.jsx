import { Check, X, Minus } from 'lucide-react';
import { Button } from './button';
import { Badge } from './badge';
import { cn } from '../../utils/cn';

export const PlanComparisonTable = ({
  plans = [],
  currentPlanId,
  onSelectPlan,
  loading = false,
}) => {
  if (plans.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No plans available</p>
      </div>
    );
  }

  // Extract all unique features
  const allFeatures = new Set();
  const allLimits = new Set();

  plans.forEach(plan => {
    plan.features?.forEach(f => allFeatures.add(f.name));
    Object.keys(plan.limits || {}).forEach(l => allLimits.add(l));
  });

  return (
    <div className="w-full overflow-x-auto rounded-lg border bg-card">
      {/* Mobile Comparison */}
      <div className="lg:hidden space-y-6 p-6">
        {plans.map(plan => (
          <div
            key={plan.id}
            className={cn(
              'border rounded-lg p-4',
              currentPlanId === plan.id && 'ring-2 ring-primary bg-primary/5'
            )}
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mt-2">
                  <span className="text-2xl font-bold">{plan.price}</span>
                  <span className="text-sm text-muted-foreground">
                    {plan.currency || 'RWF'}/{plan.interval || 'month'}
                  </span>
                </div>
              </div>
              {currentPlanId === plan.id && (
                <Badge className="bg-green-600">Current</Badge>
              )}
            </div>

            <Button
              className="w-full mb-4"
              variant={currentPlanId === plan.id ? 'outline' : 'default'}
              onClick={() => onSelectPlan(plan)}
              disabled={currentPlanId === plan.id || loading}
            >
              {currentPlanId === plan.id ? 'Current Plan' : 'Select Plan'}
            </Button>

            {/* Limits */}
            {plan.limits && Object.keys(plan.limits).length > 0 && (
              <div className="mb-4 pb-4 border-b">
                <p className="text-sm font-semibold mb-3">Limits:</p>
                <div className="space-y-2 text-sm">
                  {Object.entries(plan.limits).map(([key, value]) => (
                    <div key={key} className="flex justify-between">
                      <span className="text-muted-foreground capitalize">
                        {key.replace(/_/g, ' ')}
                      </span>
                      <span className="font-medium">
                        {value === -1 ? '∞' : value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Features */}
            <div>
              <p className="text-sm font-semibold mb-3">Features:</p>
              <div className="space-y-2">
                {plan.features?.map((feature, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    {feature.included ? (
                      <Check className="h-4 w-4 text-green-600" />
                    ) : (
                      <X className="h-4 w-4 text-muted-foreground/40" />
                    )}
                    <span className={feature.included ? 'text-foreground' : 'text-muted-foreground'}>
                      {feature.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Comparison Table */}
      <div className="hidden lg:block">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-muted">
              <th className="px-6 py-4 text-left font-semibold text-foreground">Feature</th>
              {plans.map(plan => (
                <th key={plan.id} className="px-6 py-4 text-center font-semibold text-foreground">
                  {plan.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* Price Row */}
            <tr className="border-b">
              <td className="px-6 py-4 font-medium text-foreground">Price</td>
              {plans.map(plan => (
                <td key={plan.id} className="px-6 py-4 text-center">
                  <div className="flex flex-col items-center">
                    <span className="text-xl font-bold">{plan.price}</span>
                    <span className="text-xs text-muted-foreground">
                      {plan.currency || 'RWF'}/{plan.interval || 'month'}
                    </span>
                  </div>
                </td>
              ))}
            </tr>

            {/* Action Row */}
            <tr className="border-b bg-muted/30">
              <td className="px-6 py-4 font-medium text-foreground">Action</td>
              {plans.map(plan => (
                <td key={plan.id} className="px-6 py-4 text-center">
                  <Button
                    size="sm"
                    variant={currentPlanId === plan.id ? 'outline' : 'default'}
                    onClick={() => onSelectPlan(plan)}
                    disabled={currentPlanId === plan.id || loading}
                    className="w-32"
                  >
                    {currentPlanId === plan.id ? 'Current' : 'Choose'}
                  </Button>
                </td>
              ))}
            </tr>

            {/* Limits Section */}
            {Array.from(allLimits).length > 0 && (
              <>
                <tr className="border-b bg-primary/5">
                  <td colSpan={plans.length + 1} className="px-6 py-3 font-semibold text-foreground">
                    Limits & Quotas
                  </td>
                </tr>
                {Array.from(allLimits).map(limitName => (
                  <tr key={limitName} className="border-b">
                    <td className="px-6 py-4 text-sm font-medium text-muted-foreground capitalize">
                      {limitName.replace(/_/g, ' ')}
                    </td>
                    {plans.map(plan => (
                      <td key={plan.id} className="px-6 py-4 text-center text-sm font-medium">
                        {plan.limits?.[limitName] === undefined ? (
                          <Minus className="h-4 w-4 mx-auto text-muted-foreground" />
                        ) : (
                          <span>{plan.limits[limitName] === -1 ? '∞' : plan.limits[limitName]}</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </>
            )}

            {/* Features Section */}
            {Array.from(allFeatures).length > 0 && (
              <>
                <tr className="border-b bg-primary/5">
                  <td colSpan={plans.length + 1} className="px-6 py-3 font-semibold text-foreground">
                    Features
                  </td>
                </tr>
                {Array.from(allFeatures).map(featureName => (
                  <tr key={featureName} className="border-b hover:bg-muted/30">
                    <td className="px-6 py-4 text-sm font-medium text-muted-foreground">
                      {featureName}
                    </td>
                    {plans.map(plan => {
                      const feature = plan.features?.find(f => f.name === featureName);
                      const included = feature?.included ?? false;

                      return (
                        <td key={plan.id} className="px-6 py-4 text-center">
                          {included ? (
                            <Check className="h-5 w-5 text-green-600 mx-auto" />
                          ) : (
                            <X className="h-5 w-5 text-muted-foreground/40 mx-auto" />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const ComparisonTableSkeleton = () => {
  return (
    <div className="w-full space-y-4">
      {[1, 2, 3, 4, 5].map(i => (
        <div key={i} className="h-12 bg-muted rounded animate-pulse" />
      ))}
    </div>
  );
};
