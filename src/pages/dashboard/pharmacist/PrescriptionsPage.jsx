import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Badge } from '../../../components/ui/badge';
import { Textarea } from '../../../components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../../components/ui/dialog';
import { Alert, AlertDescription } from '../../../components/ui/alert';
import { salesService } from '../../../services/sales.service';
import { paymentService } from '../../../services/payment.service';
import { FileText, Eye, Search, Calendar, DollarSign, User, Download, Printer, Filter, ExternalLink, CheckCircle, XCircle, AlertCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { pharmacistService } from '../../../services/pharmacist.service';
import { formatCurrency as formatCurrencyAmount } from '../../../utils/currency';
import { useCurrency } from '../../../hooks/useCurrency';

export const InvoicesPage = () => {
  const { currency, resolveCurrencyFromApi } = useCurrency();
  const [invoices, setInvoices] = useState([]);
  const [paymentRequests, setPaymentRequests] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [paymentFilter, setPaymentFilter] = useState('ALL');
  const [approvalFilter, setApprovalFilter] = useState('ALL');
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [selectedPaymentRequest, setSelectedPaymentRequest] = useState(null);
  const [showInvoiceDialog, setShowInvoiceDialog] = useState(false);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [approvalNotes, setApprovalNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingPaymentRequests, setLoadingPaymentRequests] = useState(false);
  const [activeTab, setActiveTab] = useState('invoices'); // 'invoices' or 'approvals'
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    loadInvoicesData();
    loadPaymentRequests();
  }, []);

  const fetchInvoiceItems = async (invoiceId) => {
    try {
      const response = await pharmacistService.getInvoiceItems(invoiceId);
      return response?.data || [];
    } catch (error) {
      console.error(`Failed to fetch items for invoice ${invoiceId}:`, error);
      return [];
    }
  };

  const loadInvoicesData = async () => {
    try {
      setLoading(true);
      
      const [invoicesRes] = await Promise.all([
        pharmacistService.getInvoicesList()
      ]);

      console.log('API Response:', invoicesRes);
      resolveCurrencyFromApi(invoicesRes, 'USD');
      
      // Extract invoices from the results array
      const invoicesData = invoicesRes?.results || [];
      
      if (invoicesData.length === 0) {
        console.log('No invoices found in response');
        setInvoices([]);
        setLoading(false);
        return;
      }

      // Fetch items for each invoice
      const formattedInvoices = await Promise.all(
        invoicesData.map(async (invoice) => {
          // Fetch items for this invoice
          const items = await fetchInvoiceItems(invoice.id);
          
          return {
            id: invoice.id,
            invoiceNumber: invoice.invoiceNumber || `INV-${invoice.id?.substring(0, 8)}`,
            customerName: invoice.customerName || 'Walk-in Customer',
            customerPhone: invoice.customerPhone || 'N/A',
            customerEmail: invoice.customerEmail || '',
            customerAddress: invoice.customerAddress || '',
            items: items.map(item => ({
              id: item.id,
              name: item.medicineName || item.productName || 'Unknown Item',
              quantity: item.quantity || 0,
              unitPrice: parseFloat(item.unitPrice || 0),
              totalPrice: parseFloat(item.totalPrice || 0),
              type: item.medicineId ? 'MEDICINE' : 'PRODUCT'
            })),
            subtotal: parseFloat(invoice.totalAmount || 0),
            discount: parseFloat(invoice.discount || 0),
            tax: parseFloat(invoice.taxAmount || 0),
            totalAmount: parseFloat(invoice.totalAmount || 0),
            paidAmount: parseFloat(invoice.paidAmount || 0),
            dueAmount: parseFloat(invoice.dueAmount || 0),
            invoiceDate: invoice.createdAt || new Date().toISOString(),
            dueDate: invoice.dueDate || '',
            paymentMethod: invoice.paymentMethod || 'CASH',
            paymentOption: invoice.paymentOption || 'FULL',
            paymentStatus: determinePaymentStatus(invoice),
            approvalStatus: invoice.approvalStatus || 'PENDING_APPROVAL',
            status: invoice.status || 'COMPLETED',
            notes: invoice.notes || '',
            issuedBy: invoice.approvedByName || 'System',
            approvedBy: invoice.approvedBy || '',
            approvedByName: invoice.approvedByName || '',
            approvedByRole: invoice.approvedByRole || '',
            itemCount: invoice.itemCount || items.length,
            isPaid: parseFloat(invoice.paidAmount || 0) >= parseFloat(invoice.totalAmount || 0),
            original: invoice
          };
        })
      );

      console.log('Formatted invoices:', formattedInvoices);
      setInvoices(formattedInvoices);
    } catch (error) {
      console.error('Failed to load invoices:', error);
      toast.error('Failed to load invoices data');
    } finally {
      setLoading(false);
    }
  };

  const loadPaymentRequests = async () => {
    try {
      setLoadingPaymentRequests(true);
      const response = await pharmacistService.getPendingInvoices();
      setPaymentRequests(response?.data || []);
    } catch (error) {
      console.error('Failed to load payment requests:', error);
      toast.error('Failed to load payment requests');
    } finally {
      setLoadingPaymentRequests(false);
    }
  };

  const determinePaymentStatus = (invoice) => {
    const total = parseFloat(invoice.totalAmount || 0);
    const paid = parseFloat(invoice.paidAmount || 0);
    const due = parseFloat(invoice.dueAmount || 0);
    
    // Check payment option first
    if (invoice.paymentOption === 'FULL') return 'PAID';
    if (invoice.paymentOption === 'PARTIAL') return 'PARTIAL';
    
    // Fallback to amount comparison
    if (paid >= total) return 'PAID';
    if (paid > 0 && paid < total) return 'PARTIAL';
    if (due > 0 && due === total) return 'UNPAID';
    
    return invoice.paymentStatus || 'UNPAID';
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'PAID': return 'bg-green-100 text-green-800';
      case 'PARTIAL': return 'bg-blue-100 text-blue-800';
      case 'UNPAID': return 'bg-red-100 text-red-800';
      case 'OVERDUE': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getApprovalStatusColor = (status) => {
    switch (status) {
      case 'APPROVED': return 'bg-green-100 text-green-800';
      case 'PARTIAL_APPROVED': return 'bg-yellow-100 text-yellow-800';
      case 'PENDING_APPROVAL': return 'bg-orange-100 text-orange-800';
      case 'REJECTED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'COMPLETED': return 'bg-green-100 text-green-800';
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      case 'REFUNDED': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const approvePayment = async (invoiceId, isFullApproval = true) => {
    try {
      const data = {
        approval_notes: approvalNotes,
        approved_by: localStorage.getItem('userId') || 'admin',
        approved_at: new Date().toISOString()
      };

      await pharmacistService.approveInvoice(invoiceId, data);
  
      toast.success(`Payment ${isFullApproval ? 'fully approved' : 'approved'} successfully`);
      
      // Refresh data
      loadInvoicesData();
      loadPaymentRequests();
      
      setShowPaymentDialog(false);
      setApprovalNotes('');
    } catch (error) {
      console.error('Payment approval error:', error);
      toast.error('Failed to approve payment');
    }
  };

  const approveAllPayments = async () => {
    try {
      if (!window.confirm('Are you sure you want to approve ALL pending payments?')) return;
      
      await pharmacistService.approveAllInvoices();
      
      toast.success('All payments approved successfully');
      
      // Refresh data
      loadInvoicesData();
      loadPaymentRequests();
    } catch (error) {
      console.error('Approve all payments error:', error);
      toast.error('Failed to approve all payments');
    }
  };

  const markAsPaid = async (invoiceId) => {
    try {
      const invoice = invoices.find(i => i.id === invoiceId);
      await salesService.update(invoiceId, {
        payment_status: 'PAID',
        paid_amount: invoice?.totalAmount,
        due_amount: 0,
        payment_option: 'FULL'
      });

      toast.success('Invoice marked as paid');
      loadInvoicesData();
    } catch (error) {
      console.error('Failed to mark as paid:', error);
      toast.error('Failed to update invoice');
    }
  };

  const cancelInvoice = async (invoiceId) => {
    try {
      if (!window.confirm('Are you sure you want to cancel this invoice?')) return;
      
      await salesService.update(invoiceId, {
        status: 'CANCELLED'
      });

      toast.success('Invoice cancelled');
      loadInvoicesData();
    } catch (error) {
      console.error('Failed to cancel invoice:', error);
      toast.error('Failed to cancel invoice');
    }
  };

  const downloadInvoice = async (invoice) => {
    try {
      toast.info('Downloading invoice...');
      
      // Create a formatted invoice for download
      const downloadData = {
        invoiceNumber: invoice.invoiceNumber,
        customerName: invoice.customerName,
        customerPhone: invoice.customerPhone,
        customerEmail: invoice.customerEmail,
        date: new Date(invoice.invoiceDate).toLocaleString(),
        items: invoice.items,
        subtotal: invoice.subtotal,
        discount: invoice.discount,
        tax: invoice.tax,
        totalAmount: invoice.totalAmount,
        paidAmount: invoice.paidAmount,
        dueAmount: invoice.dueAmount,
        paymentMethod: invoice.paymentMethod,
        paymentStatus: invoice.paymentStatus,
        approvalStatus: invoice.approvalStatus
      };
      
      const blob = new Blob([JSON.stringify(downloadData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${invoice.invoiceNumber}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast.success('Invoice downloaded successfully');
    } catch (error) {
      console.error('Download failed:', error);
      toast.error('Failed to download invoice');
    }
  };

  const printInvoice = (invoice) => {
    toast.info('Print feature coming soon');
    // Implement print functionality
  };

  const openInvoiceDialog = (invoice) => {
    setSelectedInvoice(invoice);
    setShowInvoiceDialog(true);
  };

  const openPaymentDialog = (paymentRequest) => {
    setSelectedPaymentRequest(paymentRequest);
    setShowPaymentDialog(true);
  };

  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = 
      (invoice.customerName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (invoice.invoiceNumber || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (invoice.items || []).some(item => (item.name || '').toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === 'ALL' || invoice.status === statusFilter;
    const matchesPayment = paymentFilter === 'ALL' || invoice.paymentStatus === paymentFilter;
    const matchesApproval = approvalFilter === 'ALL' || invoice.approvalStatus === approvalFilter;
    
    // Date filter
    const invoiceDate = new Date(invoice.invoiceDate);
    const startDate = new Date(dateRange.start);
    const endDate = new Date(dateRange.end);
    endDate.setHours(23, 59, 59, 999); // Include entire end day
    
    const matchesDate = invoiceDate >= startDate && invoiceDate <= endDate;
    
    return matchesSearch && matchesStatus && matchesPayment && matchesApproval && matchesDate;
  });

  const pendingApprovalInvoices = invoices.filter(inv => 
    inv.approvalStatus === 'PENDING_APPROVAL'
  );

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString() + ' ' + 
             new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return 'Invalid Date';
    }
  };

  const formatCurrency = (amount) => {
    return formatCurrencyAmount(amount, currency || 'USD');
  };

  const calculateStats = () => {
    const today = new Date().toDateString();
    const total = invoices.length;
    const paid = invoices.filter(i => i.paymentStatus === 'PAID').length;
    const pending = invoices.filter(i => i.paymentStatus === 'UNPAID').length;
    const partial = invoices.filter(i => i.paymentStatus === 'PARTIAL').length;
    const todayInvoices = invoices.filter(i => 
      new Date(i.invoiceDate).toDateString() === today
    ).length;
    const totalRevenue = invoices.reduce((sum, i) => sum + (i.totalAmount || 0), 0);
    const totalPaid = invoices.reduce((sum, i) => sum + (i.paidAmount || 0), 0);
    const totalDue = invoices.reduce((sum, i) => sum + (i.dueAmount || 0), 0);
    const pendingApproval = pendingApprovalInvoices.length;
    
    return {
      total, paid, pending, partial, todayInvoices, totalRevenue, totalPaid, totalDue, pendingApproval
    };
  };

  const stats = calculateStats();

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 p-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Invoice & Payment Management</h1>
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="text-red-600 border-red-200 bg-red-50">
              {pendingApprovalInvoices.length} Pending Approval
            </Badge>
            <Button onClick={loadInvoicesData} variant="outline" size="sm">
              Refresh
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('invoices')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'invoices'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <FileText className="h-4 w-4 inline mr-2" />
              Invoices ({invoices.length})
            </button>
            <button
              onClick={() => setActiveTab('approvals')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'approvals'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <AlertCircle className="h-4 w-4 inline mr-2" />
              Payment Approvals ({pendingApprovalInvoices.length})
            </button>
          </nav>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Invoices</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
              <p className="text-xs text-muted-foreground">
                {stats.todayInvoices} today
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(stats.totalRevenue)}</div>
              <p className="text-xs text-muted-foreground">
                {formatCurrency(stats.totalPaid)} collected
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Outstanding</CardTitle>
              <DollarSign className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {formatCurrency(stats.totalDue)}
              </div>
              <p className="text-xs text-muted-foreground">
                {stats.pending} unpaid invoices
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Pending Approval</CardTitle>
              <Clock className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                {stats.pendingApproval}
              </div>
              <p className="text-xs text-muted-foreground">
                Requires action
              </p>
            </CardContent>
          </Card>
        </div>

        {activeTab === 'invoices' ? (
          <>
            {/* Filters */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Filter className="h-5 w-5 mr-2" />
                  Filters
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Search</label>
                    <div className="relative">
                      <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search invoice, customer..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-8"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-1">Status</label>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="w-full px-3 py-2 border rounded-md"
                    >
                      <option value="ALL">All Status</option>
                      <option value="COMPLETED">Completed</option>
                      <option value="PENDING">Pending</option>
                      <option value="CANCELLED">Cancelled</option>
                      <option value="REFUNDED">Refunded</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-1">Payment Status</label>
                    <select
                      value={paymentFilter}
                      onChange={(e) => setPaymentFilter(e.target.value)}
                      className="w-full px-3 py-2 border rounded-md"
                    >
                      <option value="ALL">All Payments</option>
                      <option value="PAID">Paid</option>
                      <option value="UNPAID">Unpaid</option>
                      <option value="PARTIAL">Partial</option>
                      <option value="OVERDUE">Overdue</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-1">Approval Status</label>
                    <select
                      value={approvalFilter}
                      onChange={(e) => setApprovalFilter(e.target.value)}
                      className="w-full px-3 py-2 border rounded-md"
                    >
                      <option value="ALL">All Approvals</option>
                      <option value="APPROVED">Approved</option>
                      <option value="PENDING_APPROVAL">Pending Approval</option>
                      <option value="PARTIAL_APPROVED">Partially Approved</option>
                      <option value="REJECTED">Rejected</option>
                    </select>
                  </div>
                  
                  <div className="md:col-span-4">
                    <label className="block text-sm font-medium mb-1">Date Range</label>
                    <div className="flex space-x-2">
                      <Input
                        type="date"
                        value={dateRange.start}
                        onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
                        className="flex-1"
                      />
                      <Input
                        type="date"
                        value={dateRange.end}
                        onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
                        className="flex-1"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Invoices Table */}
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Invoice Records</CardTitle>
                  <div className="text-sm text-muted-foreground">
                    Showing {filteredInvoices.length} of {invoices.length} invoices
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {filteredInvoices.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No invoices found
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Invoice #</TableHead>
                          <TableHead>Customer</TableHead>
                          <TableHead>Items</TableHead>
                          <TableHead>Total Amount</TableHead>
                          <TableHead>Paid</TableHead>
                          <TableHead>Due</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Payment</TableHead>
                          <TableHead>Approval</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredInvoices.map((invoice) => (
                          <TableRow key={invoice.id} className="hover:bg-gray-50">
                            <TableCell className="font-medium">
                              <div className="flex items-center">
                                <FileText className="h-4 w-4 mr-2 text-muted-foreground" />
                                {invoice.invoiceNumber}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div>
                                <div className="font-medium">{invoice.customerName}</div>
                                <div className="text-xs text-muted-foreground">
                                  {invoice.customerPhone}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="max-w-xs">
                                <div className="text-sm">
                                  {invoice.items && invoice.items.length > 0 ? (
                                    <>
                                      {invoice.items.slice(0, 2).map((item, index) => (
                                        <div key={index} className="truncate">
                                          <span className="font-medium">{item.name}</span>
                                          <span className="text-muted-foreground ml-2">x{item.quantity}</span>
                                        </div>
                                      ))}
                                      {invoice.items.length > 2 && (
                                        <div className="text-xs text-muted-foreground">
                                          +{invoice.items.length - 2} more items
                                        </div>
                                      )}
                                    </>
                                  ) : (
                                    <span className="text-muted-foreground">No items</span>
                                  )}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="font-bold">
                              {formatCurrency(invoice.totalAmount)}
                            </TableCell>
                            <TableCell>
                              <span className="text-green-600 font-medium">
                                {formatCurrency(invoice.paidAmount)}
                              </span>
                            </TableCell>
                            <TableCell>
                              <span className={invoice.dueAmount > 0 ? "text-red-600 font-medium" : "text-green-600 font-medium"}>
                                {formatCurrency(invoice.dueAmount)}
                              </span>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm">
                                {formatDate(invoice.invoiceDate)}
                              </div>
                              {invoice.dueDate && (
                                <div className="text-xs text-muted-foreground">
                                  Due: {formatDate(invoice.dueDate)}
                                </div>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-col space-y-1">
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPaymentStatusColor(invoice.paymentStatus)}`}>
                                  {invoice.paymentStatus}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {invoice.paymentMethod}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getApprovalStatusColor(invoice.approvalStatus)}`}>
                                {invoice.approvalStatus.replace('_', ' ')}
                              </span>
                            </TableCell>
                            <TableCell>
                              <div className="flex space-x-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => openInvoiceDialog(invoice)}
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => downloadInvoice(invoice)}
                                >
                                  <Download className="h-4 w-4" />
                                </Button>
                                {invoice.approvalStatus === 'PENDING_APPROVAL' && (
                                  <Button
                                    size="sm"
                                    variant="default"
                                    onClick={() => openPaymentDialog(invoice)}
                                    className="bg-green-600 hover:bg-green-700"
                                  >
                                    <CheckCircle className="h-4 w-4" />
                                  </Button>
                                )}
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
          </>
        ) : (
          /* Payment Approvals Tab */
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Payment Approval Requests</CardTitle>
                <div className="flex space-x-2">
                  <Button
                    variant="default"
                    onClick={approveAllPayments}
                    className="bg-green-600 hover:bg-green-700"
                    disabled={pendingApprovalInvoices.length === 0}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Approve All ({pendingApprovalInvoices.length})
                  </Button>
                  <Button
                    variant="outline"
                    onClick={loadPaymentRequests}
                    disabled={loadingPaymentRequests}
                  >
                    Refresh
                  </Button>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                {pendingApprovalInvoices.length} invoices require approval
              </p>
            </CardHeader>
            <CardContent>
              {pendingApprovalInvoices.length === 0 ? (
                <Alert className="bg-green-50 border-green-200">
                  <AlertCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-700">
                    All payments have been approved! No pending requests.
                  </AlertDescription>
                </Alert>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Invoice #</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Payment Method</TableHead>
                        <TableHead>Created At</TableHead>
                        <TableHead>Approval Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pendingApprovalInvoices.map((invoice) => (
                        <TableRow key={invoice.id} className="hover:bg-gray-50">
                          <TableCell className="font-medium">
                            {invoice.invoiceNumber}
                          </TableCell>
                          <TableCell>
                            <div>
                              <div className="font-medium">{invoice.customerName}</div>
                              <div className="text-xs text-muted-foreground">
                                {invoice.customerPhone}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="font-bold">
                            {formatCurrency(invoice.totalAmount)}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {invoice.paymentMethod}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {formatDate(invoice.invoiceDate)}
                          </TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getApprovalStatusColor(invoice.approvalStatus)}`}>
                              {invoice.approvalStatus.replace('_', ' ')}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => openInvoiceDialog(invoice)}
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                View
                              </Button>
                              <Button
                                size="sm"
                                variant="default"
                                onClick={() => openPaymentDialog(invoice)}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                <CheckCircle className="h-4 w-4 mr-1" />
                                Approve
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
        )}

        {/* Invoice Details Dialog */}
        <Dialog open={showInvoiceDialog} onOpenChange={setShowInvoiceDialog}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between">
                <span>Invoice Details - {selectedInvoice?.invoiceNumber}</span>
                <div className="flex space-x-2">
                  <Button size="sm" variant="outline" onClick={() => printInvoice(selectedInvoice)}>
                    <Printer className="h-4 w-4 mr-1" />
                    Print
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => downloadInvoice(selectedInvoice)}>
                    <Download className="h-4 w-4 mr-1" />
                    Download
                  </Button>
                </div>
              </DialogTitle>
            </DialogHeader>
            {selectedInvoice && (
              <div className="space-y-6">
                {/* Header */}
                <div className="grid grid-cols-2 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center">
                        <User className="h-5 w-5 mr-2" />
                        Customer Information
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div><strong>Name:</strong> {selectedInvoice.customerName}</div>
                        <div><strong>Phone:</strong> {selectedInvoice.customerPhone}</div>
                        {selectedInvoice.customerEmail && (
                          <div><strong>Email:</strong> {selectedInvoice.customerEmail}</div>
                        )}
                        {selectedInvoice.customerAddress && (
                          <div><strong>Address:</strong> {selectedInvoice.customerAddress}</div>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center">
                        <FileText className="h-5 w-5 mr-2" />
                        Invoice Information
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div><strong>Invoice Date:</strong> {formatDate(selectedInvoice.invoiceDate)}</div>
                        {selectedInvoice.dueDate && (
                          <div><strong>Due Date:</strong> {formatDate(selectedInvoice.dueDate)}</div>
                        )}
                        <div><strong>Issued By:</strong> {selectedInvoice.issuedBy}</div>
                        <div><strong>Payment Method:</strong> {selectedInvoice.paymentMethod}</div>
                        {selectedInvoice.approvedByName && (
                          <div><strong>Approved By:</strong> {selectedInvoice.approvedByName} ({selectedInvoice.approvedByRole})</div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Items Table */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Invoice Items</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {selectedInvoice.items && selectedInvoice.items.length > 0 ? (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Item</TableHead>
                            <TableHead>Quantity</TableHead>
                            <TableHead>Unit Price</TableHead>
                            <TableHead>Total</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {selectedInvoice.items.map((item, index) => (
                            <TableRow key={index}>
                              <TableCell className="font-medium">
                                <div>
                                  {item.name}
                                  <Badge variant="outline" className="ml-2 text-xs">
                                    {item.type}
                                  </Badge>
                                </div>
                              </TableCell>
                              <TableCell>{item.quantity}</TableCell>
                              <TableCell>{formatCurrency(item.unitPrice)}</TableCell>
                              <TableCell className="font-medium">
                                {formatCurrency(item.totalPrice)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    ) : (
                      <p className="text-center py-4 text-muted-foreground">No items found for this invoice</p>
                    )}
                  </CardContent>
                </Card>

                {/* Summary */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Invoice Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Subtotal:</span>
                          <span>{formatCurrency(selectedInvoice.subtotal)}</span>
                        </div>
                        {selectedInvoice.discount > 0 && (
                          <div className="flex justify-between">
                            <span>Discount:</span>
                            <span className="text-green-600">-{formatCurrency(selectedInvoice.discount)}</span>
                          </div>
                        )}
                        {selectedInvoice.tax > 0 && (
                          <div className="flex justify-between">
                            <span>Tax:</span>
                            <span>+{formatCurrency(selectedInvoice.tax)}</span>
                          </div>
                        )}
                        <div className="flex justify-between text-lg font-bold pt-2 border-t">
                          <span>Total Amount:</span>
                          <span>{formatCurrency(selectedInvoice.totalAmount)}</span>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Paid Amount:</span>
                          <span className="text-green-600">{formatCurrency(selectedInvoice.paidAmount)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Due Amount:</span>
                          <span className={selectedInvoice.dueAmount > 0 ? "text-red-600" : "text-green-600"}>
                            {formatCurrency(selectedInvoice.dueAmount)}
                          </span>
                        </div>
                        <div className="pt-2">
                          <div className="flex items-center space-x-2">
                            <span>Payment Status:</span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPaymentStatusColor(selectedInvoice.paymentStatus)}`}>
                              {selectedInvoice.paymentStatus}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2 mt-1">
                            <span>Approval Status:</span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getApprovalStatusColor(selectedInvoice.approvalStatus)}`}>
                              {selectedInvoice.approvalStatus.replace('_', ' ')}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2 mt-1">
                            <span>Invoice Status:</span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedInvoice.status)}`}>
                              {selectedInvoice.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Actions and Notes */}
                <div className="grid grid-cols-2 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Actions</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {selectedInvoice.paymentStatus !== 'PAID' && (
                          <Button
                            className="w-full bg-green-600 hover:bg-green-700"
                            onClick={() => {
                              markAsPaid(selectedInvoice.id);
                              setShowInvoiceDialog(false);
                            }}
                          >
                            <DollarSign className="h-4 w-4 mr-2" />
                            Mark as Paid
                          </Button>
                        )}
                        {selectedInvoice.approvalStatus === 'PENDING_APPROVAL' && (
                          <Button
                            className="w-full bg-blue-600 hover:bg-blue-700"
                            onClick={() => {
                              setShowInvoiceDialog(false);
                              openPaymentDialog(selectedInvoice);
                            }}
                          >
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Approve Payment
                          </Button>
                        )}
                        {selectedInvoice.status !== 'CANCELLED' && (
                          <Button
                            variant="destructive"
                            className="w-full"
                            onClick={() => {
                              cancelInvoice(selectedInvoice.id);
                              setShowInvoiceDialog(false);
                            }}
                          >
                            Cancel Invoice
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  {selectedInvoice.notes && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Notes</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                          {selectedInvoice.notes}
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Payment Approval Dialog */}
        <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center">
                <CheckCircle className="h-5 w-5 mr-2 text-green-600" />
                Approve Payment
              </DialogTitle>
            </DialogHeader>
            {selectedPaymentRequest && (
              <div className="space-y-4">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    You are about to approve payment for invoice <strong>{selectedPaymentRequest.invoiceNumber}</strong>
                  </AlertDescription>
                </Alert>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Customer:</span>
                    <span className="font-medium">{selectedPaymentRequest.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Amount:</span>
                    <span className="font-bold">{formatCurrency(selectedPaymentRequest.totalAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Paid Amount:</span>
                    <span className="text-green-600">{formatCurrency(selectedPaymentRequest.paidAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Due Amount:</span>
                    <span className="text-red-600">{formatCurrency(selectedPaymentRequest.dueAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Payment Method:</span>
                    <span>{selectedPaymentRequest.paymentMethod}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium">Approval Notes</label>
                  <Textarea
                    placeholder="Add notes about this approval..."
                    value={approvalNotes}
                    onChange={(e) => setApprovalNotes(e.target.value)}
                    rows={3}
                  />
                </div>

                <div className="flex space-x-2 pt-4">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setShowPaymentDialog(false);
                      setApprovalNotes('');
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    className="flex-1 bg-green-600 hover:bg-green-700"
                    onClick={() => approvePayment(selectedPaymentRequest.id, true)}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Approve Payment
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};
