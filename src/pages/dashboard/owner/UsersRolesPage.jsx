import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Edit2, Eye, KeyRound, Loader2, Plus, RefreshCw, Save, Shield,
  Users, UserRoundCog,
} from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Checkbox } from '../../../components/ui/checkbox';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '../../../components/ui/dialog';
import { EmptyState } from '../../../components/ui/empty-state';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Skeleton } from '../../../components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { Textarea } from '../../../components/ui/textarea';
import { useAuth } from '../../../hooks/useAuth';
import {
  permissionGroups, permissionsService, updatePermissionSelection,
} from '../../../services/permissions.service';
import { hasAnyPermission, hasPermission, isOwnerPermissionPreview } from '../../../utils/permissions';

const VIEW_PERMISSIONS = ['users.view', 'roles.view', 'permissions.view'];

const PermissionChecklist = ({ groups, selected, onChange, disabled = false }) => (
  <div className="space-y-4">
    {groups.map((group) => (
      <section key={group.name} className="rounded-lg border p-4">
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">{group.name}</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {group.permissions.map((permission) => (
            <label key={permission.code} className="flex cursor-pointer items-center gap-2 text-sm">
              <Checkbox
                checked={selected.includes(permission.code)}
                disabled={disabled}
                onCheckedChange={(checked) => onChange(permission.code, checked === true)}
              />
              <span>{permission.label}</span>
            </label>
          ))}
        </div>
      </section>
    ))}
  </div>
);

const LoadingCards = () => (
  <div className="space-y-3" aria-label="Loading users and roles">
    {[0, 1, 2].map((item) => <Skeleton key={item} className="h-16 w-full" />)}
  </div>
);

