import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../../../components/ui/dialog';
import { Label } from '../../../components/ui/label';
import { Textarea } from '../../../components/ui/textarea';
import { Separator } from '../../../components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Input } from '../../../components/ui/input';
import { pharmacistService } from '../../../services/pharmacist.service';
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  DollarSign, 
  AlertCircle,
  FileText,
  Eye,
  User,
  Phone,
  Calendar,
  Loader2,
  Pill,
  TrendingUp,
  Package,
  AlertTriangle
} from 'lucide-react';
import { toast } from 'sonner';
import { useCurrency } from '../../../hooks/useCurrency';

export const PharmacistDashboard = () => {
  const { formatCurrency } = useCurrency();
  const [stats, setStats] = useState({
    pending: 0,
    approved: 0,
    partial: 0,
    totalAmount: 0
  });
  const [pendingInvoices, setPendingInvoices] = useState([]);
  const [recentInvoices, setRecentInvoices] = useState([]);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [loading, setLoading] = useState(true);
  const [approvalLoading, setApprovalLoading] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [activeTab, setActiveTab] = useState('pending');
  const [paymentType, setPaymentType] = useState('FULL');
  const [actualAmountPaid, setActualAmountPaid] = useState('');
  const [scheduleDueDate, setScheduleDueDate] = useState('');
  const [scheduleNotes, setScheduleNotes] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);

  useEffect(() => {
    loadDashboardData();
    // Set default schedule date to 7 days from now
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 7);
    setScheduleDueDate(defaultDate.toISOString().split('T')[0]);
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [dashboardResponse, approvalsResponse] = await Promise.all([
        pharmacistService.getDashboard(),
        pharmacistService.getPartialPayments()
      ]);
      
      // Handle both response structures
      const apiData = dashboardResponse?.data || dashboardResponse || {};
      const approvalRows = approvalsResponse?.results || approvalsResponse?.data || approvalsResponse || [];

      const pendingFromApprovalPage = Array.isArray(approvalRows)
        ? approvalRows.map((payment) => ({
            id: payment.id,
            invoice_number: payment.invoiceNumber || payment.invoice_number || '-',
            customer_name: payment.customerName || payment.customer_name || 'Walk-in Customer',
            customer_phone: payment.customerPhone || payment.customer_phone || '-',
            total_amount: payment.totalAmount || payment.total_amount || payment.requestedAmount || 0,
            paid_amount: payment.paidAmount || payment.paid_amount || 0,
            due_amount: payment.dueAmount || payment.due_amount || payment.requestedAmount || 0,
            payment_method: payment.paymentMethod || payment.payment_method || 'CASH',
            payment_status:
              payment.paymentOption === 'PARTIAL' || payment.status === 'APPROVED (Pending Payment)'
                ? 'PARTIAL'
                : (payment.payment_status || payment.status || 'PENDING'),
            due_date: payment.dueDate || payment.due_date || payment.requestedAt || payment.createdAt || null,
            notes: payment.notes || ''
          }))
        : [];
      
      // Filter invoices that need pharmacist approval (pharmacist_approved === false)
      const pendingFromDashboard = (apiData.pending || []).filter(invoice => 
        !invoice.pharmacist_approved && invoice.status !== 'REJECTED'
      );
      const pending = pendingFromApprovalPage.length > 0 ? pendingFromApprovalPage : pendingFromDashboard;
      
      // Get recent invoices (last 3)
      const recent = (apiData.recent || [])
        .filter(invoice => invoice.pharmacist_approved)
        .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))
        .slice(0, 3);
      
      // Calculate statistics from API response
      setStats({
        pending: apiData.lowStock || pending.length,
        approved: apiData.expiringSoon || 0,
        partial: apiData.partialCount || pending.filter((item) => item.payment_status === 'PARTIAL').length,
        totalAmount: apiData.totalProcessed || 0
      });

      setPendingInvoices(pending);
      setRecentInvoices(recent);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveInvoice = async (request, comment) => {
    if (!selectedInvoice) return;
    
    try {
      setApprovalLoading(true);
      
      // Call pharmacist approval API
        await pharmacistService.approvePartialPayment(request.id, {
        status: 'APPROVED',
        comment: comment || 'Partial payment approved',
        approved_by: localStorage.getItem('userId')
      });
      
      toast.success('Invoice approved successfully');
      setShowReviewDialog(false);
      setSelectedInvoice(null);
      loadDashboardData();
    } catch (error) {
      console.error('Approval error:', error);
      toast.error(error.response?.data?.error || 'Failed to approve invoice');
    } finally {
      setApprovalLoading(false);
    }
  };

  const handleRejectInvoice = async () => {
    if (!selectedInvoice || !rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }
    
    try {
      setApprovalLoading(true);
      
      await pharmacistService.rejectPartialPayment(selectedInvoice.id, {
        reason: rejectionReason,
        invoice_number: selectedInvoice.invoice_number
      });
      
      toast.success('Invoice rejected');
      setShowReviewDialog(false);
      setRejectionReason('');
      setSelectedInvoice(null);
      loadDashboardData();
    } catch (error) {
      console.error('Rejection error:', error);
      toast.error(error.response?.data?.error || 'Failed to reject invoice');
    } finally {
      setApprovalLoading(false);
    }
  };

  const handlePaymentApproval = async (invoice) => {
    setSelectedPayment(invoice);
    setShowApproveDialog(true);
  };

  const handleApprovePayment = async () => {
    if (!selectedPayment) return;
    
    try {
      setActionLoading(true);
      
      // Calculate amounts
      const approvedAmount = paymentType === 'FULL' 
        ? parseFloat(selectedPayment.due_amount)
        : Math.min(parseFloat(actualAmountPaid || 0), parseFloat(selectedPayment.due_amount));
      
      const remainingAmount = Math.max(0, parseFloat(selectedPayment.due_amount) - approvedAmount);
      
      const approvalData = {
        invoice_id: selectedPayment.original.id,
        payment_type: paymentType,
        approved_amount: approvedAmount,
        remaining_amount: remainingAmount,
        schedule_due_date: paymentType === 'PARTIAL' ? scheduleDueDate : null,
        schedule_notes: paymentType === 'PARTIAL' ? scheduleNotes : null
      };
      
      await paymentService.approvePayment(selectedPayment.id, approvalData);
      
      toast.success('Payment approved successfully');
      setShowApproveDialog(false);
      setPaymentType('FULL');
      setActualAmountPaid('');
      const defaultDate = new Date();
      defaultDate.setDate(defaultDate.getDate() + 7);
      setScheduleDueDate(defaultDate.toISOString().split('T')[0]);
      setScheduleNotes('');
      loadDashboardData();
    } catch (error) {
      console.error('Failed to approve payment:', error);
      toast.error(error.response?.data?.error || 'Failed to approve payment');
    } finally {
      setActionLoading(false);
      setSelectedPayment(null);
    }
  };

  const getStatusBadge = (invoice) => {
    const isOverdue = new Date(invoice.due_date) < new Date() && 
                     invoice.payment_status === 'PARTIAL';

    if (isOverdue) {
      return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Overdue</Badge>;
    }

    switch (invoice.payment_status) {
      case 'PAID':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Paid</Badge>;
      case 'PARTIAL':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Partially Paid</Badge>;
      case 'PENDING':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Pending</Badge>;
      default:
        return <Badge variant="outline">{invoice.payment_status}</Badge>;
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
        return <Badge variant="outline">{method}</Badge>;
    }
  };

  const getPaymentProgress = (invoice) => {
    const paid = parseFloat(invoice.paid_amount || 0);
    const total = parseFloat(invoice.total_amount || 1);
    return Math.round((paid / total) * 100);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const openReviewDialog = (invoice) => {
    setSelectedInvoice(invoice);
    setRejectionReason('');
    setShowReviewDialog(true);
  };

  const handleViewAll = () => {
    window.location.href = '/dashboard/pharmacist/invoices';
  };

  // Calculate max amount for partial payment
  const getMaxAmount = () => {
    if (!selectedPayment) return 0;
    return parseFloat(selectedPayment.due_amount);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 mr-3" />
          <div className="text-lg">Loading pharmacist dashboard...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">Pharmacist Dashboard</h1>
            <p className="text-gray-600">Review and approve payment invoices</p>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={() => window.location.href = '/dashboard/pharmacist/invoices'}
            >
              <FileText className="h-4 w-4 mr-2" />
              All Invoices
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Medicine Expiring soon</CardTitle>
              <AlertCircle className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
              <p className="text-xs text-muted-foreground">Awaiting approval</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Low Stock Medicine</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.approved}</div>
              <p className="text-xs text-muted-foreground">Today's approvals</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Partial Payments</CardTitle>
              <AlertCircle className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.partial}</div>
              <p className="text-xs text-muted-foreground">Pending completion</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Processed</CardTitle>
              <DollarSign className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(stats.totalAmount)}</div>
              <p className="text-xs text-muted-foreground">Approved payments</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content - Tabs */}
        <Tabs defaultValue="pending" className="space-y-6" onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="pending">
              <Clock className="h-4 w-4 mr-2" />
              Pending Review ({pendingInvoices.length})
            </TabsTrigger>
            <TabsTrigger value="recent">
              <CheckCircle className="h-4 w-4 mr-2" />
              Recent Approvals
            </TabsTrigger>
          </TabsList>

          {/* Pending Invoices Tab */}
          <TabsContent value="pending">
            <Card>
              <CardHeader>
                <CardTitle>Pending Invoice Approvals</CardTitle>
                <CardDescription>
                  {pendingInvoices.length} invoice(s) require pharmacist review
                </CardDescription>
              </CardHeader>
              <CardContent>
                {pendingInvoices.length === 0 ? (
                  <div className="text-center py-12 space-y-4">
                    <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-8 w-8 text-green-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold">All caught up!</h3>
                      <p className="text-sm text-muted-foreground">No invoices pending review</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingInvoices.slice(0, 5).map((invoice) => {
                      const paymentProgress = getPaymentProgress(invoice);
                      const isOverdue = new Date(invoice.due_date) < new Date() && 
                                       invoice.payment_status === 'PARTIAL';
                      
                      return (
                        <div 
                          key={invoice.id} 
                          className={`p-4 border rounded-lg ${isOverdue ? 'bg-red-50 border-red-200' : 'bg-white'}`}
                        >
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <div className="flex items-center gap-2">
                                  <FileText className="h-4 w-4 text-blue-500" />
                                  <span className="font-bold">{invoice.invoice_number}</span>
                                </div>
                                {getStatusBadge(invoice)}
                                {getPaymentMethodBadge(invoice.payment_method)}
                              </div>
                              
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                                <div>
                                  <div className="flex items-center gap-2 text-sm">
                                    <User className="h-3 w-3" />
                                    <span className="font-medium">{invoice.customer_name}</span>
                                  </div>
                                  <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                                    <Phone className="h-3 w-3" />
                                    <span>{invoice.customer_phone}</span>
                                  </div>
                                </div>
                                
                                <div>
                                  <div className="text-sm font-medium">
                                    {formatCurrency(invoice.total_amount)} total
                                  </div>
                                  <div className="text-xs text-muted-foreground mt-1">
                                    Paid: {formatCurrency(invoice.paid_amount)} • Due: {formatCurrency(invoice.due_amount)}
                                  </div>
                                </div>
                                
                                <div>
                                  <div className="flex items-center gap-2 text-sm">
                                    <Calendar className="h-3 w-3" />
                                    <span>Due: {formatDate(invoice.due_date)}</span>
                                  </div>
                                  {isOverdue && (
                                    <div className="text-xs text-red-600 font-medium mt-1">
                                      Overdue!
                                    </div>
                                  )}
                                </div>
                              </div>
                              
                              {/* Payment Progress */}
                              <div className="space-y-1">
                                <div className="flex justify-between text-sm">
                                  <span>Payment Progress</span>
                                  <span className="font-medium">{paymentProgress}%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                  <div 
                                    className="bg-green-600 h-2 rounded-full" 
                                    style={{ width: `${paymentProgress}%` }}
                                  />
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => openReviewDialog(invoice)}
                              >
                                <Eye className="h-4 w-4 mr-2" />
                                Review
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    
                    {pendingInvoices.length > 5 && (
                      <div className="text-center pt-4">
                        <Button variant="outline" onClick={handleViewAll}>
                          View All Pending ({pendingInvoices.length})
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Recent Approvals Tab */}
          <TabsContent value="recent">
            <Card>
              <CardHeader>
                <CardTitle>Recent Approvals</CardTitle>
                <CardDescription>
                  Last 3 invoices approved by pharmacist
                </CardDescription>
              </CardHeader>
              <CardContent>
                {recentInvoices.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="h-12 w-12 mx-auto text-muted-foreground" />
                    <p className="text-muted-foreground mt-2">No recent approvals</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentInvoices.map((invoice) => (
                      <div 
                        key={invoice.id} 
                        className="p-4 border rounded-lg bg-green-50 hover:bg-green-100 transition-colors"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <Badge className="bg-green-100 text-green-800">
                                {invoice.payment_status === 'PARTIAL' ? 'Partially Paid' : 'Approved'}
                              </Badge>
                              <span className="font-bold">{invoice.invoice_number}</span>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              <div>
                                <div className="text-sm font-medium">
                                  {invoice.customer_name}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  Customer
                                </div>
                              </div>
                              
                              <div>
                                <div className="text-sm font-medium">
                                  {formatCurrency(invoice.paid_amount)} / {formatCurrency(invoice.total_amount)}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  Amount
                                </div>
                              </div>
                              
                              <div>
                                <div className="text-sm">
                                  {formatDateTime(invoice.approved_at)}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  Approved Date
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          <Badge variant="outline">
                            {invoice.payment_method}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Review/Approval Dialog */}
        <Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-600" />
                Review Invoice
              </DialogTitle>
              <DialogDescription>
                Approve or reject this invoice payment
              </DialogDescription>
            </DialogHeader>
            
            {selectedInvoice && (
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Invoice:</span>
                      <span className="font-bold">{selectedInvoice.invoice_number}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Customer:</span>
                      <span>{selectedInvoice.customer_name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Phone:</span>
                      <span>{selectedInvoice.customer_phone}</span>
                    </div>
                    <Separator />
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Total Amount:</span>
                        <span className="font-bold">{formatCurrency(selectedInvoice.total_amount)}</span>
                      </div>
                      <div className="flex justify-between text-green-600">
                        <span>Paid Amount:</span>
                        <span className="font-bold">{formatCurrency(selectedInvoice.paid_amount)}</span>
                      </div>
                      <div className="flex justify-between text-amber-600">
                        <span>Due Amount:</span>
                        <span className="font-bold">{formatCurrency(selectedInvoice.due_amount)}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="rejectionReason">Rejection Reason (if rejecting)</Label>
                  <Textarea
                    id="rejectionReason"
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Enter reason for rejection..."
                    rows={3}
                  />
                </div>
                
                {/* Notes from invoice */}
                {selectedInvoice.notes && (
                  <div className="text-sm">
                    <div className="font-medium mb-1">Invoice Notes:</div>
                    <div className="p-2 bg-gray-50 rounded text-gray-700">
                      {selectedInvoice.notes}
                    </div>
                  </div>
                )}
                
                <DialogFooter className="gap-2 sm:gap-0">
                  <Button
                    variant="outline"
                    onClick={() => setShowReviewDialog(false)}
                    disabled={approvalLoading}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={handleRejectInvoice}
                    disabled={approvalLoading || !rejectionReason.trim()}
                    className="sm:mr-2"
                  >
                    {approvalLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Rejecting...
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 mr-2" />
                        Reject
                      </>
                    )}
                  </Button>
                  <Button
                    onClick={handleApproveInvoice}
                    disabled={approvalLoading}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {approvalLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Approving...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Approve
                      </>
                    )}
                  </Button>
                </DialogFooter>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Payment Approval Dialog (for partial/full payment) */}
        <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-green-600" />
                Approve Payment
              </DialogTitle>
              <DialogDescription>
                Approve payment for invoice: {selectedPayment?.invoice_number}
              </DialogDescription>
            </DialogHeader>
            
            {selectedPayment && (
              <div className="space-y-4">
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Customer:</span>
                      <span className="font-medium">{selectedPayment.customer_name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Due Amount:</span>
                      <span className="font-bold text-amber-600">
                        {formatCurrency(selectedPayment.due_amount)}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="paymentType">Payment Type</Label>
                    <Select value={paymentType} onValueChange={setPaymentType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select payment type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="FULL">Full Payment</SelectItem>
                        <SelectItem value="PARTIAL">Partial Payment</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {paymentType === 'PARTIAL' && (
                    <>
                      <div>
                        <Label htmlFor="actualAmountPaid">
                          Amount Paid (Max: {formatCurrency(getMaxAmount())})
                        </Label>
                        <Input
                          id="actualAmountPaid"
                          type="number"
                          value={actualAmountPaid}
                          onChange={(e) => setActualAmountPaid(e.target.value)}
                          placeholder="Enter amount paid"
                          max={getMaxAmount()}
                          min="0"
                        />
                        {actualAmountPaid && parseFloat(actualAmountPaid) > getMaxAmount() && (
                          <p className="text-sm text-red-600 mt-1">
                            Amount cannot exceed due amount
                          </p>
                        )}
                      </div>
                      
                      <div>
                        <Label htmlFor="scheduleDueDate">Schedule Due Date</Label>
                        <Input
                          id="scheduleDueDate"
                          type="date"
                          value={scheduleDueDate}
                          onChange={(e) => setScheduleDueDate(e.target.value)}
                          min={new Date().toISOString().split('T')[0]}
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="scheduleNotes">Schedule Notes</Label>
                        <Textarea
                          id="scheduleNotes"
                          value={scheduleNotes}
                          onChange={(e) => setScheduleNotes(e.target.value)}
                          placeholder="Enter notes for schedule..."
                          rows={2}
                        />
                      </div>
                    </>
                  )}
                </div>
                
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setShowApproveDialog(false)}
                    disabled={actionLoading}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleApprovePayment}
                    disabled={actionLoading || 
                      (paymentType === 'PARTIAL' && (!actualAmountPaid || 
                       parseFloat(actualAmountPaid) > getMaxAmount()))}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {actionLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Approving...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Approve Payment
                      </>
                    )}
                  </Button>
                </DialogFooter>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};
