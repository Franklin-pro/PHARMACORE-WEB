import { useEffect, useState } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Badge } from '../../../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import superAdminService from '../../../services/superAdmin.service';
import { Activity, Search, Calendar, User, Building, Eye, Filter } from 'lucide-react';

export const AuditLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [entityFilter, setEntityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    loadAuditLogs();
  }, [page, entityFilter, statusFilter]);

  const loadAuditLogs = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20 };
      if (search) params.search = search;
      if (entityFilter !== 'all') params.entity = entityFilter;
      if (statusFilter !== 'all') params.status = statusFilter;
      
      const res = await superAdminService.getAuditLogs(params);
      
      const data = res?.data || res;
      const logsList = Array.isArray(data) ? data : data?.data || [];
      const pagination = data?.pagination || res?.pagination || {};
      
      setLogs(logsList);
      setTotal(pagination.total || logsList.length);
      setTotalPages(pagination.pages || 1);
    } catch (err) {
      console.error('Failed to load audit logs', err);
      alert('Failed to load audit logs. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setPage(1);
    await loadAuditLogs();
  };

  const handleReset = () => {
    setSearch('');
    setEntityFilter('all');
    setStatusFilter('all');
    setPage(1);
    loadAuditLogs();
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Fix: Properly render details object as string
  const renderDetails = (details) => {
    if (!details) return 'No details';
    
    // If details is a string, return it
    if (typeof details === 'string') {
      try {
        // Try to parse if it's JSON string
        const parsed = JSON.parse(details);
        return JSON.stringify(parsed, null, 2);
      } catch {
        return details;
      }
    }
    
    // If details is an object, stringify it
    if (typeof details === 'object') {
      return JSON.stringify(details, null, 2);
    }
    
    return String(details);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'SUCCESS': { variant: 'default', text: 'Success', className: 'bg-green-100 text-green-800' },
      'ERROR': { variant: 'destructive', text: 'Error', className: 'bg-red-100 text-red-800' },
      'FAILED': { variant: 'destructive', text: 'Failed', className: 'bg-red-100 text-red-800' }
    };
    
    const config = statusConfig[status] || { variant: 'outline', text: status, className: '' };
    
    return (
      <Badge variant={config.variant} className={config.className}>
        {config.text}
      </Badge>
    );
  };

  const getActionBadge = (action) => {
    const actionConfig = {
      'VIEW': { variant: 'secondary', text: 'View' },
      'CREATE': { variant: 'default', text: 'Create', className: 'bg-blue-100 text-blue-800' },
      'UPDATE': { variant: 'default', text: 'Update', className: 'bg-yellow-100 text-yellow-800' },
      'DELETE': { variant: 'destructive', text: 'Delete' }
    };
    
    const config = actionConfig[action] || { variant: 'outline', text: action };
    
    return (
      <Badge variant={config.variant} className={config.className}>
        {config.text}
      </Badge>
    );
  };

  const getEntityOptions = () => {
    const entities = [...new Set(logs.map(log => log.entity).filter(Boolean))];
    return entities.sort();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">Audit Logs</h1>
            <p className="text-muted-foreground mt-1">
              Track all system activities and user actions
            </p>
          </div>
          <Button onClick={loadAuditLogs} variant="outline" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Refresh
          </Button>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filter Logs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-3">
                <Input 
                  placeholder="Search by user name, email, or IP address..." 
                  value={search} 
                  onChange={e => setSearch(e.target.value)}
                  className="flex-1"
                />
                <div className="flex gap-2">
                  <Button type="submit" className="flex items-center gap-2">
                    <Search className="h-4 w-4" />
                    Search
                  </Button>
                  <Button type="button" variant="secondary" onClick={handleReset}>
                    Reset
                  </Button>
                </div>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Entity Type</label>
                  <Select value={entityFilter} onValueChange={setEntityFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Filter by entity" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Entities</SelectItem>
                      {getEntityOptions().map(entity => (
                        <SelectItem key={entity} value={entity}>
                          {entity}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Status</label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="SUCCESS">Success</SelectItem>
                      <SelectItem value="ERROR">Error</SelectItem>
                      <SelectItem value="FAILED">Failed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Audit Logs List */}
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <CardTitle>
                Audit Logs ({total} total)
                {entityFilter !== 'all' && (
                  <span className="text-muted-foreground text-sm font-normal ml-2">
                    (Filtered by: {entityFilter.toLowerCase()})
                  </span>
                )}
              </CardTitle>
              <div className="text-sm text-muted-foreground">
                Page {page} of {totalPages}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-4"></div>
                <div className="text-muted-foreground">Loading audit logs...</div>
              </div>
            ) : logs.length === 0 ? (
              <div className="text-center py-12">
                <Activity className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No audit logs found</h3>
                <p className="text-muted-foreground">
                  {search || entityFilter !== 'all' || statusFilter !== 'all' 
                    ? 'No logs match the selected filters' 
                    : 'No audit logs have been recorded yet'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Desktop Table View */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-medium">Time</th>
                        <th className="text-left py-3 px-4 font-medium">User</th>
                        <th className="text-left py-3 px-4 font-medium">Action</th>
                        <th className="text-left py-3 px-4 font-medium">Entity</th>
                        <th className="text-left py-3 px-4 font-medium">Status</th>
                        <th className="text-left py-3 px-4 font-medium">Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {logs.map(log => (
                        <tr key={log.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div className="text-sm">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {formatDate(log.createdAt)}
                              </div>
                              {log.ip_address && (
                                <div className="text-xs text-muted-foreground mt-1">
                                  {log.ip_address}
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4 text-muted-foreground" />
                              <div>
                                <div className="font-medium">{log.User?.name || 'System'}</div>
                                <div className="text-xs text-muted-foreground">
                                  {log.User?.email || 'N/A'}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            {getActionBadge(log.action)}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <Building className="h-4 w-4 text-muted-foreground" />
                              <span>{log.entity || 'N/A'}</span>
                            </div>
                            {log.Tenant?.name && (
                              <div className="text-xs text-muted-foreground mt-1">
                                Tenant: {log.Tenant.name}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex flex-col gap-1">
                              {getStatusBadge(log.status)}
                              {log.status_code && (
                                <div className="text-xs font-mono">
                                  {log.status_code}
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-sm">
                              <div className="font-medium mb-1">Details:</div>
                              <pre className="text-xs bg-gray-50 p-2 rounded overflow-x-auto max-w-xs">
                                {renderDetails(log.details)}
                              </pre>
                              {log.error_message && (
                                <div className="mt-1 text-red-600 text-xs">
                                  Error: {log.error_message}
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Card View */}
                <div className="md:hidden space-y-4">
                  {logs.map(log => (
                    <Card key={log.id}>
                      <CardContent className="pt-6">
                        <div className="space-y-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="flex items-center gap-2 mb-2">
                                <User className="h-4 w-4 text-muted-foreground" />
                                <span className="font-semibold">{log.User?.name || 'System'}</span>
                              </div>
                              <div className="flex items-center gap-2 mb-2">
                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                <span className="text-sm">{formatDate(log.createdAt)}</span>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="flex flex-col items-end gap-1">
                                {getActionBadge(log.action)}
                                {getStatusBadge(log.status)}
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Entity:</span>
                              <span className="font-medium">{log.entity || 'N/A'}</span>
                            </div>
                            {log.Tenant?.name && (
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Tenant:</span>
                                <span>{log.Tenant.name}</span>
                              </div>
                            )}
                            {log.status_code && (
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Status Code:</span>
                                <span className="font-mono">{log.status_code}</span>
                              </div>
                            )}
                            {log.ip_address && (
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">IP:</span>
                                <span>{log.ip_address}</span>
                              </div>
                            )}
                          </div>

                          <div className="pt-2 border-t">
                            <div className="font-medium mb-2">Details:</div>
                            <pre className="text-xs bg-gray-50 p-2 rounded overflow-x-auto">
                              {renderDetails(log.details)}
                            </pre>
                            {log.error_message && (
                              <div className="mt-2 text-red-600 text-xs">
                                <strong>Error:</strong> {log.error_message}
                              </div>
                            )}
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
                      Showing {logs.length} of {total} logs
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
    </DashboardLayout>
  );
};

export default AuditLogsPage;