export const UsersRolesPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [userPermissionDraft, setUserPermissionDraft] = useState([]);
  const [permissionsLoading, setPermissionsLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmSave, setConfirmSave] = useState(false);
  const [roleDialog, setRoleDialog] = useState(false);
  const [roleDraft, setRoleDraft] = useState({ id: '', name: '', description: '', permissions: [] });
  const [userDialog, setUserDialog] = useState(false);
  const [userDraft, setUserDraft] = useState({ id: '', name: '', email: '', phone: '' });
  const [assignDialog, setAssignDialog] = useState(false);
  const [roleToAssign, setRoleToAssign] = useState('');
  const [search, setSearch] = useState('');

  const canViewUsers = hasPermission(user, 'users.view');
  const canViewRoles = hasPermission(user, 'roles.view');
  const canViewPermissions = hasPermission(user, 'permissions.view');
  const canViewAny = hasAnyPermission(user, VIEW_PERMISSIONS);
  const canEditUsers = hasPermission(user, 'users.edit');
  const canAssignRoles = hasPermission(user, 'users.assign_role');
  const canManageUserPermissions = hasPermission(user, 'users.manage_permissions');
  const canManageRoles = hasPermission(user, 'roles.manage');
  const isPreview = isOwnerPermissionPreview(user);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [loadedUsers, loadedRoles, loadedGroups] = await Promise.all([
        permissionsService.getUsers(),
        permissionsService.getRoles(),
        permissionsService.getPermissions(),
      ]);
      setUsers(loadedUsers);
      setRoles(loadedRoles);
      setGroups(loadedGroups);
    } catch (error) {
      console.error('Failed to load users and roles:', error);
      setLoadError(error.message || 'Could not load users and roles.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const firstAvailableTab = canViewUsers ? 'users' : canViewRoles ? 'roles' : 'permissions';
    if ((tab === 'users' && !canViewUsers) || (tab === 'roles' && !canViewRoles) ||
      (tab === 'permissions' && !canViewPermissions)) {
      setTab(firstAvailableTab);
    }
  }, [canViewPermissions, canViewRoles, canViewUsers, tab]);

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return users;
    return users.filter((item) =>
      [item.name, item.email, item.phone, item.role].some((value) => value?.toLowerCase().includes(term))
    );
  }, [search, users]);

  const selectUser = async (target, manage = false) => {
    setSelectedUser(target);
    setPermissionsLoading(true);
    try {
      const currentPermissions = await permissionsService.getUserPermissions(target.id);
      setUserPermissionDraft(currentPermissions);
      if (manage) setTab('users');
    } catch (error) {
      console.error('Failed to load user permissions:', error);
      toast.error(error.message || 'Failed to load user permissions.');
    } finally {
      setPermissionsLoading(false);
    }
  };

  const saveUserPermissions = async () => {
    if (!selectedUser || !canManageUserPermissions) return;
    setSaving(true);
    try {
      await permissionsService.updateUserPermissions(selectedUser.id, userPermissionDraft);
      const refreshedPermissions = await permissionsService.getUserPermissions(selectedUser.id);
      setUserPermissionDraft(refreshedPermissions);
      await loadData();
      setConfirmSave(false);
      toast.success('Permissions updated successfully.');
    } catch (error) {
      console.error('Failed to update user permissions:', error);
      toast.error(error.message || 'Failed to update permissions.');
    } finally {
      setSaving(false);
    }
  };

  const saveRole = async (event) => {
    event.preventDefault();
    if (!canManageRoles) return;
    setSaving(true);
    try {
      if (roleDraft.id) {
        await permissionsService.updateRole(roleDraft.id, roleDraft);
        toast.success('Role updated successfully.');
      } else {
        await permissionsService.createRole(roleDraft);
        toast.success('Role created successfully.');
      }
      setRoleDialog(false);
      await loadData();
    } catch (error) {
      console.error('Failed to save role:', error);
      toast.error(error.message || 'Failed to save role.');
    } finally {
      setSaving(false);
    }
  };

  const saveUser = async (event) => {
    event.preventDefault();
    if (!canEditUsers) return;
    setSaving(true);
    try {
      const updatedUser = await permissionsService.updateUser(userDraft.id, {
        name: userDraft.name.trim(),
        email: userDraft.email.trim(),
        phone: userDraft.phone.trim(),
      });
      setSelectedUser((current) => current?.id === updatedUser.id ? updatedUser : current);
      await loadData();
      setUserDialog(false);
      toast.success('User updated successfully.');
    } catch (error) {
      console.error('Failed to update user:', error);
      toast.error(error.message || 'Failed to update user.');
    } finally {
      setSaving(false);
    }
  };

  const assignRole = async (event) => {
    event.preventDefault();
    if (!selectedUser || !canAssignRoles) return;
    setSaving(true);
    try {
      const updatedUser = await permissionsService.assignRole(selectedUser.id, roleToAssign);
      setSelectedUser(updatedUser);
      setUserPermissionDraft(updatedUser.permissions);
      await loadData();
      setAssignDialog(false);
      toast.success('Role assigned successfully.');
    } catch (error) {
      console.error('Failed to assign role:', error);
      toast.error(error.message || 'Failed to assign role.');
    } finally {
      setSaving(false);
    }
  };

  if (!canViewAny) {
    return (
      <DashboardLayout>
        <div className="p-6">
          <EmptyState icon={Shield} title="Permission denied" description="Your account does not have permission to view Users & Roles." />
        </div>
      </DashboardLayout>
    );
  }

  const visibleGroups = groups.length ? groups : permissionGroups;

  return (
    <DashboardLayout>
      <div className="space-y-6 p-4 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" aria-label="Back to settings" onClick={() => navigate('/dashboard/owner/settings')}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold md:text-3xl">Users &amp; Roles</h1>
              <p className="text-sm text-muted-foreground">Manage users, roles, and access permissions.</p>
            </div>
          </div>
          <Button variant="outline" onClick={loadData} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {isPreview && (
          <div className="rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100">
            Development preview: OWNER UI permissions are enabled for testing. This does not grant backend authorization and is disabled in production.
          </div>
        )}

        {loadError && (
          <Card className="border-destructive/50">
            <CardContent className="flex flex-wrap items-center justify-between gap-3 pt-6">
              <p className="text-sm text-destructive">{loadError}</p>
              <Button variant="outline" onClick={loadData}>Try again</Button>
            </CardContent>
          </Card>
        )}

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="grid h-auto w-full grid-cols-3">
            {canViewUsers && <TabsTrigger value="users" className="gap-2"><Users className="h-4 w-4" />Users</TabsTrigger>}
            {canViewRoles && <TabsTrigger value="roles" className="gap-2"><Shield className="h-4 w-4" />Roles</TabsTrigger>}
            {canViewPermissions && <TabsTrigger value="permissions" className="gap-2"><KeyRound className="h-4 w-4" />Permissions</TabsTrigger>}
          </TabsList>

          {canViewUsers && (
            <TabsContent value="users" className="space-y-5">
              <Card>
                <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <CardTitle>Users</CardTitle>
                    <CardDescription>Review users and manage their assigned access.</CardDescription>
                  </div>
                  <Input className="sm:max-w-xs" placeholder="Search name, email, phone, or role" value={search} onChange={(event) => setSearch(event.target.value)} />
                </CardHeader>
                <CardContent>
                  {loading ? <LoadingCards /> : filteredUsers.length === 0 ? (
                    <EmptyState icon={Users} title={users.length ? 'No users match your search' : 'No users found'} description={users.length ? 'Try another search term.' : 'Users will appear here once available.'} />
                  ) : (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Name</TableHead><TableHead>Email / Phone</TableHead><TableHead>Role</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredUsers.map((item) => (
                            <TableRow key={item.id}>
                              <TableCell className="font-medium">{item.name}</TableCell>
                              <TableCell>{item.email || item.phone || '—'}{item.email && item.phone && <div className="text-xs text-muted-foreground">{item.phone}</div>}</TableCell>
                              <TableCell>{item.role}</TableCell>
                              <TableCell><Badge variant={item.status === 'Active' ? 'default' : 'secondary'}>{item.status}</Badge></TableCell>
                              <TableCell>
                                <div className="flex flex-wrap gap-1">
                                  <Button size="sm" variant="ghost" onClick={() => selectUser(item)}><Eye className="mr-1 h-4 w-4" />View</Button>
                                  {canEditUsers && <Button size="sm" variant="ghost" onClick={() => { setUserDraft({ id: item.id, name: item.name, email: item.email || '', phone: item.phone || '' }); setUserDialog(true); }}><Edit2 className="mr-1 h-4 w-4" />Edit</Button>}
                                  {canAssignRoles && <Button size="sm" variant="ghost" onClick={() => { setSelectedUser(item); setRoleToAssign(item.role); setAssignDialog(true); }}><UserRoundCog className="mr-1 h-4 w-4" />Assign Role</Button>}
                                  {canManageUserPermissions && <Button size="sm" variant="ghost" onClick={() => selectUser(item, true)}><KeyRound className="mr-1 h-4 w-4" />Manage Permissions</Button>}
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

              {selectedUser && (
                <Card>
                  <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
                    <div>
                      <CardTitle>{selectedUser.name}</CardTitle>
                      <CardDescription className="mt-1">
                        {selectedUser.email || selectedUser.phone || 'No contact details'} · Role: {selectedUser.role}
                      </CardDescription>
                    </div>
                    {canManageUserPermissions && (
                      <Button onClick={() => setConfirmSave(true)} disabled={permissionsLoading || saving}>
                        {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                        Save Permissions
                      </Button>
                    )}
                  </CardHeader>
                  <CardContent>
                    {permissionsLoading ? <LoadingCards /> : canManageUserPermissions ? (
                      <PermissionChecklist
                        groups={visibleGroups}
                        selected={userPermissionDraft}
                        onChange={(code, checked) => setUserPermissionDraft((current) => updatePermissionSelection(current, code, checked))}
                      />
                    ) : canViewPermissions ? (
                      <div className="space-y-4">
                        <p className="text-sm text-muted-foreground">Assigned permissions (read-only)</p>
                        <PermissionChecklist groups={visibleGroups} selected={userPermissionDraft} disabled onChange={() => {}} />
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">You do not have permission to view this user’s assigned permissions.</p>
                    )}
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          )}

          {canViewRoles && (
            <TabsContent value="roles" className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold">Roles</h2>
                  <p className="text-sm text-muted-foreground">Suggested roles can be customized, except Owner.</p>
                </div>
                {canManageRoles && <Button onClick={() => { setRoleDraft({ id: '', name: '', description: '', permissions: [] }); setRoleDialog(true); }}><Plus className="mr-2 h-4 w-4" />Create Role</Button>}
              </div>
              {loading ? <LoadingCards /> : roles.length === 0 ? (
                <EmptyState icon={Shield} title="No roles found" description="Create a role to define a reusable permission set." />
              ) : (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {roles.map((role) => (
                    <Card key={role.id}>
                      <CardHeader className="flex flex-row items-start justify-between gap-3">
                        <div><CardTitle className="text-lg">{role.name}</CardTitle><CardDescription className="mt-1">{role.description}</CardDescription></div>
                        {canManageRoles && role.id !== 'owner' && <Button size="icon" variant="ghost" aria-label={`Edit ${role.name}`} onClick={() => { setRoleDraft({ ...role, permissions: [...role.permissions] }); setRoleDialog(true); }}><Edit2 className="h-4 w-4" /></Button>}
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground">{role.permissions.length} permissions</p>
                        {role.id === 'owner' && <Badge variant="secondary" className="mt-3">Fixed system role</Badge>}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          )}

          {canViewPermissions && (
            <TabsContent value="permissions" className="space-y-4">
              <div>
                <h2 className="text-xl font-semibold">Permissions</h2>
                <p className="text-sm text-muted-foreground">Available access rights, organized by area.</p>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {visibleGroups.map((group) => (
                  <Card key={group.name}>
                    <CardHeader><CardTitle className="text-base">{group.name}</CardTitle></CardHeader>
                    <CardContent className="flex flex-wrap gap-2">
                      {group.permissions.map((permission) => (
                        <Badge key={permission.code} variant="secondary">{permission.label}</Badge>
                      ))}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          )}
        </Tabs>

        <Dialog open={confirmSave} onOpenChange={setConfirmSave}>
          <DialogContent>
            <DialogHeader><DialogTitle>Confirm permission changes</DialogTitle></DialogHeader>
            <p className="text-sm text-muted-foreground">You are changing permissions for {selectedUser?.name}.</p>
            <DialogFooter>
              <Button variant="outline" onClick={() => setConfirmSave(false)} disabled={saving}>Cancel</Button>
              <Button onClick={saveUserPermissions} disabled={saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {saving ? 'Saving…' : 'Save Changes'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={userDialog} onOpenChange={setUserDialog}>
          <DialogContent>
            <DialogHeader><DialogTitle>Edit User</DialogTitle></DialogHeader>
            <form onSubmit={saveUser} className="space-y-4">
              <div className="space-y-2"><Label htmlFor="user-name">Name</Label><Input id="user-name" value={userDraft.name} onChange={(event) => setUserDraft({ ...userDraft, name: event.target.value })} required /></div>
              <div className="space-y-2"><Label htmlFor="user-email">Email</Label><Input id="user-email" type="email" value={userDraft.email} onChange={(event) => setUserDraft({ ...userDraft, email: event.target.value })} /></div>
              <div className="space-y-2"><Label htmlFor="user-phone">Phone</Label><Input id="user-phone" value={userDraft.phone} onChange={(event) => setUserDraft({ ...userDraft, phone: event.target.value })} /></div>
              <DialogFooter><Button type="button" variant="outline" onClick={() => setUserDialog(false)}>Cancel</Button><Button type="submit">Save User</Button></DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog open={assignDialog} onOpenChange={setAssignDialog}>
          <DialogContent>
            <DialogHeader><DialogTitle>Assign Role</DialogTitle></DialogHeader>
            <form onSubmit={assignRole} className="space-y-4">
              <p className="text-sm text-muted-foreground">Choose a role for {selectedUser?.name}.</p>
              <select aria-label="Role" className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={roleToAssign} onChange={(event) => setRoleToAssign(event.target.value)} required>
                <option value="" disabled>Select a role</option>
                {roles.map((role) => <option key={role.id} value={role.name}>{role.name}</option>)}
              </select>
              <DialogFooter><Button type="button" variant="outline" onClick={() => setAssignDialog(false)}>Cancel</Button><Button type="submit" disabled={saving}>{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Assign Role</Button></DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog open={roleDialog} onOpenChange={setRoleDialog}>
          <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
            <DialogHeader><DialogTitle>{roleDraft.id ? 'Customize Role' : 'Create Role'}</DialogTitle></DialogHeader>
            <form onSubmit={saveRole} className="space-y-5">
              <div className="space-y-2"><Label htmlFor="role-name">Name</Label><Input id="role-name" value={roleDraft.name} onChange={(event) => setRoleDraft({ ...roleDraft, name: event.target.value })} placeholder="Senior Pharmacist" required /></div>
              <div className="space-y-2"><Label htmlFor="role-description">Description</Label><Textarea id="role-description" value={roleDraft.description} onChange={(event) => setRoleDraft({ ...roleDraft, description: event.target.value })} placeholder="Manages medicines and inventory." /></div>
              <div className="space-y-3">
                <h3 className="font-medium">Permissions</h3>
                <PermissionChecklist
                  groups={visibleGroups}
                  selected={roleDraft.permissions}
                  onChange={(code, checked) => setRoleDraft((current) => ({ ...current, permissions: updatePermissionSelection(current.permissions, code, checked) }))}
                />
              </div>
              <DialogFooter><Button type="button" variant="outline" onClick={() => setRoleDialog(false)}>Cancel</Button><Button type="submit" disabled={saving}>{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{roleDraft.id ? 'Save Role' : 'Create Role'}</Button></DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};
