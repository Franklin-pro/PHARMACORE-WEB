import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Badge } from '../../../components/ui/badge';
import { UpgradeModal } from '../../../components/ui/UpgradeModal';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { 
  Search, 
  Calendar, 
  Download, 
  Filter, 
  FileText, 
  User, 
  Phone, 
  DollarSign,
  CheckCircle,
  XCircle,
  Clock,
  ArrowUpDown,
  Eye
} from 'lucide-react';
import { toast } from 'sonner';
import { useCurrency } from '../../../hooks/useCurrency';
import { paymentService } from '../../../services/payment.service';
import { financeService } from '../../../services/finance.service';
import { pharmacistService } from '../../../services/pharmacist.service';
import { useNavigate } from 'react-router-dom';
import useSubscriptionStore from '../../../store/subscription.store';

export const HistoryPage = () => {
  const { formatCurrency } = useCurrency();
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [filteredHistory, setFilteredHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [sortConfig, setSortConfig] = useState({ key: 'pharmacist_approved_at', direction: 'desc' });
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [tenantId, setTenantId] = useState(null);

  useEffect(() => {
    loadHistory();
  }, []);
    const closeUpgradePrompt = useSubscriptionStore((state) => state.closeUpgradePrompt);

   const handleUpgradeModalClose = () => {
    closeUpgradePrompt();
    window.location.href = '/dashboard/pharmacist/expiry';
  };

  useEffect(() => {
    filterHistory();
  }, [history, searchTerm, statusFilter, paymentMethodFilter, dateFilter, sortConfig]);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const [approvalRes, historyRes] = await Promise.all([
        pharmacistService.getApprovalHistory(),
        pharmacistService.getApprovalHistorySummary()
      ]);

      const response = approvalRes ?? historyRes;
      
      // Based on your data structure, approved_sales is nested in data.data.approved_sales
      let apiData = [];
      
      if (response?.data?.data?.approved_sales) {
        apiData = response.data.data.approved_sales;
      } else if (response?.data?.approved_sales) {
        apiData = response.data.approved_sales;
      } else if (response?.approved_sales) {
        apiData = response.approved_sales;
      } else if (Array.isArray(response)) {
        apiData = response;
      } else if (response?.data && Array.isArray(response.data)) {
        apiData = response.data;
      }

      
      // Filter for pharmacist-approved invoices AND include pending approvals
      const formattedHistory = apiData
        .filter(invoice => invoice !== null && invoice !== undefined)
        .map(invoice => {
          // Check if it needs pharmacist approval (from notifications data)
          const needsPharmacistApproval = invoice.pharmacist_approved === false || 
                                         invoice.pharmacist_approved === null ||
                                         !invoice.pharmacist_approved_at;
          
          return {
            id: invoice.id,
            invoice_number: invoice.invoice_number,
            customer_name: invoice.customer_name || 'N/A',
            customer_phone: invoice.customer_phone || 'N/A',
            total_amount: parseFloat(invoice.total_amount || 0),
            paid_amount: parseFloat(invoice.paid_amount || 0),
            due_amount: parseFloat(invoice.due_amount || 0),
            payment_method: invoice.payment_method || 'UNKNOWN',
            payment_status: invoice.payment_status || 'PENDING',
            pharmacist_approved: invoice.pharmacist_approved === true,
            pharmacist_approved_at: invoice.pharmacist_approved_at,
            accountant_approved: invoice.accountant_approved === true,
            owner_approved: invoice.owner_approved === true,
            status: invoice.status || 'PENDING',
            due_date: invoice.due_date,
            created_at: invoice.createdAt || invoice.created_at,
            updated_at: invoice.updatedAt || invoice.updated_at,
            notes: invoice.notes,
            // Additional fields for display
            approval_status: invoice.pharmacist_approved ? 'APPROVED' : 
                           needsPharmacistApproval ? 'PENDING_APPROVAL' : 'PENDING',
            approval_date: invoice.pharmacist_approved_at || invoice.updatedAt || invoice.createdAt,
            is_pending_approval: needsPharmacistApproval
          };
        });

      
      
      setHistory(formattedHistory);
      setFilteredHistory(formattedHistory);
    } catch (error) {
      console.error('Failed to load pharmacist history:', error);
      
      // Check if error is due to missing 'advanced_reports' feature
      if (error?.response?.status === 403 || 
          error?.response?.data?.detail?.includes('advanced_reports') ||
          error?.response?.data?.detail?.includes('does not include')) {
        
        // Extract tenant ID from localStorage or context
        const tenant = localStorage.getItem('selectedTenant');
        if (tenant) {
          try {
            const tenantData = JSON.parse(tenant);
            setTenantId(tenantData.id);
          } catch (e) {
            setTenantId(tenant);
          }
        }
        
        // Show upgrade modal
        setShowUpgradeModal(true);
        toast.error('Advanced Reports feature requires an upgrade');
      } else {
        toast.error('Failed to load approval history');
      }
      
      // Set empty array on error
      setHistory([]);
      setFilteredHistory([]);
    } finally {
      setLoading(false);
    }
  };

  const filterHistory = () => {
    let filtered = [...history];

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(item =>
        (item.invoice_number?.toLowerCase() || '').includes(term) ||
        (item.customer_name?.toLowerCase() || '').includes(term) ||
        (item.customer_phone?.toLowerCase() || '').includes(term)
      );
    }

    // Status filter
    if (statusFilter !== 'ALL') {
      switch (statusFilter) {
        case 'APPROVED':
          filtered = filtered.filter(item => item.pharmacist_approved === true);
          break;
        case 'PENDING_APPROVAL':
          filtered = filtered.filter(item => item.is_pending_approval === true);
          break;
        case 'PENDING':
          filtered = filtered.filter(item => !item.pharmacist_approved && !item.is_pending_approval);
          break;
        default:
          filtered = filtered.filter(item => item.payment_status === statusFilter);
          break;
      }
    }

    // Payment method filter
    if (paymentMethodFilter !== 'ALL') {
      filtered = filtered.filter(item => item.payment_method === paymentMethodFilter);
    }

    // Date filter - Use approval_date if available, otherwise use created_at
    if (dateFilter !== 'ALL') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - today.getDay());
      
      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      
      const startOfYear = new Date(today.getFullYear(), 0, 1);

      filtered = filtered.filter(item => {
        const dateToCheck = item.approval_date || item.created_at;
        if (!dateToCheck) return false;
        
        const targetDate = new Date(dateToCheck);
        
        switch (dateFilter) {
          case 'TODAY':
            return targetDate >= today;
          case 'THIS_WEEK':
            return targetDate >= startOfWeek;
          case 'THIS_MONTH':
            return targetDate >= startOfMonth;
          case 'THIS_YEAR':
            return targetDate >= startOfYear;
          default:
            return true;
        }
      });
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue = a[sortConfig.key];
      let bValue = b[sortConfig.key];
      
      // Handle missing values
      if (aValue === undefined || aValue === null) aValue = '';
      if (bValue === undefined || bValue === null) bValue = '';
      
      // Handle date comparisons
      if (sortConfig.key.includes('date') || 
          sortConfig.key.includes('approved_at') || 
          sortConfig.key.includes('created_at') ||
          sortConfig.key.includes('updated_at')) {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }
      
      // Handle numeric comparisons
      if (sortConfig.key.includes('amount')) {
        aValue = parseFloat(aValue) || 0;
        bValue = parseFloat(bValue) || 0;
      }

      if (aValue < bValue) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });

    setFilteredHistory(filtered);
  };

  const handleSort = (key) => {
    setSortConfig(prevConfig => ({
      key,
      direction: prevConfig.key === key && prevConfig.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const getStatusBadge = (invoice) => {
    // Check if overdue
    const dueDate = new Date(invoice.due_date);
    const today = new Date();
    const isOverdue = dueDate < today && invoice.due_amount > 0;

    if (isOverdue) {
      return (
        <Badge className="bg-red-100 text-red-800 hover:bg-red-100 flex items-center gap-1">
          <Clock className="h-3 w-3" />
          Overdue
        </Badge>
      );
    }

    switch (invoice.payment_status) {
      case 'PAID':
        return (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-100 flex items-center gap-1">
            <CheckCircle className="h-3 w-3" />
            Paid
          </Badge>
        );
      case 'PARTIAL':
        return (
          <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100 flex items-center gap-1">
            <DollarSign className="h-3 w-3" />
            Partial
          </Badge>
        );
      case 'PENDING':
        return (
          <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100 flex items-center gap-1">
            <Clock className="h-3 w-3" />
            Pending
          </Badge>
        );
      default:
        return <Badge variant="outline">{invoice.payment_status || 'Unknown'}</Badge>;
    }
  };

  const getApprovalBadge = (invoice) => {
    if (invoice.pharmacist_approved) {
      return (
        <Badge className="bg-green-100 text-green-800 hover:bg-green-100 flex items-center gap-1">
          <CheckCircle className="h-3 w-3" />
          Approved
        </Badge>
      );
    } else if (invoice.is_pending_approval) {
      return (
        <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-100 flex items-center gap-1">
          <Clock className="h-3 w-3" />
          Needs Approval
        </Badge>
      );
    } else {
      return (
        <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100 flex items-center gap-1">
          <Clock className="h-3 w-3" />
          Processing
        </Badge>
      );
    }
  };

  const getPaymentMethodBadge = (method) => {
    switch (method) {
      case 'MOBILE_MONEY':
        return <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-100">Mobile Money</Badge>;
      case 'CARD':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Card</Badge>;
      case 'CASH':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Cash</Badge>;
      default:
        return <Badge variant="outline">{method || 'Unknown'}</Badge>;
    }
  };

  const viewInvoiceDetails = (invoiceId) => {
    navigate(`/pharmacist/invoice/${invoiceId}`);
  };

  const exportHistory = () => {
    if (filteredHistory.length === 0) {
      toast.error('No data to export');
      return;
    }

    try {
      const csvContent = [
        ['Invoice Number', 'Customer', 'Phone', 'Total Amount', 'Paid Amount', 'Due Amount', 
         'Payment Method', 'Payment Status', 'Pharmacist Approved', 'Approval Date', 'Due Date', 'Notes'],
        ...filteredHistory.map(item => [
          item.invoice_number,
          item.customer_name,
          item.customer_phone,
          formatCurrency(item.total_amount),
          formatCurrency(item.paid_amount),
          formatCurrency(item.due_amount),
          item.payment_method,
          item.payment_status,
          item.pharmacist_approved ? 'Yes' : 'No',
          formatDateTime(item.approval_date),
          formatDate(item.due_date),
          item.notes || ''
        ])
      ].map(row => row.join(',')).join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `pharmacist-approval-history-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast.success('History exported successfully');
    } catch (error) {
      console.error('Export failed:', error);
      toast.error('Failed to export history');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'Invalid Date';
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return 'N/A';
    }
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'Invalid Date';
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'N/A';
    }
  };

  const refreshHistory = () => {
    loadHistory();
    toast.success('History refreshed');
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <div className="ml-3 text-lg">Loading approval history...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Upgrade Modal for Advanced Reports */}
      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => handleUpgradeModalClose()}
        tenantId={tenantId}
        title="Advanced Reports Feature Locked"
        description="The approval history and advanced reports feature requires a plan upgrade. Choose a plan that includes advanced reporting capabilities."
        ctaText="Upgrade Plan"
      />

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">Pharmacist Approval History</h1>
            <p className="text-gray-600">Track all invoices reviewed and approved by pharmacist</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={refreshHistory}>
              Refresh
            </Button>
            <Button onClick={exportHistory} disabled={filteredHistory.length === 0}>
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Approvals</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {history.filter(item => item.pharmacist_approved).length}
              </div>
              <p className="text-xs text-muted-foreground">Invoices approved</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Pending Approval</CardTitle>
              <Clock className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
                {history.filter(item => item.is_pending_approval).length}
              </div>
              <p className="text-xs text-muted-foreground">Needs review</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Partial Payments</CardTitle>
              <DollarSign className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {history.filter(item => item.payment_status === 'PARTIAL').length}
              </div>
              <p className="text-xs text-muted-foreground">In progress</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Value</CardTitle>
              <FileText className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(history.reduce((sum, item) => sum + (item.total_amount || 0), 0))}
              </div>
              <p className="text-xs text-muted-foreground">Total invoice value</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters Card */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <CardTitle>Invoice Approval History</CardTitle>
                <CardDescription>
                  {filteredHistory.length} invoice(s) found • Sorted by {sortConfig.key.replace(/_/g, ' ')} ({sortConfig.direction})
                </CardDescription>
              </div>
              <div className="flex items-center space-x-2">
                <Search className="h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search invoices, customers, or phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-48 sm:w-64"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 flex-wrap">
                <div className="flex items-center space-x-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full sm:w-[180px]">
                      <SelectValue placeholder="Status Filter" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Status</SelectItem>
                      <SelectItem value="APPROVED">Approved</SelectItem>
                      <SelectItem value="PENDING_APPROVAL">Needs Approval</SelectItem>
                      <SelectItem value="PENDING">Pending</SelectItem>
                      <SelectItem value="PAID">Paid</SelectItem>
                      <SelectItem value="PARTIAL">Partially Paid</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center space-x-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <Select value={paymentMethodFilter} onValueChange={setPaymentMethodFilter}>
                    <SelectTrigger className="w-full sm:w-[180px]">
                      <SelectValue placeholder="Payment Method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Methods</SelectItem>
                      <SelectItem value="CASH">Cash</SelectItem>
                      <SelectItem value="CARD">Card</SelectItem>
                      <SelectItem value="MOBILE_MONEY">Mobile Money</SelectItem>
                      <SelectItem value="UNKNOWN">Unknown</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <Select value={dateFilter} onValueChange={setDateFilter}>
                    <SelectTrigger className="w-full sm:w-[180px]">
                      <SelectValue placeholder="Date Range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Dates</SelectItem>
                      <SelectItem value="TODAY">Today</SelectItem>
                      <SelectItem value="THIS_WEEK">This Week</SelectItem>
                      <SelectItem value="THIS_MONTH">This Month</SelectItem>
                      <SelectItem value="THIS_YEAR">This Year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* History Table */}
            {filteredHistory.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 mx-auto text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">No invoices found</h3>
                <p className="text-muted-foreground">
                  {searchTerm || statusFilter !== 'ALL' || paymentMethodFilter !== 'ALL' || dateFilter !== 'ALL'
                    ? 'Try adjusting your filters'
                    : 'No approval history recorded yet'}
                </p>
              </div>
            ) : (
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="cursor-pointer hover:bg-gray-50" onClick={() => handleSort('invoice_number')}>
                        <div className="flex items-center gap-1">
                          Invoice #
                          <ArrowUpDown className="h-3 w-3" />
                        </div>
                      </TableHead>
                      <TableHead>Approval Status</TableHead>
                      <TableHead className="cursor-pointer hover:bg-gray-50" onClick={() => handleSort('customer_name')}>
                        <div className="flex items-center gap-1">
                          Customer
                          <ArrowUpDown className="h-3 w-3" />
                        </div>
                      </TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead className="cursor-pointer hover:bg-gray-50" onClick={() => handleSort('total_amount')}>
                        <div className="flex items-center gap-1">
                          Amount
                          <ArrowUpDown className="h-3 w-3" />
                        </div>
                      </TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead>Payment Status</TableHead>
                      <TableHead className="cursor-pointer hover:bg-gray-50" onClick={() => handleSort('pharmacist_approved_at')}>
                        <div className="flex items-center gap-1">
                          Approval Date
                          <ArrowUpDown className="h-3 w-3" />
                        </div>
                      </TableHead>
                      <TableHead className="cursor-pointer hover:bg-gray-50" onClick={() => handleSort('due_date')}>
                        <div className="flex items-center gap-1">
                          Due Date
                          <ArrowUpDown className="h-3 w-3" />
                        </div>
                      </TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredHistory.map((item) => (
                      <TableRow key={item.id} className="hover:bg-gray-50">
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-blue-500" />
                            <span>{item.invoice_number}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {getApprovalBadge(item)}
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{item.customer_name}</div>
                            <div className="text-xs text-muted-foreground">
                              Created: {formatDate(item.created_at)}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            <span>{item.customer_phone}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="font-bold">{formatCurrency(item.total_amount)}</div>
                            <div className="text-xs space-y-0.5">
                              <div className="text-green-600">
                                Paid: {formatCurrency(item.paid_amount)}
                              </div>
                              {item.due_amount > 0 && (
                                <div className="text-amber-600">
                                  Due: {formatCurrency(item.due_amount)}
                                </div>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {getPaymentMethodBadge(item.payment_method)}
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(item)}
                        </TableCell>
                        <TableCell>
                          {item.pharmacist_approved_at ? (
                            <div className="space-y-1">
                              <div>{formatDate(item.pharmacist_approved_at)}</div>
                              <div className="text-xs text-muted-foreground">
                                {new Date(item.pharmacist_approved_at).toLocaleTimeString([], { 
                                  hour: '2-digit', 
                                  minute: '2-digit' 
                                })}
                              </div>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">Not approved</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className={item.due_date && new Date(item.due_date) < new Date() && item.due_amount > 0 
                            ? 'text-red-600 font-medium' 
                            : ''}>
                            {formatDate(item.due_date)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => viewInvoiceDetails(item.id)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};
