import { useEffect, useState } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { 
  Building2, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  CreditCard, 
  Users, 
  Store, 
  AlertCircle, 
  CheckCircle, 
  XCircle,
  X,
  Globe,
  FileText,
  Package,
  DollarSign,
  Shield,
  User,
  Clock,
  Edit
} from 'lucide-react';
import superAdminService from '../../../services/superAdmin.service';

// Modal Component
const TenantDetailsModal = ({ tenant, isOpen, onClose }) => {
  if (!isOpen || !tenant) return null;

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getSubscriptionStatusBadge = (subscription) => {
    if (!subscription) return <Badge variant="outline">No Subscription</Badge>;
    
    const status = subscription.status?.toUpperCase();
    const config = {
      'TRIAL': { variant: 'secondary', text: 'Trial', icon: <Calendar className="h-3 w-3" /> },
      'ACTIVE': { variant: 'default', text: 'Active', icon: <CheckCircle className="h-3 w-3" /> },
      'EXPIRED': { variant: 'destructive', text: 'Expired', icon: <XCircle className="h-3 w-3" /> },
      'CANCELLED': { variant: 'destructive', text: 'Cancelled', icon: <XCircle className="h-3 w-3" /> }
    };
    
    const badgeConfig = config[status] || { variant: 'outline', text: status, icon: null };
    
    return (
      <Badge variant={badgeConfig.variant} className="flex items-center gap-1">
        {badgeConfig.icon}
        {badgeConfig.text}
      </Badge>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 rounded-lg">
              <Building2 className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold">{tenant.name}</h2>
              <div className="flex items-center gap-2 mt-1">
                {getSubscriptionStatusBadge(tenant.Subscription)}
                <Badge variant={tenant.is_active ? "default" : "destructive"}>
                  {tenant.is_active ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-8 w-8"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-6">
          {/* Tenant Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Basic Information */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Basic Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gray-100 rounded">
                    <Building2 className="h-4 w-4 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Business Name</p>
                    <p className="font-medium">{tenant.name}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gray-100 rounded">
                    <FileText className="h-4 w-4 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">License Number</p>
                    <p className="font-medium">{tenant.license_number || 'Not provided'}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gray-100 rounded">
                    <Store className="h-4 w-4 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Business Type</p>
                    <Badge variant="outline" className="mt-1">
                      {tenant.business_type || 'Not specified'}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Contact Information */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Contact Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gray-100 rounded">
                    <Mail className="h-4 w-4 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Email Address</p>
                    <p className="font-medium">{tenant.email}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gray-100 rounded">
                    <Phone className="h-4 w-4 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Phone Number</p>
                    <p className="font-medium">{tenant.phone || 'Not provided'}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gray-100 rounded">
                    <MapPin className="h-4 w-4 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Address</p>
                    <p className="font-medium">{tenant.address || 'Not provided'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Subscription Details */}
            <Card className="md:col-span-2">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Package className="h-4 w-4" />
                  Subscription Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                {tenant.Subscription ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-muted-foreground">Plan</p>
                        <p className="font-medium text-lg">{tenant.Subscription?.Plan?.name || 'No plan'}</p>
                        {tenant.Subscription?.Plan?.description && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {tenant.Subscription.Plan.description}
                          </p>
                        )}
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Status</p>
                        <div className="mt-1">
                          {getSubscriptionStatusBadge(tenant.Subscription)}
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-muted-foreground">Price</p>
                        <p className="font-medium flex items-center gap-1">
                          <DollarSign className="h-4 w-4" />
                          {tenant.Subscription?.Plan?.price || '0'} / month
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Billing Cycle</p>
                        <p className="font-medium">
                          {tenant.Subscription?.billing_cycle || 'Monthly'}
                        </p>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-muted-foreground">Trial Period</p>
                        <p className="font-medium flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {tenant.Subscription?.trial_end_date ? formatDate(tenant.Subscription.trial_end_date) : 'No trial'}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Subscription Start</p>
                        <p className="font-medium">
                          {formatDate(tenant.Subscription?.createdAt)}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">No Active Subscription</h3>
                    <p className="text-muted-foreground">
                      This tenant doesn't have an active subscription
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* System Information */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  System Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gray-100 rounded">
                    <Clock className="h-4 w-4 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Created Date</p>
                    <p className="font-medium">{formatDate(tenant.createdAt)}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gray-100 rounded">
                    <Clock className="h-4 w-4 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Last Updated</p>
                    <p className="font-medium">{formatDate(tenant.updatedAt)}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gray-100 rounded">
                    <Globe className="h-4 w-4 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Tenant ID</p>
                    <p className="font-medium font-mono text-sm">{tenant.id}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Statistics (if available) */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Statistics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <p className="text-2xl font-bold text-blue-600">
                      {tenant.user_count || 0}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">Users</p>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <p className="text-2xl font-bold text-green-600">
                      {tenant.product_count || 0}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">Products</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Notes Section (Optional) */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Edit className="h-4 w-4" />
                Admin Notes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <textarea
                className="w-full p-3 border rounded-lg text-sm"
                rows="3"
                placeholder="Add notes about this tenant..."
                defaultValue={tenant.admin_notes || ''}
              />
              <div className="flex justify-end mt-3">
                <Button size="sm">Save Notes</Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Modal Footer */}
        <div className="sticky bottom-0 bg-white border-t px-6 py-4 flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button
            variant={tenant.is_active ? "destructive" : "default"}
          >
            {tenant.is_active ? 'Deactivate Tenant' : 'Activate Tenant'}
          </Button>
          <Button>
            Edit Tenant
          </Button>
        </div>
      </div>
    </div>
  );
};

export const TenantsPage = () => {
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [search, setSearch] = useState('');
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    loadTenants();
  }, [page]);

  const loadTenants = async () => {
    setLoading(true);
    try {
      const res = await superAdminService.listTenants({ page, limit, search });
      console.log('API Response:', res); // Debug log
      
      // Handle both response formats
      const data = res?.data || res;
      const tenantsList = Array.isArray(data) ? data : data?.data || [];
      const pagination = data?.pagination || res?.pagination || {};
      
      setTenants(tenantsList);
      setTotal(pagination.total || tenantsList.length);
      setTotalPages(pagination.pages || 1);
      setLimit(pagination.limit || limit);
    } catch (err) {
      console.error('Failed to load tenants', err);
      alert('Failed to load tenants. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setPage(1);
    await loadTenants();
  };

  const handleReset = () => {
    setSearch('');
    setPage(1);
    loadTenants();
  };

  const toggleActive = async (tenant) => {
    const confirmMsg = tenant.is_active 
      ? `Deactivate ${tenant.name}? They will lose access to the system.`
      : `Activate ${tenant.name}? They will regain access to the system.`;
    
    if (!window.confirm(confirmMsg)) return;
    
    try {
      await superAdminService.updateTenantStatus(tenant.id, { is_active: !tenant.is_active });
      await loadTenants();
    } catch (err) {
      console.error('Failed to update status', err);
      alert('Failed to update tenant status. Please try again.');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getSubscriptionStatusBadge = (subscription) => {
    if (!subscription) return <Badge variant="outline">No Subscription</Badge>;
    
    const status = subscription.status?.toUpperCase();
    const config = {
      'TRIAL': { variant: 'secondary', text: 'Trial', icon: <Calendar className="h-3 w-3" /> },
      'ACTIVE': { variant: 'default', text: 'Active', icon: <CheckCircle className="h-3 w-3" /> },
      'EXPIRED': { variant: 'destructive', text: 'Expired', icon: <XCircle className="h-3 w-3" /> },
      'CANCELLED': { variant: 'destructive', text: 'Cancelled', icon: <XCircle className="h-3 w-3" /> }
    };
    
    const badgeConfig = config[status] || { variant: 'outline', text: status, icon: null };
    
    return (
      <Badge variant={badgeConfig.variant} className="flex items-center gap-1">
        {badgeConfig.icon}
        {badgeConfig.text}
      </Badge>
    );
  };

  const getPlanBadge = (plan) => {
    if (!plan) return <Badge variant="outline">No Plan</Badge>;
    
    return (
      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
        {plan.name}
      </Badge>
    );
  };

  const getBusinessTypeBadge = (businessType) => {
    const config = {
      'RETAIL': { variant: 'default', text: 'Retail' },
      'WHOLESALE': { variant: 'secondary', text: 'Wholesale' },
      'BOTH': { variant: 'outline', text: 'Both' }
    };
    
    const badgeConfig = config[businessType] || { variant: 'outline', text: businessType };
    
    return (
      <Badge variant={badgeConfig.variant}>
        {badgeConfig.text}
      </Badge>
    );
  };

  const viewTenantDetails = (tenant) => {
    setSelectedTenant(tenant);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedTenant(null);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">Tenant Management</h1>
            <p className="text-muted-foreground mt-1">
              Manage all pharmacy tenants in the system
            </p>
          </div>
          <Button onClick={loadTenants} variant="outline">
            Refresh
          </Button>
        </div>

        {/* Search Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Search Tenants
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-3">
              <Input 
                placeholder="Search by name, email, phone, or license number..." 
                value={search} 
                onChange={e => setSearch(e.target.value)}
                className="flex-1"
              />
              <div className="flex gap-2">
                <Button type="submit">Search</Button>
                <Button type="button" variant="secondary" onClick={handleReset}>
                  Reset
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Tenants List Card */}
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <CardTitle>Tenants ({total} total)</CardTitle>
              <div className="text-sm text-muted-foreground">
                Page {page} of {totalPages}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-4"></div>
                <div className="text-muted-foreground">Loading tenants...</div>
              </div>
            ) : tenants.length === 0 ? (
              <div className="text-center py-12">
                <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No tenants found</h3>
                <p className="text-muted-foreground">
                  {search ? 'Try a different search term' : 'No tenants have been registered yet'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Desktop Table View */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-medium">Tenant</th>
                        <th className="text-left py-3 px-4 font-medium">Contact</th>
                        <th className="text-left py-3 px-4 font-medium">Business</th>
                        <th className="text-left py-3 px-4 font-medium">Subscription</th>
                        <th className="text-left py-3 px-4 font-medium">Status</th>
                        <th className="text-left py-3 px-4 font-medium">Created</th>
                        <th className="text-left py-3 px-4 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tenants.map(tenant => (
                        <tr key={tenant.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div className="font-medium">{tenant.name}</div>
                            <div className="text-sm text-muted-foreground flex items-center gap-1">
                              <CreditCard className="h-3 w-3" />
                              {tenant.license_number || 'No license'}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-sm flex flex-col gap-1">
                              <div className="flex items-center gap-1">
                                <Mail className="h-3 w-3" />
                                {tenant.email}
                              </div>
                              <div className="flex items-center gap-1">
                                <Phone className="h-3 w-3" />
                                {tenant.phone || 'N/A'}
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            {getBusinessTypeBadge(tenant.business_type)}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex flex-col gap-1">
                              {getPlanBadge(tenant.Subscription?.Plan)}
                              {getSubscriptionStatusBadge(tenant.Subscription)}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            {tenant.is_active ? (
                              <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Active
                              </Badge>
                            ) : (
                              <Badge variant="destructive">
                                <XCircle className="h-3 w-3 mr-1" />
                                Inactive
                              </Badge>
                            )}
                          </td>
                          <td className="py-3 px-4 text-sm text-muted-foreground">
                            {formatDate(tenant.createdAt)}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex flex-col gap-2">
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => viewTenantDetails(tenant)}
                              >
                                View Details
                              </Button>
                              <Button 
                                size="sm" 
                                variant={tenant.is_active ? "destructive" : "default"}
                                onClick={() => toggleActive(tenant)}
                              >
                                {tenant.is_active ? 'Deactivate' : 'Activate'}
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Card View */}
                <div className="md:hidden space-y-4">
                  {tenants.map(tenant => (
                    <Card key={tenant.id}>
                      <CardContent className="pt-6">
                        <div className="space-y-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="font-semibold text-lg">{tenant.name}</h3>
                              <div className="flex items-center gap-2 mt-1">
                                {getBusinessTypeBadge(tenant.business_type)}
                                {tenant.is_active ? (
                                  <Badge className="bg-green-100 text-green-800">
                                    Active
                                  </Badge>
                                ) : (
                                  <Badge variant="destructive">
                                    Inactive
                                  </Badge>
                                )}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-sm text-muted-foreground">
                                {formatDate(tenant.createdAt)}
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2 text-sm">
                            <div className="flex items-center gap-2">
                              <Mail className="h-4 w-4 text-muted-foreground" />
                              {tenant.email}
                            </div>
                            <div className="flex items-center gap-2">
                              <Phone className="h-4 w-4 text-muted-foreground" />
                              {tenant.phone || 'N/A'}
                            </div>
                            <div className="flex items-center gap-2">
                              <CreditCard className="h-4 w-4 text-muted-foreground" />
                              {tenant.license_number || 'No license'}
                            </div>
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-muted-foreground" />
                              <span className="truncate">{tenant.address || 'No address'}</span>
                            </div>
                          </div>

                          <div className="pt-2 border-t">
                            <div className="flex items-center justify-between mb-2">
                              <div className="font-medium">Subscription</div>
                              {getSubscriptionStatusBadge(tenant.Subscription)}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {tenant.Subscription?.Plan?.name || 'No plan'}
                              {tenant.Subscription?.trial_end_date && (
                                <div className="mt-1">
                                  Trial ends: {formatDate(tenant.Subscription.trial_end_date)}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex gap-2 pt-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="flex-1"
                              onClick={() => viewTenantDetails(tenant)}
                            >
                              Details
                            </Button>
                            <Button 
                              size="sm" 
                              variant={tenant.is_active ? "destructive" : "default"}
                              className="flex-1"
                              onClick={() => toggleActive(tenant)}
                            >
                              {tenant.is_active ? 'Deactivate' : 'Activate'}
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Pagination */}
                {total > 0 && (
                  <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-6 border-t">
                    <div className="text-sm text-muted-foreground">
                      Showing {tenants.length} of {total} tenants
                    </div>
                    <div className="flex items-center gap-2">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        disabled={page <= 1}
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                      >
                        Previous
                      </Button>
                      <div className="px-3 py-1 text-sm">
                        Page {page} of {totalPages}
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline"
                        disabled={page >= totalPages}
                        onClick={() => setPage(p => p + 1)}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Tenant Details Modal */}
      <TenantDetailsModal
        tenant={selectedTenant}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </DashboardLayout>
  );
};

export default TenantsPage;