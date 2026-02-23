// src/pages/Login.jsx
import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/auth.service';
import { useAuth } from '../hooks/useAuth';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { 
  Building, 
  Lock, 
  Mail, 
  Shield, 
  Eye, 
  EyeOff,
  Pill,
  ChevronLeft,
  CheckCircle2,
  User,
  LogOut,
  Key,
  Home,
  BarChart3,
  Receipt,
  Package,
  FlaskConical,
  Settings
} from 'lucide-react';

import { decodeJwt } from '../utils/decodeJwt';
import { UpgradeModal } from '../components/ui/UpgradeModal';

export const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    pharmacyId: '',
    rememberMe: false
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [pharmacies, setPharmacies] = useState([]);
  const [showPharmacySelection, setShowPharmacySelection] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [savedProfiles, setSavedProfiles] = useState([]);
  const [showProfiles, setShowProfiles] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [upgradeModal, setUpgradeModal] = useState({ isOpen: false, tenantName: '', tenantId: '' });
  const [showTenantSelection, setShowTenantSelection] = useState(false);
  const [tenantSelectionData, setTenantSelectionData] = useState(null);
  const [selectedTenant, setSelectedTenant] = useState(null);
  
  // Refs to prevent multiple executions
  const authCheckExecuted = useRef(false);
  const navigationInProgress = useRef(false);
  
  const navigate = useNavigate();
  const { setAuth, logout } = useAuth();

  // Memoize the redirect function to prevent infinite re-renders
  const redirectBasedOnRole = useCallback((user) => {
    // Prevent multiple navigation calls
    if (navigationInProgress.current) {
      return;
    }
    
    if (!user || !user.role) {
      console.error('No user or role found - user:', user);
      setIsCheckingAuth(false);
      sessionStorage.removeItem('auth-data');
      return;
    }
    
    navigationInProgress.current = true;
    
    let basePath = '';
    let queryParams = '';
    
    // Get the appropriate dashboard based on role
    switch (user.role.toUpperCase()) {
      case 'SUPER_ADMIN':
        basePath = '/dashboard/admin';
        break;
      case 'OWNER':
        basePath = '/dashboard/owner';
        if (user.tenant_id) {
          queryParams = `?tenant=${user.tenant_id}`;
        }
        break;
      case 'ACCOUNTANT':
        basePath = '/dashboard/accountant';
        if (user.tenant_id) {
          queryParams = `?tenant=${user.tenant_id}`;
        }
        break;
      case 'CASHIER':
        basePath = '/dashboard/cashier';
        if (user.tenant_id) {
          queryParams = `?tenant=${user.tenant_id}`;
        }
        break;
      case 'STORE_KEEPER':
        basePath = '/dashboard/storekeeper';
        if (user.tenant_id) {
          queryParams = `?tenant=${user.tenant_id}`;
        }
        break;
      case 'PHARMACIST':
        // Check pharmacy type - try multiple possible locations
        const pharmacyType = user.business_type;
                            console.log('Pharmacy type detected:', pharmacyType,"USER:",user);
        
        if ( user.business_type ==='RETAIL' && user.role==='PHARMACIST') {
          basePath = '/dashboard/retail';
        } else {
          basePath = '/dashboard/pharmacist';
        }
        if (user.tenant_id) {
          queryParams = `?tenant=${user.tenant_id}`;
        }
        break;
      default:
        basePath = '/dashboard';
    }
    
    // For users who need to change password
    if (user.must_change_password) {
      navigate(`/change-password${queryParams ? queryParams : ''}`, { replace: true });
      setIsCheckingAuth(false);
      navigationInProgress.current = false;
      return;
    }
    
    // Add a small delay for better UX
    setTimeout(() => {
      const finalPath = `${basePath}${queryParams}`;
      navigate(finalPath, { replace: true });
      setIsCheckingAuth(false);
      navigationInProgress.current = false;
    }, 300);
  }, [navigate]); // Only depend on navigate

  useEffect(() => {
    const initAuthCheck = async () => {
      // Prevent multiple executions
      if (authCheckExecuted.current) {
        return;
      }
      
      authCheckExecuted.current = true;
      setIsCheckingAuth(true);
      
      try {
        // First, load saved profiles
        const savedUsers = JSON.parse(localStorage.getItem('savedProfiles') || '[]');
        setSavedProfiles(savedUsers);
        
        // Check if user is already authenticated by looking at localStorage directly
        const token = localStorage.getItem('token') || sessionStorage.getItem('token');
        const user = JSON.parse(localStorage.getItem('user') || 'null');
        
        if (token && user) {
          // Verify token is still valid
          const isTokenValid = validateToken(token);
          
          if (isTokenValid) {
            // Use setTimeout to break the potential render cycle
            setTimeout(() => {
              redirectBasedOnRole(user);
            }, 0);
            return;
          } else {
            // Token is invalid, clear auth
            logout();
            localStorage.removeItem('token');
            sessionStorage.removeItem('token');
            localStorage.removeItem('user');
          }
        }
        
        // No valid auth found, show login form
        // Show profiles if there are saved ones
        setShowProfiles(savedUsers.length > 0);
        setIsCheckingAuth(false);
        
      } catch (error) {
        console.error('Auth check error:', error);
        logout();
        setIsCheckingAuth(false);
      }
    };

    // Only run once on component mount
    initAuthCheck();
    
    // Cleanup function
    return () => {
      authCheckExecuted.current = false;
      navigationInProgress.current = false;
    };
  }, [redirectBasedOnRole, logout]); // Keep dependencies but we have ref guards

  // Simple token validation
  const validateToken = (token) => {
    if (!token) return false;
    
    try {
      // Simple check: token should have 3 parts (header.payload.signature)
      const parts = token.split('.');
      return parts.length === 3;
    } catch {
      return false;
    }
  };

  // Handle profile selection
  const handleProfileSelect = (profile) => {
    setSelectedProfile(profile);
    setFormData({
      email: profile.email,
      password: '',
      pharmacyId: '',
      rememberMe: true
    });
    setShowProfiles(false);
    setError('');
  };

  // Handle back to profile selection
  const handleBackToProfiles = () => {
    setSelectedProfile(null);
    setFormData({
      email: '',
      password: '',
      pharmacyId: '',
      rememberMe: false
    });
    setError('');
    setShowProfiles(true);
  };

  // Remove saved profile
  const handleRemoveProfile = (email, e) => {
    e.stopPropagation();
    const updatedProfiles = savedProfiles.filter(profile => profile.email !== email);
    setSavedProfiles(updatedProfiles);
    localStorage.setItem('savedProfiles', JSON.stringify(updatedProfiles));
    
    if (updatedProfiles.length === 0) {
      setShowProfiles(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when user starts typing
    if (error) {
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Prevent multiple submissions
    if (loading) return;
    
    setError('');
    setLoading(true);

    try {
      // Clear any existing auth
      logout();

      const loginData = {
        email: formData.email,
        password: formData.password,
        remember_me: formData.rememberMe
      };

      if (showPharmacySelection && formData.pharmacyId) {
        loginData.pharmacyId = formData.pharmacyId;
      }

      const response = await authService.login(loginData);
      const responseData = response?.data || response;

      // Handle pharmacy selection if needed (this is for the old flow)
      if (responseData.tenants && !responseData.status) {
        setPharmacies(responseData.tenants);
        setShowPharmacySelection(true);
        setLoading(false);
        return;
      }

      // Handle multi-pharmacy response
      if (responseData.requiresPharmacySelection) {
        setPharmacies(responseData.pharmacies);
        setShowPharmacySelection(true);
        setLoading(false);
        return;
      }

      // Handle password change requirement
      if (responseData.status === 'MUST_CHANGE_PASSWORD') {
        // Store user info for password change page
        const userInfo = {
          userId: responseData.userId,
          email: responseData.email,
          mustChangePassword: true
        };
        localStorage.setItem('passwordChangeUser', JSON.stringify(userInfo));
        navigate('/change-password', { replace: true });
        setLoading(false);
        return;
      }

      // Handle tenant selection requirement
      if (responseData.status === 'CHOOSE_TENANT' && responseData.tenants && Array.isArray(responseData.tenants)) {
        // Store temp data for tenant selection
        setTenantSelectionData({
          email: formData.email,
          password: formData.password,
          tempToken: responseData.tempToken,
          tenants: responseData.tenants
        });
        setShowTenantSelection(true);
        setLoading(false);
        return;
      }

      // Extract token and user from response
      let token, user;
      
      if (responseData.token && responseData.tenant) {
        // Format: {token: {access, refresh}, tenant: {...}, role: "..."}
        token = responseData.token.access || responseData.token;
        user = {
          id: responseData.tenant.id,
          name: responseData.tenant.name,
          email: formData.email,
          role: responseData.role,
          tenant_id: responseData.tenant.id,
          tenant_name: responseData.tenant.name,
          pharmacyType: responseData.tenant.pharmacyType
        };
      } else if (responseData.data?.token) {
        // Format: {status: "OK", data: {token: {access, refresh}, tenant: {...}, role: "..."}}
        token = responseData.data.token.access || responseData.data.token;
        user = {
          id: responseData.data.tenant?.id,
          name: responseData.data.tenant?.name,
          email: formData.email,
          role: responseData.data.role,
          tenant_id: responseData.data.tenant?.id,
          tenant_name: responseData.data.tenant?.name,
          pharmacyType: responseData.data.tenant?.pharmacyType
        };
      } else if (responseData.user && responseData.token) {
        // Old format: {user: {...}, token: "..."}
        token = responseData.token;
        user = responseData.user;
      } else if (responseData.token && responseData.role) {
        // Minimal response: {token, role} (e.g., SUPER_ADMIN)
        const decoded = (typeof responseData.token === 'string')
          ? decodeJwt(responseData.token)
          : decodeJwt(responseData.token.access || responseData.token);
        user = {
          id: decoded?.user_id || decoded?.id,
          email: decoded?.email,
          role: responseData.role,
          is_super_admin: decoded?.is_super_admin || decoded?.is_superAdmin || decoded?.is_super,
          must_change_password: decoded?.must_change_password,
        };
        token = responseData.token.access || responseData.token;
      } else {
        console.error('Unexpected response format:', responseData);
        throw new Error('Invalid response structure');
      }

      if (!user || !token) {
        throw new Error('Authentication data incomplete');
      }

      // Check if account is inactive (for non-SUPER_ADMIN users)
      if (user.role?.toUpperCase() !== 'SUPER_ADMIN' && user.is_active === false) {
        setError('Your account is inactive. Please contact administrator.');
        setLoading(false);
        return;
      }

      // Handle saved profiles
      if (formData.rememberMe) {
        const profileExists = savedProfiles.some(p => p.email === user.email);
        
        if (!profileExists) {
          const newProfile = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            avatar_color: generateAvatarColor(user.email),
            last_login: new Date().toISOString()
          };
          
          const updatedProfiles = [...savedProfiles, newProfile];
          setSavedProfiles(updatedProfiles);
          localStorage.setItem('savedProfiles', JSON.stringify(updatedProfiles));
        }
      } else {
        // Remove from saved profiles if unchecked
        const updatedProfiles = savedProfiles.filter(p => p.email !== user.email);
        setSavedProfiles(updatedProfiles);
        localStorage.setItem('savedProfiles', JSON.stringify(updatedProfiles));
      }

      // Ensure business_type is set (some components expect `business_type` === 'RETAIL')
      try {
        const derivedBusinessType = (
          user.pharmacyType || user.pharmacy_type || user.business_type || responseData?.tenant?.pharmacyType || responseData?.data?.tenant?.pharmacyType || ''
        ).toString().toUpperCase();
        if (derivedBusinessType) {
          user.business_type = derivedBusinessType;
        }
      } catch (e) {
        console.warn('Failed to derive business_type:', e);
      }

      // Set auth state
      await setAuth(token, user);
      
      // Store auth data
      if (formData.rememberMe) {
        localStorage.setItem('token', token);
        localStorage.setItem('remember_me', 'true');
      } else {
        sessionStorage.setItem('token', token);
        localStorage.removeItem('remember_me');
      }
      
      localStorage.setItem('user', JSON.stringify(user));
      
      if (user.tenant_id) {
        localStorage.setItem('tenant_id', user.tenant_id);
      }
      
      // Reset navigation flag before redirect
      navigationInProgress.current = false;
      
      // Redirect based on role
      redirectBasedOnRole(user);
      
    } catch (err) {
      console.error('Login error:', err);
      
      let errorMessage = 'Login failed. Please check your credentials and try again.';
      
      if (err.response) {
        const responseData = err.response.data;
        
        // Check for inactive account with upgrade option
        if (responseData?.can_upgrade && responseData?.is_active === false) {
          setUpgradeModal({
            isOpen: true,
            tenantName: responseData.tenant_name || 'Your Pharmacy',
            tenantId: responseData.tenant_id || ''
          });
          setLoading(false);
          return;
        }
        
        if (err.response.status === 401) {
          errorMessage = 'Invalid email or password. Please try again.';
        } else if (err.response.status === 403) {
          errorMessage = responseData?.error || 'Your account is inactive. Please contact administrator.';
        } else {
          errorMessage = responseData?.message || 
                        responseData?.error || 
                        `Server error (${err.response.status})`;
        }
      } else if (err.request) {
        errorMessage = 'No response from server. Please check your internet connection.';
      } else if (err.message) {
        if (err.message.includes('Network Error')) {
          errorMessage = 'Network error. Please check your connection.';
        } else {
          errorMessage = err.message;
        }
      }
      
      setError(errorMessage);
      
      // Clear auth on error
      logout();
      localStorage.removeItem('token');
      sessionStorage.removeItem('token');
      localStorage.removeItem('user');
    } finally {
      setLoading(false);
    }
  };

  const handleTenantSelect = async (tenant) => {
    // Prevent multiple selections
    if (loading) return;
    
    // If no tenant selected yet, just select it and return
    if (!selectedTenant || selectedTenant.id !== tenant.id) {
      setSelectedTenant(tenant);
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      // Use the temp token provided by backend for tenant confirmation
      const tempToken = tenantSelectionData.tempToken?.access;
      
      if (!tempToken) {
        throw new Error('No temporary token available. Please log in again.');
      }

      // Call tenant confirmation endpoint with temp token
      const response = await authService.confirmTenantSelection(
        tenantSelectionData.email,
        tenant.id,
        tempToken
      );
      
      const responseData = response?.data || response;

      // Check if backend is asking for tenant selection again (shouldn't happen)
      if (responseData.status === 'CHOOSE_TENANT') {
        console.error('Backend returned CHOOSE_TENANT again - this should not happen');
        throw new Error('Tenant selection failed. Please try logging in again.');
      }

      // Extract token and user from response
      let token, user;
      
      // Try different response formats
      if (responseData.data?.token && responseData.data?.tenant) {
        token = responseData.data.token.access || responseData.data.token;
        user = {
          id: responseData.data.tenant.id,
          name: responseData.data.tenant.name,
          email: tenantSelectionData.email,
          role: responseData.data.role,
          tenant_id: responseData.data.tenant.id,
          tenant_name: responseData.data.tenant.name,
          pharmacyType: responseData.data.tenant.pharmacyType
        };
      } else if (responseData.token && responseData.tenant) {
        // Format: { token, tenant }
        token = responseData.token.access || responseData.token;
        user = {
          id: responseData.tenant.id,
          name: responseData.tenant.name,
          email: tenantSelectionData.email,
          role: responseData.role,
          tenant_id: responseData.tenant.id,
          tenant_name: responseData.tenant.name,
          pharmacyType: responseData.tenant.pharmacyType
        };
      } else if (responseData.token && responseData.user) {
        // Format: { token, user }
        token = responseData.token.access || responseData.token;
        user = responseData.user;
      } else if (responseData.token && responseData.role) {
        // Format: { token, role } (fallback)
        token = responseData.token.access || responseData.token;
        user = {
          id: tenant.id,
          name: tenant.name,
          email: tenantSelectionData.email,
          role: responseData.role || tenant.role,
          tenant_id: tenant.id,
          tenant_name: tenant.name,
          pharmacyType: tenant.pharmacyType
        };
      } else {
        console.error('Unknown response format:', responseData);
        throw new Error('Invalid response from server. Please contact support.');
      }

      if (!user || !token) {
        throw new Error('Failed to extract user or token from response');
      }

      // Save profile if remember me is checked
      if (formData.rememberMe) {
        const profileExists = savedProfiles.some(p => p.email === user.email);
        
        if (!profileExists) {
          const newProfile = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            avatar_color: generateAvatarColor(user.email),
            last_login: new Date().toISOString()
          };
          
          const updatedProfiles = [...savedProfiles, newProfile];
          setSavedProfiles(updatedProfiles);
          localStorage.setItem('savedProfiles', JSON.stringify(updatedProfiles));
        }
      }

      // Ensure business_type is set (some components expect `business_type` === 'RETAIL')
      try {
        const derivedBusinessType = (
          user.pharmacyType || user.pharmacy_type || user.business_type || tenant?.pharmacyType || responseData?.data?.tenant?.pharmacyType || ''
        ).toString().toUpperCase();
        if (derivedBusinessType) {
          user.business_type = derivedBusinessType;
        }
      } catch (e) {
        console.warn('Failed to derive business_type:', e);
      }
      await setAuth(token, user);
      
      // Store auth data in localStorage/sessionStorage for persistence
      if (formData.rememberMe) {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('remember_me', 'true');
      } else {
        sessionStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.removeItem('remember_me');
      }
      
      if (user.tenant_id) {
        localStorage.setItem('tenant_id', user.tenant_id);
            }

      // Clear tenant selection UI
      setShowTenantSelection(false);
      setTenantSelectionData(null);
      setSelectedTenant(null);
      
      // Reset navigation flag before redirect
      navigationInProgress.current = false;
      // Redirect based on role
      redirectBasedOnRole(user);      
    } catch (err) {
      console.error('Tenant selection error:', err);
      let errorMessage = 'Failed to select tenant. Please try again.';
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      
      // Don't clear auth completely, just reset tenant selection
      setShowTenantSelection(false);
      setTenantSelectionData(null);
      setSelectedTenant(null);
    } finally {
      setLoading(false);
    }
  };

  const handleBackToTenantSelection = () => {
    setShowTenantSelection(false);
    setTenantSelectionData(null);
    setSelectedTenant(null);
    setFormData(prev => ({ ...prev, pharmacyId: '' }));
  };

  const handleBackToLogin = () => {
    setShowPharmacySelection(false);
    setPharmacies([]);
    setFormData(prev => ({ ...prev, pharmacyId: '' }));
  };

  // Helper function to generate avatar color
  const generateAvatarColor = (email) => {
    const colors = [
      'bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-purple-500',
      'bg-pink-500', 'bg-indigo-500', 'bg-yellow-500', 'bg-teal-500'
    ];
    const hash = email.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  };

  // Get role icon based on role
  const getRoleIcon = (role) => {
    switch(role?.toUpperCase()) {
      case 'SUPER_ADMIN':
        return <Settings className="w-4 h-4" />;
      case 'OWNER':
        return <Home className="w-4 h-4" />;
      case 'ACCOUNTANT':
        return <BarChart3 className="w-4 h-4" />;
      case 'CASHIER':
        return <Receipt className="w-4 h-4" />;
      case 'STORE_KEEPER':
        return <Package className="w-4 h-4" />;
      case 'PHARMACIST':
        return <FlaskConical className="w-4 h-4" />;
      default:
        return <User className="w-4 h-4" />;
    }
  };

  // Get role display name
  const getRoleDisplayName = (role) => {
    switch(role?.toUpperCase()) {
      case 'SUPER_ADMIN':
        return 'Super Admin';
      case 'OWNER':
        return 'Owner';
      case 'ACCOUNTANT':
        return 'Accountant';
      case 'CASHIER':
        return 'Cashier';
      case 'STORE_KEEPER':
        return 'Store Keeper';
      case 'PHARMACIST':
        return 'Pharmacist';
      default:
        return role?.replace('_', ' ') || 'User';
    }
  };

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="text-center space-y-4">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto"></div>
            <Pill className="w-8 h-8 text-primary absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Checking Authentication</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Verifying your session...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <UpgradeModal
        isOpen={upgradeModal.isOpen}
        onClose={() => setUpgradeModal({ isOpen: false, tenantName: '', tenantId: '' })}
        tenantName={upgradeModal.tenantName}
        tenantId={upgradeModal.tenantId}
      />
      
      <div className="min-h-screen flex flex-col md:flex-row bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        {/* Left Panel - Brand & Features */}
        <div className="md:w-1/2 p-8 md:p-12 lg:p-16 flex flex-col justify-center">
          <div className="max-w-lg mx-auto w-full">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Pill className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">PharmaCare</h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">Management System</p>
              </div>
            </div>

            <div className="mb-12">
              <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
                Secure Pharmacy Management
                <span className="block text-primary">Made Simple</span>
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
                Streamline your pharmacy operations with our comprehensive management platform.
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                  <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">Real-time Inventory</h3>
                  <p className="text-gray-600 dark:text-gray-400">Track stock levels and expiration dates instantly</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <Shield className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">HIPAA Compliant</h3>
                  <p className="text-gray-600 dark:text-gray-400">Enterprise-grade security for patient data</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                  <Building className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">Multi-Branch Support</h3>
                  <p className="text-gray-600 dark:text-gray-400">Manage multiple pharmacy locations seamlessly</p>
                </div>
              </div>
            </div>

            {/* Role-based dashboard preview */}
            <div className="mt-12 p-6 bg-white/50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Role-Based Dashboards</h3>
              <div className="grid grid-cols-2 gap-3">
                {['OWNER', 'PHARMACIST', 'CASHIER', 'ACCOUNTANT'].map((role) => (
                  <div key={role} className="flex items-center gap-2 p-2 bg-white/80 dark:bg-gray-800/80 rounded-lg">
                    <div className="p-1.5 bg-primary/10 rounded-md">
                      {getRoleIcon(role)}
                    </div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {getRoleDisplayName(role)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel - Login Form */}
        <div className="md:w-1/2 flex items-center justify-center p-8">
          <div className="w-full max-w-md">
            <Card className="border-0 shadow-xl rounded-2xl overflow-hidden backdrop-blur-sm bg-white/95 dark:bg-gray-800/95">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-blue-500 to-indigo-500"></div>
              
              <CardHeader className="pb-6">
                <div className="flex items-center justify-between mb-2">
                  {(showPharmacySelection || showTenantSelection || selectedProfile || showProfiles) ? (
                    <button
                      onClick={showTenantSelection ? handleBackToTenantSelection : selectedProfile ? handleBackToProfiles : showProfiles ? () => setShowProfiles(false) : handleBackToLogin}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={loading}
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                  ) : (
                    <div className="w-10"></div>
                  )}
                  <div className="text-center">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 rounded-xl mb-3">
                      {showPharmacySelection ? (
                        <Building className="w-6 h-6 text-primary" />
                      ) : showTenantSelection ? (
                        <Building className="w-6 h-6 text-primary" />
                      ) : selectedProfile || showProfiles ? (
                        <User className="w-6 h-6 text-primary" />
                      ) : (
                        <Lock className="w-6 h-6 text-primary" />
                      )}
                    </div>
                    <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">
                      {showPharmacySelection ? 'Select Pharmacy' : 
                       showTenantSelection ? 'Select Pharmacy' :
                       showProfiles ? 'Select Profile' : 
                       selectedProfile ? `Welcome, ${selectedProfile.name}` : 
                       'Welcome Back'}
                    </CardTitle>
                    <CardDescription className="text-gray-600 dark:text-gray-400 mt-2">
                      {showPharmacySelection 
                        ? 'Choose a pharmacy to continue'
                        : showTenantSelection
                        ? 'Choose a pharmacy to access'
                        : showProfiles
                        ? 'Choose a saved profile or sign in manually'
                        : selectedProfile
                        ? 'Enter your password to continue'
                        : 'Sign in to access your dashboard'
                      }
                    </CardDescription>
                  </div>
                  <div className="w-10"></div>
                </div>
              </CardHeader>

              <CardContent>
                {/* Show saved profiles */}
                {showProfiles && savedProfiles.length > 0 && (
                  <div className="space-y-3 mb-6">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      Select a saved profile to sign in quickly:
                    </p>
                    {savedProfiles.map((profile) => (
                      <div
                        key={profile.email}
                        onClick={() => !loading && handleProfileSelect(profile)}
                        className={`flex items-center p-4 border border-gray-200 dark:border-gray-700 rounded-lg transition-colors group ${
                          loading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer'
                        }`}
                      >
                        <div className={`${profile.avatar_color} w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold mr-4`}>
                          {profile.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium text-gray-900 dark:text-white">{profile.name}</h3>
                            <span className="px-2 py-0.5 text-xs bg-primary/10 text-primary rounded-full">
                              {getRoleDisplayName(profile.role)}
                            </span>
                          </div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">{profile.email}</p>
                          <p className="text-xs text-gray-400 dark:text-gray-400 mt-1">
                            Last login: {profile.last_login ? new Date(profile.last_login).toLocaleDateString() : 'Never'}
                          </p>
                        </div>
                        <button
                          onClick={(e) => !loading && handleRemoveProfile(profile.email, e)}
                          className={`p-2 rounded-full transition-opacity ${
                            loading ? 'cursor-not-allowed opacity-30' : 'hover:bg-gray-200 dark:hover:bg-gray-600 opacity-0 group-hover:opacity-100'
                          }`}
                          title="Remove profile"
                          disabled={loading}
                        >
                          <LogOut className="w-4 h-4 text-gray-500" />
                        </button>
                      </div>
                    ))}
                    
                    <div className="pt-4">
                      <button
                        onClick={() => !loading && setShowProfiles(false)}
                        className={`w-full p-3 border-2 border-dashed rounded-lg transition-colors ${
                          loading 
                            ? 'border-gray-200 dark:border-gray-700 text-gray-400 cursor-not-allowed' 
                            : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                        }`}
                        disabled={loading}
                      >
                        <div className="flex items-center justify-center gap-2">
                          <Key className="w-4 h-4" />
                          Sign in with different account
                        </div>
                      </button>
                    </div>
                  </div>
                )}

                {/* Login Form */}
                {!showProfiles && !showTenantSelection && (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {error && (
                      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 animate-in fade-in duration-300">
                        <div className="flex items-center gap-2">
                          <div className="flex-shrink-0">
                            <div className="w-5 h-5 bg-red-100 dark:bg-red-800 rounded-full flex items-center justify-center">
                              <span className="text-red-600 dark:text-red-300 text-sm">!</span>
                            </div>
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-red-800 dark:text-red-300">{error}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {!showPharmacySelection ? (
                      <>
                        <div className="space-y-4">
                          {selectedProfile ? (
                            <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-700">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center">
                                  <div className={`${selectedProfile.avatar_color} w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold mr-3`}>
                                    {selectedProfile.name.charAt(0).toUpperCase()}
                                  </div>
                                  <div>
                                    <h3 className="font-medium text-gray-900 dark:text-white">{selectedProfile.name}</h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">{selectedProfile.email}</p>
                                  </div>
                                </div>
                                <span className="px-2 py-1 text-xs bg-primary/10 text-primary rounded-full">
                                  {getRoleDisplayName(selectedProfile.role)}
                                </span>
                              </div>
                            </div>
                          ) : (
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                <div className="flex items-center gap-2">
                                  <Mail className="w-4 h-4" />
                                  Email Address
                                </div>
                              </label>
                              <div className="relative">
                                <Input
                                  type="email"
                                  name="email"
                                  value={formData.email}
                                  onChange={handleChange}
                                  placeholder="name@pharmacy.com"
                                  required
                                  className="pl-10 h-12 rounded-lg border-gray-300 dark:border-gray-600 focus:border-primary focus:ring-primary focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                  disabled={loading}
                                  autoComplete="email"
                                />
                                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                              </div>
                            </div>
                          )}

                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              <div className="flex items-center gap-2">
                                <Lock className="w-4 h-4" />
                                Password
                              </div>
                            </label>
                            <div className="relative">
                              <Input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="••••••••"
                                required
                                className="pl-10 pr-10 h-12 rounded-lg border-gray-300 dark:border-gray-600 focus:border-primary focus:ring-primary focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={loading}
                                autoComplete="current-password"
                              />
                              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                              <button
                                type="button"
                                onClick={() => !loading && setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={loading}
                              >
                                {showPassword ? (
                                  <EyeOff className="w-5 h-5" />
                                ) : (
                                  <Eye className="w-5 h-5" />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <label className={`flex items-center ${loading || selectedProfile ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
                            <div className="relative">
                              <input
                                type="checkbox"
                                id="remember"
                                name="rememberMe"
                                checked={formData.rememberMe}
                                onChange={handleChange}
                                className="sr-only"
                                disabled={loading || selectedProfile}
                              />
                              <div className={`w-5 h-5 border rounded-md flex items-center justify-center transition-colors ${
                                formData.rememberMe 
                                  ? 'bg-primary border-primary' 
                                  : 'border-gray-300 dark:border-gray-600'
                              } ${(loading || selectedProfile) ? 'opacity-50 cursor-not-allowed' : ''}`}>
                                {formData.rememberMe && (
                                  <svg 
                                    className="w-3 h-3 text-white" 
                                    fill="none" 
                                    viewBox="0 0 24 24" 
                                    stroke="currentColor"
                                  >
                                    <path 
                                      strokeLinecap="round" 
                                      strokeLinejoin="round" 
                                      strokeWidth="3" 
                                      d="M5 13l4 4L19 7" 
                                    />
                                  </svg>
                                )}
                              </div>
                            </div>
                            <span className={`ml-2 text-sm ${(loading || selectedProfile) ? 'text-gray-400' : 'text-gray-600 dark:text-gray-400'}`}>
                              Remember me
                            </span>
                          </label>
                          <Link
                            to="/forgot-password"
                            className={`text-sm font-medium transition-colors ${
                              loading 
                                ? 'text-gray-400 cursor-not-allowed' 
                                : 'text-primary hover:text-primary-dark'
                            }`}
                            onClick={(e) => loading && e.preventDefault()}
                          >
                            Forgot password?
                          </Link>
                        </div>

                        {selectedProfile && (
                          <button
                            type="button"
                            onClick={handleBackToProfiles}
                            className="w-full p-3 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={loading}
                          >
                            ← Sign in with different account
                          </button>
                        )}
                      </>
                    ) : (
                      <>
                        <div className="text-center mb-6">
                          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
                            <Building className="w-8 h-8 text-primary" />
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            You have access to multiple pharmacies. Select one to continue to your dashboard.
                          </p>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Pharmacy Location
                          </label>
                          <Select 
                            value={formData.pharmacyId} 
                            onValueChange={(value) => setFormData(prev => ({ ...prev, pharmacyId: value }))}
                            disabled={loading}
                          >
                            <SelectTrigger className="w-full h-12 rounded-lg border-gray-300 dark:border-gray-600 focus:border-primary focus:ring-primary focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed">
                              <SelectValue placeholder="Select a pharmacy" />
                            </SelectTrigger>
                            <SelectContent className="rounded-lg">
                              {pharmacies.map((pharmacy) => (
                                <SelectItem key={pharmacy.id} value={pharmacy.id} className="py-3">
                                  <div className="flex flex-col">
                                    <div className="flex items-center justify-between">
                                      <span className="font-medium text-gray-900 dark:text-white">{pharmacy.name}</span>
                                      <span className="px-2 py-0.5 text-xs bg-primary/10 text-primary rounded-full">
                                        {getRoleDisplayName(pharmacy.role)}
                                      </span>
                                    </div>
                                    {pharmacy.address && (
                                      <span className="text-xs text-gray-500 dark:text-gray-400 truncate">{pharmacy.address}</span>
                                    )}
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleBackToLogin}
                          className="w-full h-12 rounded-lg border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                          disabled={loading}
                        >
                          <ChevronLeft className="w-4 h-4 mr-2" />
                          Back to Login
                        </Button>
                      </>
                    )}

                    {!showTenantSelection && (
                      <Button
                        type="submit"
                        className="w-full h-12 text-lg font-semibold rounded-lg bg-green-600 hover:bg-green-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={loading || (showPharmacySelection && !formData.pharmacyId)}
                      >
                        {loading ? (
                          <div className="flex items-center justify-center">
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                            {showPharmacySelection ? 'Accessing...' : 
                             selectedProfile ? 'Signing in...' : 
                             'Signing in...'}
                          </div>
                        ) : (
                          showPharmacySelection ? 'Continue to Dashboard' : 
                          selectedProfile ? 'Sign In' : 
                          'Sign In'
                        )}
                      </Button>
                    )}

                    {!showPharmacySelection && !showTenantSelection && !selectedProfile && !showProfiles && (
                      <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
                        <p className="text-center text-sm text-gray-600 dark:text-gray-400">
                          Don't have an account?{' '}
                          <Link
                            to="/register"
                            className="font-semibold text-primary hover:text-primary-dark transition-colors"
                          >
                            Get started
                          </Link>
                        </p>
                      </div>
                    )}
                  </form>
                )}

                {/* Tenant Selection UI */}
                {showTenantSelection && tenantSelectionData && (
                  <div className="space-y-6">
                    <div className="text-center mb-6">
                      <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
                        <Building className="w-8 h-8 text-primary" />
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        You have access to multiple pharmacies. Select one to continue.
                      </p>
                    </div>

                    {error && (
                      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                        <p className="text-sm font-medium text-red-800 dark:text-red-300">{error}</p>
                      </div>
                    )}

                    <div className="space-y-3">
                      {tenantSelectionData.tenants.map((tenant) => (
                        <button
                          key={tenant.id}
                          onClick={() => handleTenantSelect(tenant)}
                          className={`w-full p-4 rounded-lg border-2 transition-all duration-200 text-left ${
                            selectedTenant?.id === tenant.id
                              ? 'border-primary bg-primary/5 dark:bg-primary/10 ring-2 ring-primary/20'
                              : 'border-gray-200 dark:border-gray-700 hover:border-primary/50 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                          } disabled:opacity-50 disabled:cursor-not-allowed`}
                          disabled={loading}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="font-semibold text-gray-900 dark:text-white">
                                {tenant.name}
                              </h3>
                              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                Role: <span className="font-medium text-primary">{getRoleDisplayName(tenant.role)}</span>
                              </p>
                            </div>
                            {selectedTenant?.id === tenant.id && (
                              <CheckCircle2 className="w-6 h-6 text-primary" />
                            )}
                          </div>
                        </button>
                      ))}
                    </div>

                    {/* Continue button - only shown when a tenant is selected */}
                    {selectedTenant && (
                      <Button
                        type="button"
                        onClick={() => handleTenantSelect(selectedTenant)}
                        className="w-full h-12 text-lg font-semibold rounded-lg bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed mt-4"
                        disabled={loading}
                      >
                        {loading ? (
                          <div className="flex items-center justify-center">
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                            Accessing Dashboard...
                          </div>
                        ) : (
                          'Continue to Dashboard'
                        )}
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleBackToTenantSelection}
                      className="w-full h-12 rounded-lg border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                      disabled={loading}
                    >
                      <ChevronLeft className="w-4 h-4 mr-2" />
                      Back to Login
                    </Button>
                  </div>
                )}

                {!showProfiles && !showPharmacySelection && !showTenantSelection && !selectedProfile && (
                  <div className="mt-8 text-center">
                    <div className="flex items-center justify-center gap-2 mb-4">
                      <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700"></div>
                      <span className="text-xs text-gray-500 dark:text-gray-400 px-2">Trusted by 500+ pharmacies</span>
                      <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700"></div>
                    </div>
                    <div className="flex items-center justify-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                      <span>HIPAA Compliant</span>
                      <span>•</span>
                      <span>GDPR Ready</span>
                      <span>•</span>
                      <span>256-bit SSL</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
};