import { useState, useEffect, useCallback } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Checkbox } from '../../../components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '../../../components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Badge } from '../../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { Switch } from '../../../components/ui/switch';
import {
  Settings,
  Bell,
  Lock,
  Building,
  Mail,
  Save,
  Plus,
  Users,
  Copy,
  Eye,
  EyeOff,
  UserPlus,
  Pencil,
  Trash2,
  Shield,
  AlertTriangle,
  Phone,
  RefreshCw,
  Loader2,
  CheckCircle2,
  XCircle,
  Calendar,
  MapPin,
  CreditCard,
  Globe
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../../hooks/useAuth';
import { ownerService } from '../../../services/owner.service';
import { useNavigate } from 'react-router-dom';
import { countryService } from '../../../services/country.service';

export const SettingsPage = () => {
  const { user, tenantId, setAuth, switchTenant } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('pharmacy');
  const [settingsOverview, setSettingsOverview] = useState(null);
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [tenantUsers, setTenantUsers] = useState([]);
  const [showCreateTenant, setShowCreateTenant] = useState(false);
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [editingTenantUser, setEditingTenantUser] = useState(null);
  const [userToDelete, setUserToDelete] = useState(null);
  const [savingTenantUser, setSavingTenantUser] = useState(false);
  const [deletingTenantUser, setDeletingTenantUser] = useState(false);
  const [updatingTenantUserStatus, setUpdatingTenantUserStatus] = useState({});
  const [showPassword, setShowPassword] = useState({});
  const [newUserCredentials, setNewUserCredentials] = useState(null);
  
  const [loading, setLoading] = useState({
    overview: false,
    users: false,
    createTenant: false,
    createUser: false,
    pharmacySettings: false,
    notificationSettings: false
  });

  const [newTenant, setNewTenant] = useState({
    name: '',
    address: '',
    phone: '',
    email: '',
    licenseNumber: '',
    countryCode: 'RW',
    currency: 'RWF',
    country: 'Rwanda'
  });

  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'CASHIER',
    department: 'RETAIL'
  });

  const [editedUser, setEditedUser] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'CASHIER',
    department: 'RETAIL'
  });

  const [pharmacySettings, setPharmacySettings] = useState({
    name: '',
    address: '',
    phone: '',
    email: '',
    taxRate: '',
    currency: 'RWF',
    licenseNumber: '',
    countryCode: 'RW',
    country: ''
  });

  const [countries, setCountries] = useState(countryService.getDefaultCountries());

  const [notificationSettings, setNotificationSettings] = useState({
    lowStockAlerts: false,
    expiryAlerts: false,
    salesReports: false,
    emailNotifications: false,
    pushNotifications: true,
    smsAlerts: false
  });

  const [securitySettings, setSecuritySettings] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [saveStatus, setSaveStatus] = useState({
    pharmacy: false,
    notifications: false,
    password: false
  });

  // Load settings overview on component mount
  useEffect(() => {
    loadSettingsOverview();
  }, []);

  // Load countries using the same flow as registration
  useEffect(() => {
    let isMounted = true;

    const loadCountries = async () => {
      try {
        const countriesList = await countryService.getCountries();
        if (isMounted && Array.isArray(countriesList) && countriesList.length > 0) {
          setCountries(countriesList);
        }
      } catch (error) {
        console.error('Failed to load countries:', error);
      }
    };

    loadCountries();
    return () => {
      isMounted = false;
    };
  }, []);

  const normalizeCountryCurrency = useCallback((countryValue, currencyValue) => {
    const sourceCountries = Array.isArray(countries) && countries.length > 0
      ? countries
      : countryService.getDefaultCountries();

    const countryText = String(countryValue || '').trim();
    const countryUpper = countryText.toUpperCase();

    let matchedCountry = sourceCountries.find((c) => c.isoCode === countryUpper);

    if (!matchedCountry && countryText) {
      matchedCountry = sourceCountries.find((c) => c.name.toLowerCase() === countryText.toLowerCase());
    }

    if (!matchedCountry && currencyValue) {
      matchedCountry = sourceCountries.find(
        (c) => String(c.currency || '').toUpperCase() === String(currencyValue).toUpperCase()
      );
    }

    return {
      countryCode: matchedCountry?.isoCode || (countryUpper.length === 2 ? countryUpper : 'RW'),
      country: matchedCountry?.name || countryText || 'Rwanda',
      currency: String(currencyValue || '').toUpperCase() || matchedCountry?.currency || 'RWF'
    };
  }, [countries]);

  // Load users when tenant is selected
  useEffect(() => {
    if (selectedTenant?.id && settingsOverview?.users?.results) {
      const users = settingsOverview.users.results.map(user => ({
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone || user.phone_number || '',
        role: user.role,
        department:
          user.department ||
          user.department_type ||
          user.departmentType ||
          user.pharmacyType ||
          'RETAIL',
        isActive: user.isActive ?? user.is_active ?? false,
        mustChangePassword: user.mustChangePassword ?? user.must_change_password,
        createdAt: user.createdAt || user.created_at
      }));
      setTenantUsers(users);
    }
  }, [selectedTenant, settingsOverview]);

  const loadSettingsOverview = async () => {
    setLoading(prev => ({ ...prev, overview: true }));
    try {
      const response = await ownerService.getSettingsConsolidated();
      setSettingsOverview(response);
    } catch (error) {
      console.error('Failed to load settings overview:', error);
      toast.error('Failed to load settings');
    } finally {
      setLoading(prev => ({ ...prev, overview: false }));
    }
  };

