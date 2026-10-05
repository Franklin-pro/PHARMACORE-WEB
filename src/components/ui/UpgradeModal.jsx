import { AlertCircle, Zap, X } from 'lucide-react';
import { Button } from './button';

export const UpgradeModal = ({
  isOpen,
  onClose,
  tenantName,
  tenantId,
  title = 'Account Inactive',
  description,
  ctaText = 'Upgrade Now',
  closeText = 'Go to Dashboard',
}) => {
  if (!isOpen) return null;

  const handleUpgrade = () => {
    // Navigate to upgrade/pricing page
    // window.location.href = `/pricing?tenant=${tenantId}`;
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6 border-2 border-orange-300 animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center">
              <AlertCircle className="h-5 w-5 text-orange-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-6">
          <p className="text-gray-700 dark:text-gray-300 mb-3">
            {tenantName ? (
              <>
                Your pharmacy account <span className="font-semibold">{tenantName}</span> needs a subscription update.
              </>
            ) : (
              'Your pharmacy account needs a subscription update.'
            )}
          </p>
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            {description || 'Please upgrade your subscription to continue accessing the system and all its features.'}
          </p>
        </div>

        <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4 mb-6">
          <div className="flex items-start gap-2">
            <Zap className="h-5 w-5 text-orange-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-orange-900 dark:text-orange-300">
                Upgrade now to restore access
              </p>
              <p className="text-xs text-orange-700 dark:text-orange-400 mt-1">
                Choose a plan that fits your pharmacy needs
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            onClick={handleUpgrade}
            className="flex-1 bg-orange-600 hover:bg-orange-700"
          >
            {ctaText}
          </Button>
          <Button
            onClick={onClose}
            variant="outline"
            className="flex-1"
          >
            {closeText}
          </Button>
        </div>
      </div>
    </div>
  );
};
