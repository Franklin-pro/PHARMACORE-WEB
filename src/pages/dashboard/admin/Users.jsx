import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { 
  User, 
  Mail, 
  Shield, 
  CheckCircle, 
  XCircle, 
  Search,
  RefreshCw,
  Key,
  Calendar,
  Edit,
  Trash2,
  MoreVertical,
  AlertCircle,
  Eye,
  Lock,
  Unlock
} from 'lucide-react';
import superAdminService from '../../../services/superAdmin.service';

function UserPageAdmin() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch users
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await superAdminService.getAllUsers();
      setUsers(response.data || []);
      setFilteredUsers(response.data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
      alert('Failed to load users. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Filter users based on search
  useEffect(() => {
    if (!search.trim()) {
      setFilteredUsers(users);
      return;
    }

    const searchTerm = search.toLowerCase();
    const filtered = users.filter(user => 
      user.name.toLowerCase().includes(searchTerm) ||
      user.email.toLowerCase().includes(searchTerm) ||
      user.user_code.toLowerCase().includes(searchTerm) ||
      (user.role && user.role.toLowerCase().includes(searchTerm))
    );
    
    setFilteredUsers(filtered);
  }, [search, users]);

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get status badge
  const getStatusBadge = (user) => {
    if (user.is_super_admin) {
      return (
        <Badge variant="default" className="bg-purple-100 text-purple-800 border-purple-200">
          <Shield className="h-3 w-3 mr-1" />
          Super Admin
        </Badge>
      );
    }

    if (user.is_active) {
      return (
        <Badge variant="default" className="bg-green-100 text-green-800 border-green-200">
          <CheckCircle className="h-3 w-3 mr-1" />
          Active
        </Badge>
      );
    }

    return (
      <Badge variant="destructive">
        <XCircle className="h-3 w-3 mr-1" />
        Inactive
      </Badge>
    );
  };

  // Get role badge
  const getRoleBadge = (user) => {
    if (user.role) {
      const colors = {
        admin: 'bg-blue-100 text-blue-800 border-blue-200',
        manager: 'bg-orange-100 text-orange-800 border-orange-200',
        pharmacist: 'bg-green-100 text-green-800 border-green-200',
        cashier: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        storekeeper: 'bg-indigo-100 text-indigo-800 border-indigo-200',
        accountant: 'bg-pink-100 text-pink-800 border-pink-200',
        default: 'bg-gray-100 text-gray-800 border-gray-200'
      };

      const role = user.role.toLowerCase();
      const colorClass = colors[role] || colors.default;

      return (
        <Badge variant="outline" className={colorClass}>
          {user.role}
        </Badge>
      );
    }

    return (
      <Badge variant="outline" className="bg-gray-100 text-gray-800 border-gray-200">
        No Role
      </Badge>
    );
  };

  // Handle view user details
  const viewUserDetails = (user) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  // Handle toggle user status
  const toggleUserStatus = async (user) => {
    const confirmMsg = user.is_active 
      ? `Deactivate ${user.name}? They will lose access to the system.`
      : `Activate ${user.name}? They will regain access to the system.`;
    
    if (!window.confirm(confirmMsg)) return;
    
    try {
      // Call your API to toggle user status
      // await superAdminService.updateUserStatus(user.id, { is_active: !user.is_active });
      alert(`User ${user.is_active ? 'deactivated' : 'activated'} successfully`);
      fetchUsers(); // Refresh the list
    } catch (error) {
      console.error('Failed to update user status:', error);
      alert('Failed to update user status. Please try again.');
    }
  };

  // Handle force password reset
  const forcePasswordReset = async (user) => {
    if (!window.confirm(`Force password reset for ${user.name}? They will be required to change their password on next login.`)) return;
    
    try {
      // Call your API to force password reset
      // await superAdminService.forcePasswordReset(user.id);
      alert('Password reset requested successfully');
    } catch (error) {
      console.error('Failed to force password reset:', error);
      alert('Failed to force password reset. Please try again.');
    }
  };

  // Handle delete user
  const deleteUser = async (user) => {
    if (!window.confirm(`Are you sure you want to delete ${user.name}? This action cannot be undone.`)) return;
    
    try {
      // Call your API to delete user
      // await superAdminService.deleteUser(user.id);
      alert('User deleted successfully');
      fetchUsers(); // Refresh the list
    } catch (error) {
      console.error('Failed to delete user:', error);
      alert('Failed to delete user. Please try again.');
    }
  };

  // User Details Modal Component
  const UserDetailsModal = ({ user, isOpen, onClose }) => {
    if (!isOpen || !user) return null;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          {/* Modal Header */}
          <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded-lg">
                <User className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold">{user.name}</h2>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-8 w-8"
            >
              <XCircle className="h-4 w-4" />
            </Button>
          </div>

          {/* Modal Content */}
          <div className="p-6 space-y-6">
            {/* User Information Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Basic Info */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Basic Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground">Full Name</p>
                    <p className="font-medium">{user.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">User Code</p>
                    <p className="font-medium font-mono">{user.user_code}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium">{user.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Country</p>
                    <div className="mt-1">{user.country}</div>
                  </div>
                </CardContent>
              </Card>

              {/* Account Status */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Shield className="h-4 w-4" />
                    Account Status
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    <div className="mt-1">{getStatusBadge(user)}</div>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Password Change Required</p>
                    <Badge variant={user.must_change_password ? "destructive" : "outline"}>
                      {user.must_change_password ? 'Required' : 'Not Required'}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Remember Me</p>
                    <Badge variant="outline">
                      {user.remember_me ? 'Enabled' : 'Disabled'}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              {/* System Information */}
              <Card className="md:col-span-2">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    System Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Created At</p>
                      <p className="font-medium">{formatDate(user.createdAt)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Last Updated</p>
                      <p className="font-medium">{formatDate(user.updatedAt)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">User ID</p>
                      <p className="font-medium font-mono text-sm truncate">{user.id}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity (if available) */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground text-center py-4">
                  Activity tracking will be available soon
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Modal Footer */}
          <div className="sticky bottom-0 bg-white border-t px-6 py-4 flex justify-end gap-3">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button
              variant={user.is_active ? "destructive" : "default"}
              onClick={() => {
                toggleUserStatus(user);
                onClose();
              }}
            >
              {user.is_active ? 'Deactivate User' : 'Activate User'}
            </Button>
            <Button>
              <Edit className="h-4 w-4 mr-2" />
              Edit User
            </Button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">User Management</h1>
            <p className="text-muted-foreground mt-1">
              Manage all users in the system ({users.length} total)
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={fetchUsers} variant="outline" className="gap-2">
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
            <Button>
              <User className="h-4 w-4 mr-2" />
              Add User
            </Button>
          </div>
        </div>

        {/* Search Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Search Users
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-3">
              <Input 
                placeholder="Search by name, email, user code, or role..." 
                value={search} 
                onChange={e => setSearch(e.target.value)}
                className="flex-1"
              />
              {search && (
                <Button variant="secondary" onClick={() => setSearch('')}>
                  Clear
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Users List Card */}
        <Card>
          <CardHeader>
            <CardTitle>All Users ({filteredUsers.length} found)</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-4"></div>
                <div className="text-muted-foreground">Loading users...</div>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="text-center py-12">
                <User className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No users found</h3>
                <p className="text-muted-foreground">
                  {search ? 'Try a different search term' : 'No users have been registered yet'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Desktop Table View */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-medium">User</th>
                        <th className="text-left py-3 px-4 font-medium">Country</th>
                        <th className="text-left py-3 px-4 font-medium">Status</th>
                        <th className="text-left py-3 px-4 font-medium">Created</th>
                        <th className="text-left py-3 px-4 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map(user => (
                        <tr key={user.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div className="font-medium">{user.name}</div>
                            <div className="text-sm text-muted-foreground flex flex-col gap-1">
                              <div className="flex items-center gap-1">
                                <Mail className="h-3 w-3" />
                                {user.email}
                              </div>
                              <div className="flex items-center gap-1">
                                <Key className="h-3 w-3" />
                                {user.user_code}
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            {user.country}
                          </td>
                          <td className="py-3 px-4">
                            {getStatusBadge(user)}
                          </td>
                          <td className="py-3 px-4 text-sm text-muted-foreground">
                            {formatDate(user.createdAt)}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex gap-2">
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => viewUserDetails(user)}
                              >
                                <Eye className="h-3 w-3 mr-1" />
                                View
                              </Button>
                              <Button 
                                size="sm" 
                                variant={user.is_active ? "destructive" : "default"}
                                onClick={() => toggleUserStatus(user)}
                              >
                                {user.is_active ? (
                                  <>
                                    <Lock className="h-3 w-3 mr-1" />
                                    Deactivate
                                  </>
                                ) : (
                                  <>
                                    <Unlock className="h-3 w-3 mr-1" />
                                    Activate
                                  </>
                                )}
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
                  {filteredUsers.map(user => (
                    <Card key={user.id}>
                      <CardContent className="pt-6">
                        <div className="space-y-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="font-semibold text-lg">{user.name}</h3>
                              <p className="text-sm text-muted-foreground">{user.email}</p>
                              <div className="flex items-center gap-2 mt-2">
                                {getRoleBadge(user)}
                                {getStatusBadge(user)}
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2 text-sm">
                            <div className="flex items-center justify-between">
                              <span className="text-muted-foreground">User Code:</span>
                              <span className="font-medium">{user.user_code}</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-muted-foreground">Created:</span>
                              <span className="font-medium">{formatDate(user.createdAt)}</span>
                            </div>
                          </div>

                          <div className="flex gap-2 pt-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="flex-1"
                              onClick={() => viewUserDetails(user)}
                            >
                              <Eye className="h-3 w-3 mr-1" />
                              Details
                            </Button>
                            <Button 
                              size="sm" 
                              variant={user.is_active ? "destructive" : "default"}
                              className="flex-1"
                              onClick={() => toggleUserStatus(user)}
                            >
                              {user.is_active ? 'Deactivate' : 'Activate'}
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* User Details Modal */}
      <UserDetailsModal
        user={selectedUser}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </DashboardLayout>
  );
}

export default UserPageAdmin;