const handleTenantSelect = async (tenant) => {
  const targetTenantId = tenant.tenantId || tenant.id;
  
  // If selecting a different tenant, switch to it
  if (String(targetTenantId) !== String(tenantId)) {
    try {
      const response = await ownerService.switchTenant({ tenantId: targetTenantId });
      const responseData = response?.data || response || {};
      const payload = responseData?.data || responseData;

      const switchedTenant = payload?.tenant || tenant;
      const switchedTenantId = switchedTenant?.id || targetTenantId;
      const switchedTenantName = switchedTenant?.name || tenant.tenantName || tenant.name;
      const switchedCurrency = switchedTenant?.currency || tenant.currency || 'RWF';
      const accessToken = payload?.token?.access;

      const updatedUser = {
        ...(user || {}),
        tenant_id: switchedTenantId,
        tenant_name: switchedTenantName,
        currency: switchedCurrency
      };

      if (accessToken) {
        await setAuth(accessToken, updatedUser, switchedCurrency);
      }

      switchTenant(switchedTenantId, switchedTenantName, switchedCurrency);
      toast.success(`Switched to ${switchedTenantName}`);
      navigate(0);
    } catch (error) {
      console.error('Failed to switch tenant:', error);
      toast.error('Failed to switch pharmacy');
    }
  }

  // FIX: Get licenseNumber and taxRate from the selectedPharmacy in settingsOverview
  const selectedPharmacyData = settingsOverview?.pharmacy?.selectedPharmacy;
  const licenseNumber = tenant.licenseNumber || selectedPharmacyData?.licenseNumber || '';
  const taxRate = tenant.taxRate || selectedPharmacyData?.taxRate || '';

  setSelectedTenant({
    id: targetTenantId,
    name: tenant.tenantName || tenant.name,
    email: tenant.email,
    phone: tenant.phone,
    address: tenant.address,
    currency: normalizeCountryCurrency(tenant.country, tenant.currency).currency,
    country: normalizeCountryCurrency(tenant.country, tenant.currency).country,
    countryCode: normalizeCountryCurrency(tenant.country, tenant.currency).countryCode,
    licenseNumber: licenseNumber,
    taxRate: taxRate,
    isActive: tenant.isActive !== false
  });

  setPharmacySettings({
    name: tenant.tenantName || tenant.name || '',
    address: tenant.address || '',
    phone: tenant.phone || '',
    email: tenant.email || '',
    taxRate: taxRate, // Use the fixed taxRate
    currency: normalizeCountryCurrency(tenant.country, tenant.currency).currency,
    licenseNumber: licenseNumber, // Use the fixed licenseNumber
    countryCode: normalizeCountryCurrency(tenant.country, tenant.currency).countryCode,
    country: normalizeCountryCurrency(tenant.country, tenant.currency).country
  });
};

  // Keep selected tenant in sync with tenant switch in header
 // Keep selected tenant in sync with tenant switch in header
