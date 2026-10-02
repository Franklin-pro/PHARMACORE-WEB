import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ExpiredSubscriptionOverlay } from './TrialBanner';
import useSubscriptionStore from '../../store/subscription.store';
import { useAuth } from '../../hooks/useAuth';

/**
 * Component that renders overlay if subscription is expired
 * Allows navigation only to pricing page
 * Does not show for SUPER_ADMIN users
 */
export const SubscriptionStatusGuard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { subscriptionStatus } = useSubscriptionStore();
  const { user } = useAuth();
  const [showOverlay, setShowOverlay] = useState(false);

  useEffect(() => {
    // Don't show overlay for SUPER_ADMIN
    if (user?.role?.toUpperCase() === 'SUPER_ADMIN') {
      setShowOverlay(false);
      return;
    }

    // Show overlay if expired and not on pricing page
    if (subscriptionStatus === 'expired' && !location.pathname.includes('pricing')) {
      setShowOverlay(true);
    } else {
      setShowOverlay(false);
    }
  }, [subscriptionStatus, location.pathname, user]);

  if (!showOverlay) return null;

  const handleUpgradeClick = () => {
    // navigate('/pricing');
  };

  return <ExpiredSubscriptionOverlay onUpgradeClick={handleUpgradeClick} />;
};

/**
 * Hook to check if user can access a page
 */
export const useSubscriptionAccess = () => {
  const { subscriptionStatus } = useSubscriptionStore();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Skip check for SUPER_ADMIN
    if (user?.role?.toUpperCase() === 'SUPER_ADMIN') {
      return;
    }

    // Redirect to pricing if subscription expired and not already there
    if (subscriptionStatus === 'expired' && !location.pathname.includes('pricing')) {
      // navigate('/pricing');
    }
  }, [subscriptionStatus, location.pathname, navigate, user]);

  return subscriptionStatus !== 'expired' || user?.role?.toUpperCase() === 'SUPER_ADMIN';
};

/**
 * Protected route wrapper for subscription status
 */
export const SubscriptionProtectedRoute = ({ children }) => {
  const { subscriptionStatus } = useSubscriptionStore();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Skip check for SUPER_ADMIN
    if (user?.role?.toUpperCase() === 'SUPER_ADMIN') {
      return;
    }

    if (subscriptionStatus === 'expired') {
      // navigate('/pricing');
    }
  }, [subscriptionStatus, navigate, user]);

  if (subscriptionStatus === 'expired' && user?.role?.toUpperCase() !== 'SUPER_ADMIN') {
    return null;
  }

  return children;
};
