import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { toast } from 'sonner';
import { Check, X, Bell, DollarSign, Calendar, Package, AlertCircle, FileText, Loader2, ChevronRight, ChevronLeft, CreditCard, User, FileEdit, CheckCircle, Phone, Mail, Receipt, CheckCheck, MoreVertical } from 'lucide-react';
import { useCurrency } from '../../../hooks/useCurrency';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../../../components/ui/dialog';
import { Label } from '../../../components/ui/label';
import { Textarea } from '../../../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Input } from '../../../components/ui/input';
import { Separator } from '../../../components/ui/separator';
import { Checkbox } from '../../../components/ui/checkbox';
import { accountantService } from '../../../services/accountant.service';
import { useAuth } from '../../../hooks/useAuth';
import { hasPermission } from '../../../utils/permissions';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../../../components/ui/dropdown-menu';

export const AccountantDashboard = () => {
  const { user } = useAuth();
  const canViewPayments = hasPermission(user, 'payments.view');
  const canConfirmPayments = hasPermission(user, 'payments.confirm');
  const { formatCurrency, currency, resolveCurrencyFromApi } = useCurrency();
  const toNumber = (value) => parseFloat(value ?? 0) || 0;
  const getDueAmount = (payment) => toNumber(payment?.dueAmount ?? payment?.due_amount);
  const getPaidAmount = (payment) => toNumber(payment?.paidAmount ?? payment?.paid_amount);
  const getDueDate = (payment) =>
    payment?.dueDate ??
    payment?.due_date ??
    payment?.scheduleDueDate ??
    payment?.schedule_due_date ??
    payment?.requestedAt ??
    payment?.requested_at ??
    payment?.createdAt ??
    payment?.created_at;
  const getPaymentOption = (payment) =>
    payment?.paymentOption ?? payment?.payment_option ?? payment?.status ?? 'UNPAID';
  const isAccountantApproved = (payment) =>
    payment?.accountant_approved === true ||
    payment?.approvedByRole === 'ACCOUNTANT' ||
    payment?.approved_by_role === 'ACCOUNTANT';
  const isPaymentOverdue = (payment) => {
    const option = getPaymentOption(payment);
    if (option !== 'PARTIAL' || isAccountantApproved(payment)) {
      return false;
    }

    // If API already flags overdue state, trust it.
    if ((payment?.status || '').toUpperCase().includes('OVERDUE')) {
      return true;
    }

    const dueDate = getDueDate(payment);
    if (!dueDate) {
      return false;
    }

    return new Date(dueDate) < new Date();
  };
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalPending: 0,
    totalAmount: 0,
    overduePayments: 0,
    overdueAmount: 0,
    partialPayments: 0,
    totalPaid: 0
  });
  
  // State for payment selection
  const [selectedPayments, setSelectedPayments] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  
  // Dialog states
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [showReminderDialog, setShowReminderDialog] = useState(false);
  const [showViewPaymentDialog, setShowViewPaymentDialog] = useState(false);
  
  // Invoice wizard state
  const [currentStep, setCurrentStep] = useState(1);
  const [invoiceCreating, setInvoiceCreating] = useState(false);
  
  // Invoice form state
  const [invoiceForm, setInvoiceForm] = useState({
    invoice_number: '',
    client_name: '',
    client_phone: '',
    client_email: '',
    due_date: '',
    notes: '',
    payment_type: 'FULL',
    amount_paid: 0
  });

  // Approval states
  const [paymentType, setPaymentType] = useState('FULL');
  const [actualAmountPaid, setActualAmountPaid] = useState('');
  const [scheduleDueDate, setScheduleDueDate] = useState('');
  const [scheduleNotes, setScheduleNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [reminderMessage, setReminderMessage] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Fetch payment data from your API
  useEffect(() => {
    loadPayments();
  }, []);

  // Generate default invoice number and set due date
  useEffect(() => {
    const today = new Date();
    const invoiceNumber = `INV-${today.getTime()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
    
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    
    setInvoiceForm(prev => ({
      ...prev,
      invoice_number: invoiceNumber,
      due_date: nextWeek.toISOString().split('T')[0]
    }));
    
    setScheduleDueDate(nextWeek.toISOString().split('T')[0]);
  }, []);

  // Update select all checkbox
  useEffect(() => {
    const pendingPayments = payments.filter(
      (p) => getPaymentOption(p) === 'PARTIAL' && !isAccountantApproved(p)
    );
    setSelectAll(pendingPayments.length > 0 && selectedPayments.length === pendingPayments.length);
  }, [selectedPayments, payments]);

  const loadPayments = async () => {
    if (!canViewPayments) {
      setPayments([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await accountantService.getInvoices();
      const rawPaymentData = response?.results || response?.items || response?.data || response || [];
      const paymentData = Array.isArray(rawPaymentData) ? rawPaymentData : [];
      resolveCurrencyFromApi(response, 'RWF');
      
      // Calculate statistics
      const partialPayments = paymentData.filter(
        (p) => getPaymentOption(p) === 'PARTIAL' && !isAccountantApproved(p)
      );
      const overduePayments = paymentData.filter((p) => isPaymentOverdue(p));
      
      const totalPendingAmount = partialPayments.reduce(
        (sum, p) => sum + getDueAmount(p), 0
      );

      const overdueAmount = overduePayments.reduce(
        (sum, p) => sum + getDueAmount(p), 0
      );
      
      const totalPaidAmount = paymentData.filter(
        (p) => getPaymentOption(p) === 'PAID' || isAccountantApproved(p) || getPaidAmount(p) > 0
      )
        .reduce((sum, p) => sum + getPaidAmount(p), 0);

      setPayments(paymentData);
      setStats({
        totalPending: partialPayments.length,
        totalAmount: totalPendingAmount,
        overduePayments: overduePayments.length,
        overdueAmount,
        partialPayments: partialPayments.length,
        totalPaid: totalPaidAmount
      });
      
      // Reset selection when payments reload
      setSelectedPayments([]);
    } catch (error) {
      console.error('Failed to load payments:', error);
      toast.error('Failed to load payment requests');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (payment) => {
    const isOverdue = getDueDate(payment) && new Date(getDueDate(payment)) < new Date() && getPaymentOption(payment) === 'PARTIAL';
    
    if (isAccountantApproved(payment)) {
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Approved</Badge>;
    }
    
    switch (getPaymentOption(payment)) {
      case 'PAID':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Paid</Badge>;
      case 'PARTIAL':
        if (isOverdue) {
          return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Overdue</Badge>;
        }
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Partial</Badge>;
      default:
        return <Badge variant="outline">{payment.paymentOption || 'Pending'}</Badge>;
    }
  };

  const getPaymentMethodBadge = (method) => {
    switch (method) {
      case 'CASH':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Cash</Badge>;
      case 'CARD':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Card</Badge>;
      case 'BANK_TRANSFER':
        return <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-100">Bank Transfer</Badge>;
      case 'MOBILE_MONEY':
        return <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-100">Mobile Money</Badge>;
      default:
        return <Badge variant="outline">{method || 'Unknown'}</Badge>;
    }
  };

  const handlePaymentSelection = (paymentId, checked) => {
    if (!canConfirmPayments) return;
    const payment = payments.find(p => p.id === paymentId);
    // Only allow selection of PARTIAL payments that are not yet approved
    if (payment && getPaymentOption(payment) === 'PARTIAL' && !isAccountantApproved(payment)) {
      if (checked) {
        setSelectedPayments(prev => [...prev, paymentId]);
      } else {
        setSelectedPayments(prev => prev.filter(id => id !== paymentId));
      }
    }
  };

  const handleSelectAll = (checked) => {
    if (!canConfirmPayments) return;
    const partialPayments = payments.filter(
      (p) => getPaymentOption(p) === 'PARTIAL' && !isAccountantApproved(p)
    );
    if (checked) {
      setSelectedPayments(partialPayments.map(p => p.id));
    } else {
      setSelectedPayments([]);
    }
  };

  const calculateSelectedTotal = () => {
    return selectedPayments.reduce((total, paymentId) => {
      const payment = payments.find(p => p.id === paymentId);
      return total + (payment ? getDueAmount(payment) : 0);
    }, 0);
  };

  const handleApprovePayment = async () => {
    if (!canConfirmPayments || !selectedPayment) return;
    
    try {
      setActionLoading(true);
      
      // Calculate amounts
      const approvedAmount = paymentType === 'FULL' 
        ? parseFloat(selectedPayment.due_amount)
        : Math.min(parseFloat(actualAmountPaid || 0), parseFloat(selectedPayment.dueAmount));
      
      const remainingAmount = Math.max(0, parseFloat(selectedPayment.dueAmount) - approvedAmount);
      
      const approvalData = {
        payment_id: selectedPayment.id,
        invoice_id: selectedPayment.invoiceId,
        payment_type: paymentType,
        approved_amount: approvedAmount,
        remaining_amount: remainingAmount,
        schedule_due_date: paymentType === 'PARTIAL' ? scheduleDueDate : null,
        schedule_notes: paymentType === 'PARTIAL' ? scheduleNotes : null
      };
      
      await accountantService.approveInvoice(selectedPayment.id, approvalData);
      
      toast.success('Payment approved successfully');
      setShowApproveDialog(false);
      setPaymentType('FULL');
      setActualAmountPaid('');
      setScheduleDueDate(new Date(new Date().setDate(new Date().getDate() + 7)).toISOString().split('T')[0]);
      setScheduleNotes('');
      loadPayments();
    } catch (error) {
      console.error('Failed to approve payment:', error);
      toast.error(error.response?.data?.error || 'Failed to approve payment');
    } finally {
      setActionLoading(false);
      setSelectedPayment(null);
    }
  };

  const handleRejectPayment = async () => {
    if (!canConfirmPayments) return;
    if (!selectedPayment || !rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }
    
    try {
      setActionLoading(true);
      await paymentService.rejectPayment(selectedPayment.id, { 
        reason: rejectionReason,
        invoice_id: selectedPayment.invoice_id
      });
      
      toast.success('Payment rejected successfully');
      setShowRejectDialog(false);
      setRejectionReason('');
      loadPayments();
    } catch (error) {
      console.error('Failed to reject payment:', error);
      toast.error('Failed to reject payment');
    } finally {
      setActionLoading(false);
      setSelectedPayment(null);
    }
  };

  const handleSendReminder = async () => {
    if (!canConfirmPayments) return;
    if (!selectedPayment || !reminderMessage.trim()) {
      toast.error('Please provide a reminder message');
      return;
    }
    
    try {
      setActionLoading(true);
      await paymentService.sendReminder(selectedPayment.id, { 
        message: reminderMessage,
        customer_phone: selectedPayment.customer_phone,
        customer_name: selectedPayment.customer_name,
        due_amount: selectedPayment.due_amount
      });
      
      toast.success('Reminder sent successfully');
      setShowReminderDialog(false);
      setReminderMessage('');
    } catch (error) {
      console.error('Failed to send reminder:', error);
      toast.error('Failed to send reminder');
    } finally {
      setActionLoading(false);
      setSelectedPayment(null);
    }
  };

  const isOverdue = (dueDate) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
  };

  const canSelectPayment = (payment) => {
    return canConfirmPayments && getPaymentOption(payment) === 'PARTIAL' && !isAccountantApproved(payment);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 mr-3" />
          <div className="text-lg">Loading payment requests...</div>
        </div>
      </DashboardLayout>
    );
  }

  const partialPayments = payments.filter(
    (p) => getPaymentOption(p) === 'PARTIAL' && !isAccountantApproved(p)
  );
  const selectedTotal = calculateSelectedTotal();

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Accountant Dashboard</h1>
            <p className="text-gray-600">Manage partial payments and create invoices</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Pending Partial Payments</CardTitle>
              <AlertCircle className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{stats.totalPending}</div>
              <p className="text-xs text-muted-foreground">
               {currency} {stats.totalAmount} total due
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Overdue Payments</CardTitle>
              <AlertCircle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.overduePayments}</div>
              <p className="text-xs text-muted-foreground">
               {currency} {stats.overdueAmount} overdue amount
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Paid Amount</CardTitle>
              <DollarSign className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{currency} {stats.totalPaid}</div>
              <p className="text-xs text-muted-foreground">Approved payments</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Selected for Invoice</CardTitle>
              <FileText className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{selectedPayments.length}</div>
              <p className="text-xs text-muted-foreground">
               {currency} {selectedTotal} total
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Payment Requests Table */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Partial Payment Requests</CardTitle>
                <CardDescription>
                  {payments.length} payment(s) found • {partialPayments.length} pending partial payments
                </CardDescription>
              </div>
              <div className="flex items-center space-x-2">
                {canConfirmPayments && partialPayments.length > 0 && (
                  <div className="flex items-center space-x-2 mr-4">
                    <Checkbox
                      checked={selectAll}
                      onCheckedChange={handleSelectAll}
                      id="select-all"
                    />
                    <Label htmlFor="select-all" className="text-sm cursor-pointer">
                      Select All ({partialPayments.length})
                    </Label>
                  </div>
                )}

              </div>
            </div>
          </CardHeader>
          <CardContent>
            {payments.length === 0 ? (
              <div className="text-center py-8">
                <DollarSign className="h-12 w-12 mx-auto text-muted-foreground" />
                <p className="text-muted-foreground mt-2">No payment requests found</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <span className="sr-only">Select</span>
                    </TableHead>
                    <TableHead>Invoice #</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Total Amount</TableHead>
                    <TableHead>Paid Amount</TableHead>
                    <TableHead>Due Amount</TableHead>
                    <TableHead>Payment Method</TableHead>
                    <TableHead>ApprovedBy</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created At</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.map((payment) => {
                    const isSelected = selectedPayments.includes(payment.id);
                    const canSelect = canSelectPayment(payment);
                    
                    return (
                      <TableRow key={payment.id} className={isSelected ? 'bg-blue-50' : ''}>
                        <TableCell>
                          {canSelect && (
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={(checked) => handlePaymentSelection(payment.id, checked)}
                              aria-label={`Select payment ${payment.id}`}
                            />
                          )}
                        </TableCell>
                        <TableCell className="font-medium">
                          <div className="text-sm">{payment.invoiceNumber}</div>
                          <div className="text-xs text-muted-foreground">
                            Ref: {payment.id.substring(0, 8).toUpperCase()}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{payment.customerName || 'N/A'}</div>
                            <div className="text-xs text-muted-foreground">{payment.customerPhone || ''}</div>
                          </div>
                        </TableCell>
                        <TableCell className="font-bold">
                         {currency} {payment.totalAmount}
                        </TableCell>
                        <TableCell className="text-green-600 font-bold">
                         {currency} {payment.paidAmount}
                        </TableCell>
                        <TableCell className="text-amber-600 font-bold">
                          {currency} {payment.dueAmount}
                        </TableCell>
                        <TableCell>
                          {getPaymentMethodBadge(payment.paymentMethod)}
                        </TableCell>
                         <TableCell>
                          <div>
                            <span className='text-sm'>{payment.approvedByName}</span>
                            <p className='text-xs'>{ payment.approvedByRole }</p>
                            <p className='text-xs'>{ formatDate(payment.approvedAt) }</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className={isOverdue(getDueDate(payment)) && getPaymentOption(payment) === 'PARTIAL' ? 'text-red-600 font-medium' : ''}>
                            {formatDate(getDueDate(payment))}
                            {isOverdue(getDueDate(payment)) && getPaymentOption(payment) === 'PARTIAL' && (
                              <div className="text-xs text-red-500">Overdue!</div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(payment)}
                          {isAccountantApproved(payment) && (
                            <div className="text-xs text-green-600 mt-1">Approved</div>
                          )}
                        </TableCell>
                        <TableCell>
                          <p className='text-xs'>{formatDate(payment.createdAt)}</p>
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuItem 
                                  onClick={() => {
                                    setSelectedPayment(payment);
                                    setShowViewPaymentDialog(true);
                                  }}
                                >
                                  View Details
                                </DropdownMenuItem>
                                
                                {canConfirmPayments && !isAccountantApproved(payment) && (
  <>
    <DropdownMenuSeparator />
    {(() => {
      switch(getPaymentOption(payment)) {
        case 'PARTIAL':
          return (
            <>
              <DropdownMenuItem 
                onClick={() => {
                  setSelectedPayment(payment);
                  setShowApproveDialog(true);
                }}
                className="text-green-600"
              >
                <Check className="h-4 w-4 mr-2" />
                Approve Partial Payment
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => {
                  setSelectedPayment(payment);
                  setShowRejectDialog(true);
                }}
                className="text-red-600"
              >
                <X className="h-4 w-4 mr-2" />
                Reject Partial Payment
              </DropdownMenuItem>
            </>
          );
        case 'UNPAID':
          return (
            <>
              <DropdownMenuItem 
                onClick={() => {
                  setSelectedPayment(payment);
                  setShowApproveDialog(true);
                }}
                className="text-green-600"
              >
                <Check className="h-4 w-4 mr-2" />
                Approve Full Payment
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => {
                  setSelectedPayment(payment);
                  setShowRejectDialog(true);
                }}
                className="text-red-600"
              >
                <X className="h-4 w-4 mr-2" />
                Reject Payment
              </DropdownMenuItem>
            </>
          );
        default:
          return null;
      }
    })()}
    {isOverdue(payment.due_date) && (
      <DropdownMenuItem 
        onClick={() => {
          setSelectedPayment(payment);
          setShowReminderDialog(true);
        }}
        className="text-blue-600"
      >
        <Bell className="h-4 w-4 mr-2" />
        Send Reminder
      </DropdownMenuItem>
    )}
  </>
)}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>



      {/* View Payment Dialog */}
      <Dialog open={showViewPaymentDialog} onOpenChange={setShowViewPaymentDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Payment Details</DialogTitle>
          </DialogHeader>
          
          {selectedPayment && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Invoice Number</Label>
                  <p className="text-sm font-bold">{selectedPayment.invoice_number}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Payment Status</Label>
                  <div>{getStatusBadge(selectedPayment)}</div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Customer Name</Label>
                  <p className="text-sm">{selectedPayment.customer_name || 'N/A'}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Customer Phone</Label>
                  <p className="text-sm">{selectedPayment.customer_phone || 'N/A'}</p>
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Total Amount</Label>
                    <p className="text-sm font-bold">
                     {currency} {selectedPayment.total_amount}</p>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Paid Amount</Label>
                    <p className="text-sm font-bold text-green-600">
                     {currency} {selectedPayment.paid_amount}</p>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Due Amount</Label>
                    <p className="text-sm font-bold text-amber-600">
                     {currency} {selectedPayment.due_amount}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Payment Method</Label>
                    <p className="text-sm">{getPaymentMethodBadge(selectedPayment.payment_method)}</p>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Due Date</Label>
                    <p className={`text-sm ${isOverdue(selectedPayment.due_date) ? 'text-red-600 font-bold' : ''}`}>
                      {formatDate(selectedPayment.due_date)}
                      {isOverdue(selectedPayment.due_date) && ' (Overdue)'}
                    </p>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Notes</Label>
                  <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                    {selectedPayment.notes || 'No notes provided'}
                  </p>
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowViewPaymentDialog(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Approve Payment Dialog */}
      <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Approve Partial Payment</DialogTitle>
            <DialogDescription>
              Approve the remaining payment for this invoice
            </DialogDescription>
          </DialogHeader>
          
          {selectedPayment && (
            <div className="space-y-4">
              <div className="p-3 bg-blue-50 rounded-md">
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Invoice:</span>
                  <span className="text-sm font-bold">{selectedPayment.invoiceNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Customer:</span>
                  <span className="text-sm">{selectedPayment.customerName || 'N/A'}</span>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Total Amount</Label>
                  <p className="text-sm">{currency} {selectedPayment.totalAmount}</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Already Paid</Label>
                  <p className="text-sm text-green-600 font-bold">{currency} {selectedPayment.paidAmount}</p>
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Remaining Due Amount</Label>
                  <p className="text-lg font-bold text-amber-600">{currency} {selectedPayment.dueAmount}</p>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="paymentType">Approval Type</Label>
                  <Select disabled value={paymentType} onValueChange={setPaymentType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select approval type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem  value="FULL">Full Payment ({currency} {selectedPayment.dueAmount})</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowApproveDialog(false);
                setPaymentType('FULL');
                setActualAmountPaid('');
                setScheduleDueDate(new Date(new Date().setDate(new Date().getDate() + 7)).toISOString().split('T')[0]);
                setScheduleNotes('');
              }}
              disabled={actionLoading}
            >
              Cancel
            </Button>
            {canConfirmPayments && <Button
              onClick={handleApprovePayment}
              disabled={actionLoading || 
                (paymentType === 'PARTIAL' && (!actualAmountPaid || !scheduleDueDate))}
              className="bg-green-600 hover:bg-green-700"
            >
              {actionLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Approving...
                </>
              ) : (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  Approve Payment
                </>
              )}
            </Button>}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Payment Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Payment Request</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this payment request.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {selectedPayment && (
              <div className="p-3 bg-gray-50 rounded-md">
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Invoice:</span>
                  <span className="text-sm font-bold">{selectedPayment.invoice_number}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Customer:</span>
                  <span className="text-sm">{selectedPayment.customer_name || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Due Amount:</span>
                  <span className="text-sm font-bold text-amber-600">{currency} {selectedPayment.due_amount}</span>
                </div>
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="rejectionReason">Rejection Reason *</Label>
              <Textarea
                id="rejectionReason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Enter the reason for rejection..."
                rows={3}
                required
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowRejectDialog(false);
                setRejectionReason('');
              }}
              disabled={actionLoading}
            >
              Cancel
            </Button>
            {canConfirmPayments && <Button
              variant="destructive"
              onClick={handleRejectPayment}
              disabled={actionLoading || !rejectionReason.trim()}
            >
              {actionLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Rejecting...
                </>
              ) : (
                <>
                  <X className="h-4 w-4 mr-2" />
                  Reject Payment
                </>
              )}
            </Button>}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Send Reminder Dialog */}
      <Dialog open={showReminderDialog} onOpenChange={setShowReminderDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send Payment Reminder</DialogTitle>
            <DialogDescription>
              Send a reminder for this overdue payment.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {selectedPayment && (
              <div className="space-y-3">
                <div className="p-3 bg-red-50 rounded-md">
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Invoice:</span>
                    <span className="text-sm font-bold">{selectedPayment.invoice_number}</span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Due Date:</span>
                    <span className="text-sm text-red-600 font-bold">
                      {formatDate(selectedPayment.due_date)} (Overdue)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Amount Due:</span>
                    <span className="text-sm font-bold text-red-600">{currency} {selectedPayment.due_amount}</span>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="reminderMessage">Reminder Message *</Label>
                  <Textarea
                    id="reminderMessage"
                    value={reminderMessage}
                    onChange={(e) => setReminderMessage(e.target.value)}
                    placeholder="Enter reminder message..."
                    rows={3}
                    defaultValue={`Reminder: Your payment of ${currency} {selectedPayment.due_amount} for invoice ${selectedPayment.invoice_number} is overdue. Please make the payment at your earliest convenience.`}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Send To</Label>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <Phone className="h-4 w-4" />
                      <span className="text-sm">{selectedPayment.customer_phone || 'No phone number'}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4" />
                      <span className="text-sm">{selectedPayment.customer_name || 'Customer'}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowReminderDialog(false);
                setReminderMessage('');
              }}
              disabled={actionLoading}
            >
              Cancel
            </Button>
            {canConfirmPayments && <Button
              onClick={handleSendReminder}
              disabled={actionLoading || !reminderMessage.trim()}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Bell className="h-4 w-4 mr-2" />
              {actionLoading ? 'Sending...' : 'Send Reminder'}
            </Button>}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};