useEffect(() => {
  const pharmacies = settingsOverview?.pharmacy?.pharmacies;
  const selectedPharmacy = settingsOverview?.pharmacy?.selectedPharmacy;
  
  if (!Array.isArray(pharmacies) || pharmacies.length === 0) return;

  const matchedByAuthTenant = pharmacies.find(
    (tenant) => String(tenant.tenantId || tenant.id) === String(tenantId || '')
  );

  const targetTenant = matchedByAuthTenant || selectedPharmacy || pharmacies[0];
  if (!targetTenant) return;

  const targetTenantId = targetTenant.tenantId || targetTenant.id;
  if (String(selectedTenant?.id || '') !== String(targetTenantId || '')) {
    // FIX: Use selectedPharmacy data if available
    if (selectedPharmacy && String(selectedPharmacy.id) === String(targetTenantId)) {
      handleTenantSelect(selectedPharmacy);
    } else {
      handleTenantSelect(targetTenant);
    }
  }
}, [settingsOverview, tenantId]);

  const handleCreateTenant = async (e) => {
    e.preventDefault();
    setLoading(prev => ({ ...prev, createTenant: true }));
    try {
      if (!user?.id) {
        toast.error('User not authenticated');
        return;
      }
      const response = await ownerService.createPharmacy({
        name: newTenant.name,
        address: newTenant.address,
        phone: newTenant.phone,
        licenseNumber: newTenant.licenseNumber,
        email: newTenant.email,
        currency: newTenant.currency,
        country: newTenant.country,
        owner_id: user.id,
        departments: [
          { type: 'WHOLESALE', name: 'Main Warehouse', is_default: true },
          { type: 'RETAIL', name: 'Branch Store', is_default: true }
        ],
        create_default_departments: true
      });

      if (response.data || response) {
        toast.success('Pharmacy created successfully');
        setNewTenant({
          name: '',
          address: '',
          licenseNumber: '',
          phone: '',
          email: '',
          countryCode: 'RW',
          currency: 'RWF',
          country: 'Rwanda'
        });
        setShowCreateTenant(false);
        await loadSettingsOverview(); // Refresh overview
      }
    } catch (error) {
      console.error('Failed to create pharmacy:', error.response.data);
      toast.error(error.response.data.detail || error.message || error.response.data.error || 'Failed to create pharmacy');
    } finally {
      setLoading(prev => ({ ...prev, createTenant: false }));
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!selectedTenant) {
      toast.error('Please select a pharmacy first');
      return;
    }
    
    setLoading(prev => ({ ...prev, createUser: true }));
    try {
      const response = await ownerService.createUser({
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        phone: newUser.phone,
        department: newUser.department,
        department_type: newUser.department,
        pharmacyType: newUser.department,
        tenantId: selectedTenant.id
      });
      
      // Handle response structure: { data: {...}, temporaryPassword: "..." }
      if (response) {
        const credentials = {
          email: response.data?.email || response.email,
          temporaryPassword: response.temporaryPassword || response.data?.temporaryPassword
        };

        setNewUserCredentials(credentials);
        toast.success('User created successfully');
        setNewUser({ name: '', email: '', phone: '', role: 'CASHIER', department: 'RETAIL' });
        setShowCreateUser(false);
        await loadSettingsOverview(); // Refresh overview
      }
    } catch (error) {
      console.error('Error creating user:', error);
      toast.error(error.response?.data?.error || 'Failed to create user');
    } finally {
      setLoading(prev => ({ ...prev, createUser: false }));
    }
  };

  const handleEditTenantUser = (tenantUser) => {
    setEditingTenantUser(tenantUser);
    setEditedUser({
      name: tenantUser.name || '',
      email: tenantUser.email || '',
      phone: tenantUser.phone || '',
      role: tenantUser.role || 'CASHIER',
      department: tenantUser.department === 'WHOLESALE' ? 'WHOLESALE' : 'RETAIL'
    });
  };

  const handleUpdateTenantUser = async (e) => {
    e.preventDefault();
    if (!editingTenantUser || !selectedTenant?.id) return;

    setSavingTenantUser(true);
    try {
      await ownerService.updateUser(editingTenantUser.id, {
        ...editedUser,
        department_type: editedUser.department,
        pharmacyType: editedUser.department,
        tenantId: selectedTenant.id
      });
      toast.success('User updated successfully');
      setEditingTenantUser(null);
      await loadSettingsOverview();
    } catch (error) {
      console.error('Failed to update user:', error);
      toast.error(error.response?.data?.error || error.response?.data?.detail || 'Failed to update user');
    } finally {
      setSavingTenantUser(false);
    }
  };

  const handleDeleteTenantUser = async () => {
    if (!userToDelete) return;

    setDeletingTenantUser(true);
    try {
      await ownerService.deleteUser(userToDelete.id);
      toast.success('User deleted successfully');
      setUserToDelete(null);
      await loadSettingsOverview();
    } catch (error) {
      console.error('Failed to delete user:', error);
      toast.error(error.response?.data?.error || error.response?.data?.detail || 'Failed to delete user');
    } finally {
      setDeletingTenantUser(false);
    }
  };

  const handleTenantUserStatusChange = async (tenantUser, isActive) => {
    setUpdatingTenantUserStatus((current) => ({ ...current, [tenantUser.id]: true }));
    try {
      await ownerService.updateUser(tenantUser.id, { is_active: isActive });
      setTenantUsers((currentUsers) => currentUsers.map((user) => (
        user.id === tenantUser.id ? { ...user, isActive } : user
      )));
      toast.success(`User ${isActive ? 'activated' : 'deactivated'} successfully`);
      await loadSettingsOverview();
    } catch (error) {
      console.error('Failed to update user status:', error);
      toast.error(error.response?.data?.error || error.response?.data?.detail || 'Failed to update user status');
    } finally {
      setUpdatingTenantUserStatus((current) => ({ ...current, [tenantUser.id]: false }));
    }
  };

  const handlePharmacyUpdate = async (e) => {
    e.preventDefault();
    if (!selectedTenant?.id) return;
    
    setSaveStatus(prev => ({ ...prev, pharmacy: 'saving' }));
    try {
      
      await ownerService.updatePharmacySettings({
        name: pharmacySettings.name,
        address: pharmacySettings.address,
        phone: pharmacySettings.phone,
        email: pharmacySettings.email,
        tax_rate: pharmacySettings.taxRate,
        currency: pharmacySettings.currency,
        license_number: pharmacySettings.licenseNumber,
        country: pharmacySettings.country,
        tenant_id: selectedTenant.id
      });
      
      setSaveStatus(prev => ({ ...prev, pharmacy: 'success' }));
      toast.success('Pharmacy settings updated successfully');
      
      // Update selected tenant with new info
      setSelectedTenant(prev => ({
        ...prev,
        name: pharmacySettings.name,
        address: pharmacySettings.address,
        phone: pharmacySettings.phone,
        email: pharmacySettings.email,
        currency: pharmacySettings.currency,
        country: pharmacySettings.country,
        licenseNumber: pharmacySettings.licenseNumber,
        taxRate: pharmacySettings.taxRate
      }));
      
      // Refresh overview to get updated data
      setTimeout(() => {
        loadSettingsOverview();
      }, 1000);
      
      setTimeout(() => {
        setSaveStatus(prev => ({ ...prev, pharmacy: false }));
      }, 3000);
      
    } catch (error) {
      console.error('Failed to update pharmacy settings:', error);
      setSaveStatus(prev => ({ ...prev, pharmacy: 'error' }));
      toast.error('Failed to update pharmacy settings');
      
      setTimeout(() => {
        setSaveStatus(prev => ({ ...prev, pharmacy: false }));
      }, 3000);
    }
  };

  const handleNotificationUpdate = async () => {
    setSaveStatus(prev => ({ ...prev, notifications: 'saving' }));
    try {
      
      await ownerService.updateNotificationSettings(notificationSettings);
      
      setSaveStatus(prev => ({ ...prev, notifications: 'success' }));
      toast.success('Notification preferences updated');
      
      setTimeout(() => {
        setSaveStatus(prev => ({ ...prev, notifications: false }));
      }, 3000);
      
    } catch (error) {
      console.error('Failed to update notification preferences:', error);
      setSaveStatus(prev => ({ ...prev, notifications: 'error' }));
      toast.error('Failed to update notification preferences');
      
      setTimeout(() => {
        setSaveStatus(prev => ({ ...prev, notifications: false }));
      }, 3000);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      if (securitySettings.newPassword !== securitySettings.confirmPassword) {
        toast.error('Passwords do not match');
        return;
      }

      if (securitySettings.newPassword.length < (settingsOverview?.security?.passwordPolicy?.minLength || 6)) {
        toast.error(`Password must be at least ${settingsOverview?.security?.passwordPolicy?.minLength || 6} characters`);
        return;
      }

      setSaveStatus(prev => ({ ...prev, password: 'saving' }));
      
      await ownerService.changePassword({
        email: user.email,
        old_password: securitySettings.currentPassword,
        new_password: securitySettings.newPassword,
        confirm_password: securitySettings.confirmPassword
      });
      
      setSaveStatus(prev => ({ ...prev, password: 'success' }));
      toast.success('Password changed successfully');
      setSecuritySettings({ currentPassword: '', newPassword: '', confirmPassword: '' });
      
      setTimeout(() => {
        setSaveStatus(prev => ({ ...prev, password: false }));
      }, 3000);
      
    } catch (error) {
      console.error('Failed to change password:', error);
      setSaveStatus(prev => ({ ...prev, password: 'error' }));
      toast.error(error.response?.data?.error || 'Failed to change password');
      
      setTimeout(() => {
        setSaveStatus(prev => ({ ...prev, password: false }));
      }, 3000);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const togglePasswordVisibility = (userId) => {
    setShowPassword(prev => ({ ...prev, [userId]: !prev[userId] }));
  };

  const refreshData = () => {
    loadSettingsOverview();
  };

  const getSaveButtonIcon = (status) => {
    if (status === 'saving') return <Loader2 className="mr-2 h-4 w-4 animate-spin" />;
    if (status === 'success') return <CheckCircle2 className="mr-2 h-4 w-4 text-green-500" />;
    if (status === 'error') return <XCircle className="mr-2 h-4 w-4 text-red-500" />;
    return <Save className="mr-2 h-4 w-4" />;
  };

  const handleNewTenantCountryChange = (countryCode) => {
    const selectedCountry = countries.find((country) => country.isoCode === countryCode);
    if (!selectedCountry) return;

    setNewTenant((prev) => ({
      ...prev,
      countryCode: selectedCountry.isoCode,
      country: selectedCountry.name,
      currency: selectedCountry.currency || prev.currency || 'RWF'
    }));
  };

  const handlePharmacyCountryChange = (countryCode) => {
    const selectedCountry = countries.find((country) => country.isoCode === countryCode);
    if (!selectedCountry) return;

    setPharmacySettings((prev) => ({
      ...prev,
      countryCode: selectedCountry.isoCode,
      country: selectedCountry.name,
      currency: selectedCountry.currency || prev.currency || 'RWF'
    }));
  };

  if (loading.overview) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading settings...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 p-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Settings className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold">Settings</h1>
              <p className="text-muted-foreground">Manage your account and pharmacy settings</p>
            </div>
          </div>
          <Button variant="outline" onClick={refreshData} disabled={loading.overview}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading.overview ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {/* Settings Overview Cards */}
        {settingsOverview && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Building className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Pharmacies</p>
                    <p className="text-2xl font-bold">{settingsOverview.pharmacy?.pharmacies?.length || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Users className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Users</p>
                    <p className="text-2xl font-bold">{settingsOverview.users?.summary?.totalUsers || 0}</p>
                    <p className="text-xs text-muted-foreground">
                      {settingsOverview.users?.summary?.activeUsers || 0} active
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Bell className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Notifications</p>
                    <p className="text-2xl font-bold">{settingsOverview.notifications?.summary?.total || 0}</p>
                    <p className="text-xs text-muted-foreground">
                      {settingsOverview.notifications?.summary?.unread || 0} unread
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Shield className="h-6 w-6 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Security</p>
                    <p className="text-2xl font-bold">Active</p>
                    <p className="text-xs text-muted-foreground">
                      Min {settingsOverview.security?.passwordPolicy?.minLength || 8} chars
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="pharmacy" className="flex items-center gap-2">
              <Building className="h-4 w-4" />
              Pharmacy
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Users
            </TabsTrigger>
            <TabsTrigger value="notifications" className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="security" className="flex items-center gap-2">
              <Lock className="h-4 w-4" />
              Security
            </TabsTrigger>
          </TabsList>

          {/* Pharmacy Management Tab */}
          <TabsContent value="pharmacy" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Building className="h-5 w-5" />
                      Your Pharmacies
                    </CardTitle>
                    <CardDescription>Manage your pharmacy locations</CardDescription>
                  </div>
                  <Dialog open={showCreateTenant} onOpenChange={setShowCreateTenant}>
                    <DialogTrigger asChild>
                      <Button>
                        <Plus className="h-4 w-4 mr-2" />
                        New Pharmacy
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Create New Pharmacy</DialogTitle>
                      </DialogHeader>
                      <form onSubmit={handleCreateTenant}>
                        <div className="space-y-4 py-4">
                          <div className="space-y-2">
                            <Label htmlFor="name">Pharmacy Name *</Label>
                            <Input
                              id="name"
                              value={newTenant.name}
                              onChange={(e) => setNewTenant({ ...newTenant, name: e.target.value })}
                              placeholder="Enter pharmacy name"
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="address">Address</Label>
                            <Input
                              id="address"
                              value={newTenant.address}
                              onChange={(e) => setNewTenant({ ...newTenant, address: e.target.value })}
                              placeholder="Enter pharmacy address"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="phone">Phone Number *</Label>
                            <Input
                              id="phone"
                              value={newTenant.phone}
                              onChange={(e) => setNewTenant({ ...newTenant, phone: e.target.value })}
                              placeholder="Enter phone number"
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="email">Email *</Label>
                            <Input
                              id="email"
                              type="email"
                              value={newTenant.email}
                              onChange={(e) => setNewTenant({ ...newTenant, email: e.target.value })}
                              placeholder="Enter email address"
                              required
                            />
                          </div> <div className="space-y-2">
                            <Label htmlFor="license">License Number *</Label>
                            <Input
                              id="license"
                              type="text"
                              value={newTenant.licenseNumber}
                              onChange={(e) => setNewTenant({ ...newTenant, licenseNumber: e.target.value })}
                              placeholder="Enter License Number"
                              required
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="country">Country</Label>
                              <Select value={newTenant.countryCode} onValueChange={handleNewTenantCountryChange}>
                                <SelectTrigger id="country">
                                  <SelectValue placeholder="Select country" />
                                </SelectTrigger>
                                <SelectContent>
                                  {countries.map((country) => (
                                    <SelectItem key={country.isoCode} value={country.isoCode}>
                                      <div className="flex items-center gap-2">
                                        <span>{country.flag}</span>
                                        <span>{country.name}</span>
                                      </div>
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="currency">Currency *</Label>
                              <Input
                                id="currency"
                                value={`${newTenant.currency} - ${newTenant.countryCode}`}
                                readOnly
                              />
                            </div>
                          </div>
                        </div>
                        <DialogFooter>
                          <Button type="submit" disabled={loading.createTenant}>
                            {loading.createTenant ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Creating...
                              </>
                            ) : 'Create Pharmacy'}
                          </Button>
                        </DialogFooter>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>

              <CardContent>
                {!settingsOverview?.pharmacy?.pharmacies?.length ? (
                  <div className="text-center py-8">
                    <Building className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold">No pharmacies yet</h3>
                    <p className="text-muted-foreground mb-4">Create your first pharmacy to get started</p>
                    <Button onClick={() => setShowCreateTenant(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Create First Pharmacy
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {settingsOverview.pharmacy.pharmacies.map((tenant) => {
                      const pharmacyId = tenant.tenantId || tenant.id;
                      const isSelected = String(selectedTenant?.id || '') === String(pharmacyId || '');

                      return (
                      <Card
                        key={pharmacyId}
                        className={`cursor-pointer transition-all hover:shadow-md ${
                          isSelected ? 'border-primary border-2' : ''
                        }`}
                        onClick={() => handleTenantSelect(tenant)}
                      >
                        <CardHeader className="pb-3">
                          <div className="flex justify-between items-start">
                            <CardTitle className="text-lg">{tenant.tenantName}</CardTitle>
                            <Badge variant={isSelected ? 'default' : 'outline'}>
                              {isSelected ? 'Selected' : tenant.role || 'Active'}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2 text-sm">
                            <div className="flex items-start gap-2">
                              <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                              <span className="text-muted-foreground">{tenant.address || 'No address'}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Mail className="h-4 w-4 text-muted-foreground" />
                              <span className="text-muted-foreground">{tenant.email}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Phone className="h-4 w-4 text-muted-foreground" />
                              <span className="text-muted-foreground">{tenant.phone}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <CreditCard className="h-4 w-4 text-muted-foreground" />
                              <span className="text-muted-foreground">{tenant.currency}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Globe className="h-4 w-4 text-muted-foreground" />
                              <span className="text-muted-foreground">{tenant.country || 'N/A'}</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Pharmacy Settings */}
            {selectedTenant && (
              <Card>
                <CardHeader>
                  <CardTitle>Pharmacy Settings - {selectedTenant.name}</CardTitle>
                  <CardDescription>Update pharmacy details and preferences</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handlePharmacyUpdate} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="pharmacy-name">Pharmacy Name</Label>
                        <Input
                          id="pharmacy-name"
                          value={pharmacySettings.name}
                          onChange={(e) => setPharmacySettings({ ...pharmacySettings, name: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="pharmacy-address">Address</Label>
                        <Input
                          id="pharmacy-address"
                          value={pharmacySettings.address}
                          onChange={(e) => setPharmacySettings({ ...pharmacySettings, address: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="pharmacy-phone">Phone</Label>
                        <Input
                          id="pharmacy-phone"
                          value={pharmacySettings.phone}
                          onChange={(e) => setPharmacySettings({ ...pharmacySettings, phone: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="pharmacy-email">Email</Label>
                        <Input
                          id="pharmacy-email"
                          type="email"
                          value={pharmacySettings.email}
                          onChange={(e) => setPharmacySettings({ ...pharmacySettings, email: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="license-number">License Number</Label>
                        <Input
                          id="license-number"
                          value={pharmacySettings.licenseNumber}
                          onChange={(e) => setPharmacySettings({ ...pharmacySettings, licenseNumber: e.target.value })}
                          placeholder="Enter license number"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="tax-rate">Tax Rate (%)</Label>
                        <Input
                          id="tax-rate"
                          type="number"
                          min="0"
                          max="100"
                          step="0.01"
                          value={pharmacySettings.taxRate}
                          onChange={(e) => setPharmacySettings({ ...pharmacySettings, taxRate: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="country">Country</Label>
                        <Select value={pharmacySettings.countryCode} onValueChange={handlePharmacyCountryChange}>
                          <SelectTrigger id="country">
                            <SelectValue placeholder="Select country" />
                          </SelectTrigger>
                          <SelectContent>
                            {countries.map((country) => (
                              <SelectItem key={country.isoCode} value={country.isoCode}>
                                <div className="flex items-center gap-2">
                                  <span>{country.flag}</span>
                                  <span>{country.name}</span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="currency">Currency</Label>
                        <Input
                          id="currency"
                          value={`${pharmacySettings.currency} - ${pharmacySettings.countryCode || ''}`}
                          readOnly
                        />
                      </div>
                    </div>
                    <Button type="submit" className="w-full" disabled={saveStatus.pharmacy === 'saving'}>
                      {getSaveButtonIcon(saveStatus.pharmacy)}
                      {saveStatus.pharmacy === 'saving' ? 'Saving...' : 
                       saveStatus.pharmacy === 'success' ? 'Saved!' : 
                       saveStatus.pharmacy === 'error' ? 'Failed' : 'Save Pharmacy Settings'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Users Management Tab */}
          <TabsContent value="users" className="space-y-6">
            {selectedTenant ? (
              <>
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          <Users className="h-5 w-5" />
                          Users - {selectedTenant.name}
                        </CardTitle>
                        <CardDescription>Manage users for this pharmacy</CardDescription>
                      </div>
                      <Dialog open={showCreateUser} onOpenChange={setShowCreateUser}>
                        <DialogTrigger asChild>
                          <Button>
                            <UserPlus className="h-4 w-4 mr-2" />
                            Add User
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Add New User</DialogTitle>
                          </DialogHeader>
                          <form onSubmit={handleCreateUser}>
                            <div className="space-y-4 py-4">
                              <div className="space-y-2">
                                <Label htmlFor="user-name">Full Name *</Label>
                                <Input
                                  id="user-name"
                                  value={newUser.name}
                                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                                  placeholder="Enter user's full name"
                                  required
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="user-email">Email Address *</Label>
                                <Input
                                  id="user-email"
                                  type="email"
                                  value={newUser.email}
                                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                                  placeholder="Enter user's email"
                                  required
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="user-phone">Phone Number *</Label>
                                <Input
                                  id="user-phone"
                                  type="tel"
                                  value={newUser.phone}
                                  onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                                  placeholder="Enter user's phone number"
                                  required
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="user-role">Role *</Label>
                                <Select
                                  value={newUser.role}
                                  onValueChange={(value) => setNewUser({ ...newUser, role: value })}
                                >
                                  <SelectTrigger id="user-role">
                                    <SelectValue placeholder="Select role" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="OWNER">Owner</SelectItem>
                                    <SelectItem value="PHARMACIST">Pharmacist</SelectItem>
                                    <SelectItem value="CASHIER">Cashier</SelectItem>
                                    <SelectItem value="ACCOUNTANT">Accountant</SelectItem>
                                    <SelectItem value="STORE_KEEPER">Store Keeper</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="user-department">Department *</Label>
                                <Select
                                  value={newUser.department}
                                  onValueChange={(value) => setNewUser({ ...newUser, department: value })}
                                >
                                  <SelectTrigger id="user-department">
                                    <SelectValue placeholder="Select department" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="WHOLESALE">Wholesale (Main Warehouse)</SelectItem>
                                    <SelectItem value="RETAIL">Retail (Branch Store)</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                            <DialogFooter>
                              <Button type="submit" disabled={loading.createUser}>
                                {loading.createUser ? (
                                  <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Creating...
                                  </>
                                ) : 'Create User'}
                              </Button>
                            </DialogFooter>
                          </form>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </CardHeader>

                  <CardContent>
                    {tenantUsers.length === 0 ? (
                      <div className="text-center py-8">
                        <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold">No users yet</h3>
                        <p className="text-muted-foreground">Add users to this pharmacy</p>
                      </div>
                    ) : (
                      <div className="rounded-md border">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Name</TableHead>
                              <TableHead>Email</TableHead>
                              <TableHead>Role</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>Joined</TableHead>
                              <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {tenantUsers.map((user) => (
                              <TableRow key={user.id}>
                                <TableCell className="font-medium">{user.name}</TableCell>
                                <TableCell>{user.email}</TableCell>
                                <TableCell>
                                  <Badge variant={
                                    user.role === 'OWNER' ? 'default' :
                                    user.role === 'CASHIER' ? 'secondary' : 
                                    user.role === 'ACCOUNTANT' ? 'outline' :
                                    user.role === 'STORE_KEEPER' ? 'outline' :
                                    user.role === 'PHARMACIST' ? 'outline' : 'default'
                                  }>
                                    {user.role}
                                  </Badge>
                                </TableCell>
                              
                                <TableCell>
                                  <div className="flex items-center gap-3">
                                    <Switch
                                      checked={Boolean(user.isActive)}
                                      onCheckedChange={(checked) => handleTenantUserStatusChange(user, checked)}
                                      disabled={Boolean(updatingTenantUserStatus[user.id])}
                                      aria-label={`${user.isActive ? 'Deactivate' : 'Activate'} ${user.name}`}
                                    />
                                    <div className="flex flex-wrap items-center gap-1">
                                      <Badge
                                        variant="outline"
                                        className={user.isActive
                                          ? 'bg-green-50 text-green-700 border-green-200'
                                          : 'bg-gray-50 text-gray-700 border-gray-200'}
                                      >
                                        {user.isActive ? 'Active' : 'Inactive'}
                                      </Badge>
                                      {user.mustChangePassword && (
                                        <Badge variant="destructive">Reset Required</Badge>
                                      )}
                                    </div>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                                </TableCell>
                                <TableCell className="text-right">
                                  <div className="flex justify-end gap-1">
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="icon"
                                      aria-label={`Edit ${user.name}`}
                                      title="Edit user"
                                      onClick={() => handleEditTenantUser(user)}
                                    >
                                      <Pencil className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="icon"
                                      aria-label={`Delete ${user.name}`}
                                      title="Delete user"
                                      onClick={() => setUserToDelete(user)}
                                    >
                                      <Trash2 className="h-4 w-4 text-destructive" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Dialog
                  open={Boolean(editingTenantUser)}
                  onOpenChange={(open) => {
                    if (!open && !savingTenantUser) setEditingTenantUser(null);
                  }}
                >
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Edit User</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleUpdateTenantUser} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="edit-user-name">Full Name *</Label>
                        <Input
                          id="edit-user-name"
                          value={editedUser.name}
                          onChange={(e) => setEditedUser({ ...editedUser, name: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-user-email">Email Address *</Label>
                        <Input
                          id="edit-user-email"
                          type="email"
                          value={editedUser.email}
                          onChange={(e) => setEditedUser({ ...editedUser, email: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-user-phone">Phone Number</Label>
                        <Input
                          id="edit-user-phone"
                          type="tel"
                          value={editedUser.phone}
                          onChange={(e) => setEditedUser({ ...editedUser, phone: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-user-role">Role *</Label>
                        <Select
                          value={editedUser.role}
                          onValueChange={(value) => setEditedUser({ ...editedUser, role: value })}
                        >
                          <SelectTrigger id="edit-user-role">
                            <SelectValue placeholder="Select role" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="OWNER">Owner</SelectItem>
                            <SelectItem value="PHARMACIST">Pharmacist</SelectItem>
                            <SelectItem value="CASHIER">Cashier</SelectItem>
                            <SelectItem value="ACCOUNTANT">Accountant</SelectItem>
                            <SelectItem value="STORE_KEEPER">Store Keeper</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-user-department">Department *</Label>
                        <Select
                          value={editedUser.department}
                          onValueChange={(value) => setEditedUser({ ...editedUser, department: value })}
                        >
                          <SelectTrigger id="edit-user-department">
                            <SelectValue placeholder="Select department" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="WHOLESALE">Wholesale (Main Warehouse)</SelectItem>
                            <SelectItem value="RETAIL">Retail (Branch Store)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <DialogFooter>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setEditingTenantUser(null)}
                          disabled={savingTenantUser}
                        >
                          Cancel
                        </Button>
                        <Button type="submit" disabled={savingTenantUser}>
                          {savingTenantUser && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                          {savingTenantUser ? 'Saving...' : 'Save Changes'}
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>

                <Dialog
                  open={Boolean(userToDelete)}
                  onOpenChange={(open) => {
                    if (!open && !deletingTenantUser) setUserToDelete(null);
                  }}
                >
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Delete User</DialogTitle>
                      <DialogDescription>
                        Are you sure you want to delete {userToDelete?.name}? This action cannot be undone.
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setUserToDelete(null)}
                        disabled={deletingTenantUser}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        onClick={handleDeleteTenantUser}
                        disabled={deletingTenantUser}
                      >
                        {deletingTenantUser && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {deletingTenantUser ? 'Deleting...' : 'Delete User'}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                {/* New User Credentials Display */}
                {newUserCredentials && (
                  <Card className="border-green-200 bg-green-50">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-green-800 flex items-center gap-2">
                            <Shield className="h-5 w-5" />
                            User Created Successfully
                          </CardTitle>
                          <CardDescription className="text-green-700">
                            Share these credentials with the user. This will only be shown once.
                          </CardDescription>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setNewUserCredentials(null)}
                        >
                          Close
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="text-green-800">Email Address</Label>
                            <div className="flex gap-2">
                              <Input
                                value={newUserCredentials.email}
                                readOnly
                                className="bg-white"
                              />
                              <Button
                                size="icon"
                                variant="outline"
                                onClick={() => copyToClipboard(newUserCredentials.email)}
                              >
                                <Copy className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-green-800">Temporary Password</Label>
                            <div className="flex gap-2">
                              <div className="relative flex-1">
                                <Input
                                  type={showPassword['temp_new'] ? 'text' : 'password'}
                                  value={newUserCredentials.temporaryPassword || '********'}
                                  readOnly
                                  className="bg-white pr-10"
                                />
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="absolute right-0 top-0 h-full px-3"
                                  onClick={() => togglePasswordVisibility('temp_new')}
                                >
                                  {showPassword['temp_new'] ? (
                                    <EyeOff className="h-4 w-4" />
                                  ) : (
                                    <Eye className="h-4 w-4" />
                                  )}
                                </Button>
                              </div>
                              <Button
                                size="icon"
                                variant="outline"
                                onClick={() => copyToClipboard(newUserCredentials.temporaryPassword)}
                              >
                                <Copy className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <div className="flex items-start gap-3">
                          <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                          <div>
                            <p className="font-medium text-yellow-800">Important Information</p>
                            <p className="text-sm text-yellow-700">
                              The user must change their password on first login. These credentials will not be shown again.
                            </p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </>
            ) : (
              <Card>
                <CardContent className="py-8 text-center">
                  <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Select a Pharmacy</h3>
                  <p className="text-muted-foreground mb-4">
                    Please select a pharmacy from the Pharmacy tab to manage its users
                  </p>
                  <Button onClick={() => setActiveTab('pharmacy')}>
                    Go to Pharmacy Management
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Notification Preferences
                </CardTitle>
                <CardDescription>Configure how you receive notifications</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="text-base">Low Stock Alerts</Label>
                      <p className="text-sm text-muted-foreground">Get notified when items are low in stock</p>
                    </div>
                    <Checkbox
                      checked={notificationSettings.lowStockAlerts}
                      onCheckedChange={(checked) => setNotificationSettings({
                        ...notificationSettings,
                        lowStockAlerts: checked
                      })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="text-base">Expiry Alerts</Label>
                      <p className="text-sm text-muted-foreground">Alerts for medicines nearing expiry</p>
                    </div>
                    <Checkbox
                      checked={notificationSettings.expiryAlerts}
                      onCheckedChange={(checked) => setNotificationSettings({
                        ...notificationSettings,
                        expiryAlerts: checked
                      })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="text-base">Daily Sales Reports</Label>
                      <p className="text-sm text-muted-foreground">Receive daily sales summary</p>
                    </div>
                    <Checkbox
                      checked={notificationSettings.salesReports}
                      onCheckedChange={(checked) => setNotificationSettings({
                        ...notificationSettings,
                        salesReports: checked
                      })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="text-base">Email Notifications</Label>
                      <p className="text-sm text-muted-foreground">Send notifications via email</p>
                    </div>
                    <Checkbox
                      checked={notificationSettings.emailNotifications}
                      onCheckedChange={(checked) => setNotificationSettings({
                        ...notificationSettings,
                        emailNotifications: checked
                      })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="text-base">Push Notifications</Label>
                      <p className="text-sm text-muted-foreground">Receive push notifications in browser</p>
                    </div>
                    <Checkbox
                      checked={notificationSettings.pushNotifications}
                      onCheckedChange={(checked) => setNotificationSettings({
                        ...notificationSettings,
                        pushNotifications: checked
                      })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="text-base">SMS Alerts</Label>
                      <p className="text-sm text-muted-foreground">Receive alerts via SMS</p>
                    </div>
                    <Checkbox
                      checked={notificationSettings.smsAlerts}
                      onCheckedChange={(checked) => setNotificationSettings({
                        ...notificationSettings,
                        smsAlerts: checked
                      })}
                    />
                  </div>
                </div>
                <Button 
                  onClick={handleNotificationUpdate} 
                  className="w-full"
                  disabled={saveStatus.notifications === 'saving'}
                >
                  {getSaveButtonIcon(saveStatus.notifications)}
                  {saveStatus.notifications === 'saving' ? 'Saving...' : 
                   saveStatus.notifications === 'success' ? 'Saved!' : 
                   saveStatus.notifications === 'error' ? 'Failed' : 'Save Notification Preferences'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Change Password */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lock className="h-5 w-5" />
                    Change Password
                  </CardTitle>
                  <CardDescription>
                    Update your account password (minimum {settingsOverview?.security?.passwordPolicy?.minLength || 8} characters)
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handlePasswordChange} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="current-password">Current Password</Label>
                      <Input
                        id="current-password"
                        type="password"
                        value={securitySettings.currentPassword}
                        onChange={(e) => setSecuritySettings({
                          ...securitySettings,
                          currentPassword: e.target.value
                        })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="new-password">New Password</Label>
                      <Input
                        id="new-password"
                        type="password"
                        value={securitySettings.newPassword}
                        onChange={(e) => setSecuritySettings({
                          ...securitySettings,
                          newPassword: e.target.value
                        })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirm-password">Confirm New Password</Label>
                      <Input
                        id="confirm-password"
                        type="password"
                        value={securitySettings.confirmPassword}
                        onChange={(e) => setSecuritySettings({
                          ...securitySettings,
                          confirmPassword: e.target.value
                        })}
                        required
                      />
                    </div>
                    <Button 
                      type="submit" 
                      className="w-full"
                      disabled={saveStatus.password === 'saving'}
                    >
                      {getSaveButtonIcon(saveStatus.password)}
                      {saveStatus.password === 'saving' ? 'Changing...' : 
                       saveStatus.password === 'success' ? 'Changed!' : 
                       saveStatus.password === 'error' ? 'Failed' : 'Change Password'}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Account Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="h-5 w-5" />
                    Account Information
                  </CardTitle>
                  <CardDescription>Your account details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Full Name</Label>
                    <div className="flex items-center gap-2">
                      <Input value={settingsOverview?.security?.owner?.name || user?.name || 'Not available'} disabled />
                      <Badge variant="outline" className="bg-green-50 text-green-700">
                        Active
                      </Badge>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Email Address</Label>
                    <Input value={settingsOverview?.security?.owner?.email || user?.email || 'Not available'} disabled />
                  </div>
                  <div className="space-y-2">
                    <Label>Account Created</Label>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <Input 
                        value={settingsOverview?.security?.owner?.createdAt 
                          ? new Date(settingsOverview.security.owner.createdAt).toLocaleDateString() 
                          : 'N/A'} 
                        disabled 
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Password Policy</Label>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">Min Length: {settingsOverview?.security?.passwordPolicy?.minLength || 8}</Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        {settingsOverview?.security?.passwordPolicy?.requiresUppercase ? (
                          <CheckCircle2 className="h-4 w-4 text-green-500" />
                        ) : (
                          <XCircle className="h-4 w-4 text-muted-foreground" />
                        )}
                        <span>Uppercase</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {settingsOverview?.security?.passwordPolicy?.requiresNumber ? (
                          <CheckCircle2 className="h-4 w-4 text-green-500" />
                        ) : (
                          <XCircle className="h-4 w-4 text-muted-foreground" />
                        )}
                        <span>Numbers</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {settingsOverview?.security?.passwordPolicy?.requiresSpecialCharacter ? (
                          <CheckCircle2 className="h-4 w-4 text-green-500" />
                        ) : (
                          <XCircle className="h-4 w-4 text-muted-foreground" />
                        )}
                        <span>Special Chars</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Danger Zone */}
            <Card className="border-destructive/20">
              <CardHeader>
                <CardTitle className="text-destructive">Danger Zone</CardTitle>
                <CardDescription>Irreversible actions - proceed with caution</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border border-destructive/30 rounded-lg space-y-3 sm:space-y-0">
                  <div className="space-y-1">
                    <h3 className="font-medium">Reset All Data</h3>
                    <p className="text-sm text-muted-foreground">
                      Clear all inventory, sales, and customer data for {selectedTenant?.name || 'current pharmacy'}
                    </p>
                  </div>
                  <Button variant="destructive" size="sm">
                    Reset Data
                  </Button>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border border-destructive/30 rounded-lg space-y-3 sm:space-y-0">
                  <div className="space-y-1">
                    <h3 className="font-medium">Delete Account</h3>
                    <p className="text-sm text-muted-foreground">
                      Permanently delete your account and all associated data
                    </p>
                  </div>
                  <Button variant="destructive" size="sm">
                    Delete Account
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};
