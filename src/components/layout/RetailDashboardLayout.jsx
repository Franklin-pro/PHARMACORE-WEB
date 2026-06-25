import { useEffect, useState } from 'react';
import { RetailSidebar } from './RetailSidebar';
import api from '../../services/api';
import { AlertTriangle } from 'lucide-react';

export const RetailDashboardLayout = ({ children }) => {
  const [subscriptionBlocked, setSubscriptionBlocked] = useState(false);

  useEffect(() => {
    const interceptor = api.interceptors.response.use(
      (response) => response,
      (error) => {
        const detail = error.response?.data?.detail || '';
        if (detail.toLowerCase().includes('subscription is not active')) {
          setSubscriptionBlocked(true);
        }
        return Promise.reject(error);
      }
    );
    return () => api.interceptors.response.eject(interceptor);
  }, []);

  return (
    <div className="flex h-screen bg-background">
      <RetailSidebar />
      <main className="flex-1 overflow-auto">
        {subscriptionBlocked ? (
          <div className="flex items-center justify-center min-h-full">
            <div className="text-center max-w-md space-y-4 p-8">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                <AlertTriangle className="w-8 h-8 text-red-600" />
              </div>
              <h2 className="text-2xl font-bold">Subscription Inactive</h2>
              <p className="text-muted-foreground">
                Your subscription is not active for this pharmacy. Please contact your administrator or renew your subscription to continue using the system.
              </p>
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-800">
                Subscription is not active for this tenant.
              </div>
            </div>
          </div>
        ) : (
          children
        )}
      </main>
    </div>
  );
};
