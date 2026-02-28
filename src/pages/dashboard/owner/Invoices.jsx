import React, { useEffect, useState } from 'react'
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../../../components/ui/dialog';
import { Label } from '../../../components/ui/label';
import { Textarea } from '../../../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Input } from '../../../components/ui/input';
import { Separator } from '../../../components/ui/separator';
import { toast } from 'sonner';
import { ownerService } from '../../../services/owner.service';
import { 
  Check, 
  X, 
  DollarSign, 
  Calendar, 
  FileText, 
  Eye, 
  Download, 
  Mail, 
  Printer, 
  AlertCircle,
  Loader2,
  User,
  Phone,
  CreditCard,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { useCurrency } from '../../../hooks/useCurrency';

function Invoices() {
    const { formatCurrency } = useCurrency();
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [showViewDialog, setShowViewDialog] = useState(false);
    const [showApproveDialog, setShowApproveDialog] = useState(false);
    const [showRejectDialog, setShowRejectDialog] = useState(false);
    const [showSendDialog, setShowSendDialog] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');
    const [emailMessage, setEmailMessage] = useState('');
    const [customerEmail, setCustomerEmail] = useState('');
    const [sendMethod, setSendMethod] = useState('EMAIL_ATTACHMENT');
    const [approvalNotes, setApprovalNotes] = useState('');
    const [stats, setStats] = useState({
      total: 0,
      pending: 0,
      paid: 0,
      partiallyPaid: 0,
      overdue: 0,
      totalAmount: 0
    });
    const [filter, setFilter] = useState('ALL');

    useEffect(() => {
        loadInvoices();
    }, []);

    // Function to map API data to expected component structure
    const mapApiDataToComponent = (apiData) => {
        // Check if apiData has results property or is directly the array
        const invoices = apiData.results || apiData;
        
        // If invoices is not an array, return empty array
        if (!Array.isArray(invoices)) return [];
        
        return invoices.map(invoice => ({
            id: invoice.invoiceId || invoice.id,
            invoice_number: invoice.invoiceNumber || 'N/A',
            // Client information mapping
            client_name: invoice.customerName || 'N/A',
            client_phone: invoice.customerPhone || 'N/A',
            client_email: invoice.customerEmail || '', // Not provided in current data
            // Financial information mapping
            total_amount: parseFloat(invoice.totalAmount || 0),
            approved_amount: parseFloat(invoice.paidAmount || 0),
            remaining_amount: parseFloat(invoice.dueAmount || 0),
            discount: parseFloat(invoice.discount || 0),
            final_amount: parseFloat(invoice.totalAmount || 0) - parseFloat(invoice.discount || 0),
            // Payment information mapping
            payment_method: invoice.paymentMethod || 'CASH',
            payment_option: invoice.paymentOption || 'PENDING', // PARTIAL, FULL, etc.
            // Status mapping from payment_status to component expected status
            status: mapPaymentStatus(invoice.paymentOption, invoice.status),
            // Dates
            createdAt: invoice.createdAt,
            due_date: invoice.dueDate || invoice.createdAt, // Use createdAt if due_date not available
            // Additional fields
            notes: invoice.notes || '',
            itemsCount: invoice.itemsCount || 0,
            // Approval status (based on overall status)
            accountant_approved: invoice.status === 'APPROVED' || false,
            pharmacist_approved: invoice.status === 'APPROVED' || false,
            owner_approved: invoice.status === 'APPROVED' || false,
            // Store original data for reference
            _originalData: invoice
        }));
    };

    // Helper function to map API payment status to component status
    const mapPaymentStatus = (paymentOption, overallStatus) => {
        // First check overall status
        if (overallStatus === 'REJECTED') return 'REJECTED';
        if (overallStatus === 'APPROVED' && paymentOption === 'PARTIAL') return 'PARTIALLY_PAID';
        if (overallStatus === 'APPROVED' && paymentOption === 'FULL') return 'PAID';
        
        // Map based on payment option
        switch (paymentOption) {
            case 'PARTIAL':
                return 'PARTIALLY_PAID';
            case 'FULL':
                return 'PAID';
            case 'CASH':
            case 'CARD':
            case 'MOBILE':
                // If payment method is specified but no payment option, check amounts
                return 'PENDING';
            default:
                return 'PENDING';
        }
    };

    const loadInvoices = async () => {
        try {
            setLoading(true);
            const response = await ownerService.getInvoices();
            
            // Handle the response structure
            let apiData = response;
            
            // If response has a results property (pagination)
            if (response && response.results) {
                apiData = response.results;
            }
            // If response is directly the array
            else if (Array.isArray(response)) {
                apiData = response;
            }
            // If response is a single object
            else if (response && typeof response === 'object') {
                apiData = [response];
            }
            else {
                apiData = [];
            }
            
            // Map API data to component expected structure
            const mappedInvoices = mapApiDataToComponent(apiData);
            setInvoices(mappedInvoices);
            calculateStats(mappedInvoices);
        } catch (error) {
            console.error('Failed to load invoices:', error);
            toast.error('Failed to load invoices');
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = (invoiceData) => {
        const total = invoiceData.length;
        const pending = invoiceData.filter(inv => inv.status === 'PENDING').length;
        const paid = invoiceData.filter(inv => inv.status === 'PAID').length;
        const partiallyPaid = invoiceData.filter(inv => inv.status === 'PARTIALLY_PAID').length;
        
        const overdue = invoiceData.filter(inv => {
            if (inv.status === 'PENDING' || inv.status === 'PARTIALLY_PAID') {
                return new Date(inv.due_date) < new Date();
            }
            return false;
        }).length;
        
        const totalAmount = invoiceData.reduce((sum, inv) => sum + parseFloat(inv.total_amount || 0), 0);

        setStats({
            total,
            pending,
            paid,
            partiallyPaid,
            overdue,
            totalAmount
        });
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getStatusBadge = (invoice) => {
        const isOverdue = invoice.due_date && new Date(invoice.due_date) < new Date() && 
                         (invoice.status === 'PENDING' || invoice.status === 'PARTIALLY_PAID');
        
        if (isOverdue) {
            return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Overdue</Badge>;
        }

        // Use the mapped status from API data
        switch (invoice.status) {
            case 'PAID':
                return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Paid</Badge>;
            case 'PARTIALLY_PAID':
                return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Partially Paid</Badge>;
            case 'PENDING':
                return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Pending</Badge>;
            case 'REJECTED':
                return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">Rejected</Badge>;
            default:
                return <Badge variant="outline">{invoice.status}</Badge>;
        }
    };

    const getPaymentMethodBadge = (method) => {
        switch (method) {
            case 'CARD':
                return <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-100">Card</Badge>;
            case 'CASH':
                return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Cash</Badge>;
            case 'MOBILE':
                return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Mobile</Badge>;
            case 'BANK_TRANSFER':
                return <Badge className="bg-indigo-100 text-indigo-800 hover:bg-indigo-100">Bank Transfer</Badge>;
            default:
                return <Badge variant="outline">{method}</Badge>;
        }
    };

    const getPaymentTypeBadge = (paymentOption) => {
        switch (paymentOption) {
            case 'FULL':
                return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Full</Badge>;
            case 'PARTIAL':
                return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Partial</Badge>;
            case 'PENDING':
                return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Pending</Badge>;
            default:
                return <Badge variant="outline">{paymentOption}</Badge>;
        }
    };

    const handleApproveInvoice = async () => {
        if (!selectedInvoice) return;
        
        try {
            setActionLoading(true);
            
            // Get the remaining amount for the payment from due_amount
            const remainingAmount = parseFloat(selectedInvoice.remaining_amount || selectedInvoice._originalData?.dueAmount || 0);
            
            // Prepare payment data based on the payment option
            const paymentData = {
                amount: remainingAmount,
                payment_type: remainingAmount === selectedInvoice.total_amount ? 'FULL' : 'PARTIAL',
                payment_method: selectedInvoice.payment_method || selectedInvoice._originalData?.paymentMethod || 'CASH',
                notes: approvalNotes || 'Payment approved via invoice system'
            };
            
            // Use the original invoice ID from API data
            const invoiceId = selectedInvoice._originalData?.invoiceId || selectedInvoice._originalData?.id || selectedInvoice.id;
            
            await ownerService.approveInvoice(invoiceId, paymentData);
            
            toast.success('Invoice payment approved successfully');
            setShowApproveDialog(false);
            setApprovalNotes('');
            loadInvoices();
        } catch (error) {
            console.error('Failed to approve invoice payment:', error);
            toast.error(error.response?.data?.error || 'Failed to approve invoice payment');
        } finally {
            setActionLoading(false);
            setSelectedInvoice(null);
        }
    };

    const handleRejectInvoice = async () => {
        if (!selectedInvoice || !rejectionReason.trim()) {
            toast.error('Please provide a rejection reason');
            return;
        }
        
        try {
            setActionLoading(true);
            const invoiceId = selectedInvoice._originalData?.invoiceId || selectedInvoice._originalData?.id || selectedInvoice.id;
            await ownerService.rejectInvoice(invoiceId, { reason: rejectionReason });
            
            toast.success('Invoice rejected successfully');
            setShowRejectDialog(false);
            setRejectionReason('');
            loadInvoices();
        } catch (error) {
            console.error('Failed to reject invoice:', error);
            toast.error(error.response?.data?.error || 'Failed to reject invoice');
        } finally {
            setActionLoading(false);
            setSelectedInvoice(null);
        }
    };

    const handleSendInvoice = async () => {
        if (!selectedInvoice) return;
        
        // Check if we have an email
        const emailToUse = selectedInvoice.client_email || customerEmail;
        if (!emailToUse) {
            toast.error('Please provide a customer email address');
            return;
        }
        
        try {
            setActionLoading(true);
            const invoiceId = selectedInvoice._originalData?.invoiceId || selectedInvoice._originalData?.id || selectedInvoice.id;
            
            // Here you would call your actual send invoice API
            // await ownerService.sendInvoice(invoiceId, {
            //   email: emailToUse,
            //   message: emailMessage,
            //   method: sendMethod
            // });
            
            // For now, just show success
            toast.success('Invoice sent successfully');
            setShowSendDialog(false);
            setEmailMessage('');
            setCustomerEmail('');
            setSendMethod('EMAIL_ATTACHMENT');
        } catch (error) {
            console.error('Failed to send invoice:', error);
            toast.error(error.response?.data?.error || 'Failed to send invoice');
        } finally {
            setActionLoading(false);
            setSelectedInvoice(null);
        }
    };

    const handleDownloadInvoice = async (invoice) => {
        try {
            const invoiceId = invoice._originalData?.invoiceId || invoice._originalData?.id || invoice.id;
            // Here you would call your actual download API
            // const response = await ownerService.downloadInvoice(invoiceId);
            
            // For now, just show success
            toast.success('Invoice download started');
            console.log('Download invoice:', invoiceId);
        } catch (error) {
            console.error('Failed to download invoice:', error);
            toast.error('Failed to download invoice');
        }
    };

    const getFilteredInvoices = () => {
        if (filter === 'ALL') return invoices;
        
        return invoices.filter(invoice => {
            if (filter === 'OVERDUE') {
                return invoice.due_date && new Date(invoice.due_date) < new Date() && 
                       (invoice.status === 'PENDING' || invoice.status === 'PARTIALLY_PAID');
            }
            return invoice.status === filter;
        });
    };

    const getPaymentProgress = (invoice) => {
        const paid = parseFloat(invoice.approved_amount || 0);
        const total = parseFloat(invoice.total_amount || 1);
        return Math.round((paid / total) * 100);
    };

    const filteredInvoices = getFilteredInvoices();

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="h-8 w-8 animate-spin text-blue-600 mr-3" />
                    <div className="text-lg">Loading invoices...</div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold">Invoices</h1>
                        <p className="text-gray-600">Manage and track all invoices</p>
                    </div>
                    <Button>
                        <FileText className="h-4 w-4 mr-2" />
                        Create Invoice
                    </Button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Total Invoices</CardTitle>
                            <FileText className="h-4 w-4 text-blue-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.total}</div>
                            <p className="text-xs text-muted-foreground">
                                {formatCurrency(stats.totalAmount)} total
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Pending</CardTitle>
                            <Clock className="h-4 w-4 text-yellow-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
                            <p className="text-xs text-muted-foreground">Awaiting payment</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Paid</CardTitle>
                            <CheckCircle className="h-4 w-4 text-green-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">{stats.paid}</div>
                            <p className="text-xs text-muted-foreground">Completed</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Partially Paid</CardTitle>
                            <DollarSign className="h-4 w-4 text-blue-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-blue-600">{stats.partiallyPaid}</div>
                            <p className="text-xs text-muted-foreground">Partial payments</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
                            <AlertCircle className="h-4 w-4 text-red-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-600">{stats.overdue}</div>
                            <p className="text-xs text-muted-foreground">Past due date</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Filter</CardTitle>
                            <Calendar className="h-4 w-4 text-purple-500" />
                        </CardHeader>
                        <CardContent>
                            <Select value={filter} onValueChange={setFilter}>
                                <SelectTrigger className="h-8">
                                    <SelectValue placeholder="Filter" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ALL">All Invoices</SelectItem>
                                    <SelectItem value="PENDING">Pending</SelectItem>
                                    <SelectItem value="PARTIALLY_PAID">Partially Paid</SelectItem>
                                    <SelectItem value="PAID">Paid</SelectItem>
                                    <SelectItem value="OVERDUE">Overdue</SelectItem>
                                </SelectContent>
                            </Select>
                        </CardContent>
                    </Card>
                </div>

                {/* Invoices Table */}
                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-center">
                            <div>
                                <CardTitle>Invoice List</CardTitle>
                                <CardDescription>
                                    {filteredInvoices.length} invoice(s) found • Filter: {filter === 'ALL' ? 'All' : filter.replace('_', ' ')}
                                </CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {filteredInvoices.length === 0 ? (
                            <div className="text-center py-8">
                                <FileText className="h-12 w-12 mx-auto text-muted-foreground" />
                                <p className="text-muted-foreground mt-2">No invoices found</p>
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Invoice #</TableHead>
                                        <TableHead>Customer</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Due Date</TableHead>
                                        <TableHead>Amount</TableHead>
                                        <TableHead>Paid</TableHead>
                                        <TableHead>Payment Method</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredInvoices.map((invoice) => {
                                        const isOverdue = invoice.due_date && new Date(invoice.due_date) < new Date() && 
                                                         (invoice.status === 'PENDING' || invoice.status === 'PARTIALLY_PAID');
                                        const paymentProgress = getPaymentProgress(invoice);
                                        
                                        return (
                                            <TableRow key={invoice.id} className={isOverdue ? 'hover:bg-gray-50' : ''}>
                                                <TableCell className="font-medium">
                                                    <div className="flex items-center space-x-2">
                                                        <FileText className="h-4 w-4 text-blue-500" />
                                                        <div>
                                                            <div>{invoice.invoice_number}</div>
                                                            {isOverdue && (
                                                                <div className="text-xs text-red-500">Overdue!</div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div>
                                                        <div className="font-medium">{invoice.client_name}</div>
                                                        <div className="text-xs text-gray-500">{invoice.client_phone}</div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {formatDate(invoice.createdAt)}
                                                </TableCell>
                                                <TableCell>
                                                    <div className={isOverdue ? 'text-red-600 font-medium' : ''}>
                                                        {formatDate(invoice.due_date)}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="font-bold">
                                                    {formatCurrency(invoice.total_amount)}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="space-y-1">
                                                        <div className="text-sm font-medium">
                                                            {formatCurrency(invoice.approved_amount)} / {formatCurrency(invoice.total_amount)}
                                                        </div>
                                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                                            <div 
                                                                className="bg-green-600 h-2 rounded-full" 
                                                                style={{ width: `${paymentProgress}%` }}
                                                            />
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            {paymentProgress}% paid
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {getPaymentMethodBadge(invoice.payment_method)}
                                                </TableCell>
                                                <TableCell>
                                                    {getStatusBadge(invoice)}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end space-x-2">
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => {
                                                                setSelectedInvoice(invoice);
                                                                setShowViewDialog(true);
                                                            }}
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                        
                                                        {/* Show approve/reject buttons for PARTIALLY_PAID or PENDING invoices */}
                                                        {(invoice.status === 'PARTIALLY_PAID' || invoice.status === 'PENDING') && (
                                                            <>
                                                                <Button
                                                                    size="sm"
                                                                    variant="default"
                                                                    className="bg-green-600 hover:bg-green-700"
                                                                    onClick={() => {
                                                                        setSelectedInvoice(invoice);
                                                                        setShowApproveDialog(true);
                                                                    }}
                                                                >
                                                                    <Check className="h-4 w-4" />
                                                                </Button>
                                                                <Button
                                                                    size="sm"
                                                                    variant="destructive"
                                                                    onClick={() => {
                                                                        setSelectedInvoice(invoice);
                                                                        setShowRejectDialog(true);
                                                                    }}
                                                                >
                                                                    <X className="h-4 w-4" />
                                                                </Button>
                                                            </>
                                                        )}
                                                        
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => handleDownloadInvoice(invoice)}
                                                        >
                                                            <Download className="h-4 w-4" />
                                                        </Button>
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

            {/* View Invoice Dialog */}
            <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center">
                            <FileText className="h-5 w-5 mr-2 text-blue-600" />
                            Invoice Details
                        </DialogTitle>
                        <DialogDescription>
                            View complete invoice information
                        </DialogDescription>
                    </DialogHeader>
                    
                    {selectedInvoice && (
                        <div className="space-y-6">
                            {/* Invoice Header */}
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="text-2xl font-bold">{selectedInvoice.invoice_number}</h3>
                                    <div className="flex items-center space-x-2 mt-2">
                                        {getStatusBadge(selectedInvoice)}
                                        {getPaymentMethodBadge(selectedInvoice.payment_method)}
                                        {getPaymentTypeBadge(selectedInvoice.payment_option)}
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-sm text-gray-600">Created Date</div>
                                    <div className="font-medium">{formatDate(selectedInvoice.createdAt)}</div>
                                </div>
                            </div>

                            <Separator />

                            {/* Customer and Invoice Info */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <h4 className="text-sm font-medium text-gray-700 mb-3">Customer Information</h4>
                                    <div className="space-y-2">
                                        <div className="flex items-center space-x-2">
                                            <User className="h-4 w-4 text-gray-400" />
                                            <div>
                                                <div className="font-medium">{selectedInvoice.client_name}</div>
                                                <div className="text-sm text-gray-600">Customer Name</div>
                                            </div>
                                        </div>
                                        {selectedInvoice.client_phone && (
                                            <div className="flex items-center space-x-2">
                                                <Phone className="h-4 w-4 text-gray-400" />
                                                <div>
                                                    <div className="font-medium">{selectedInvoice.client_phone}</div>
                                                    <div className="text-sm text-gray-600">Phone Number</div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <h4 className="text-sm font-medium text-gray-700 mb-3">Invoice Details</h4>
                                    <div className="space-y-2">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Due Date:</span>
                                            <span className="font-medium">{formatDate(selectedInvoice.due_date)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Payment Method:</span>
                                            <span className="font-medium">{selectedInvoice.payment_method}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Payment Type:</span>
                                            <span className="font-medium">{selectedInvoice.payment_option}</span>
                                        </div>
                                        <Separator />
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Total Amount:</span>
                                            <span className="font-bold">{formatCurrency(selectedInvoice.total_amount)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Discount:</span>
                                            <span className="font-bold text-gray-600">{formatCurrency(selectedInvoice.discount)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Final Amount:</span>
                                            <span className="font-bold text-purple-600">{formatCurrency(selectedInvoice.final_amount)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Paid Amount:</span>
                                            <span className="font-bold text-green-600">{formatCurrency(selectedInvoice.approved_amount)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Due Amount:</span>
                                            <span className="font-bold text-amber-600">{formatCurrency(selectedInvoice.remaining_amount)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Items Count */}
                            {selectedInvoice.itemsCount > 0 && (
                                <div>
                                    <h4 className="text-sm font-medium text-gray-700 mb-2">Items</h4>
                                    <div className="p-3 bg-gray-50 rounded border">
                                        <p className="text-sm text-gray-700">
                                            {selectedInvoice.itemsCount} item(s) in this invoice
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Approval Status */}
                            <div>
                                <h4 className="text-sm font-medium text-gray-700 mb-3">Approval Status</h4>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                                        <div>
                                            <div className="text-sm font-medium">Accountant</div>
                                            <div className="text-xs text-gray-500">
                                                {selectedInvoice.accountant_approved ? 
                                                    formatDate(selectedInvoice._originalData?.accountant_approved_at) : 
                                                    'Not approved'}
                                            </div>
                                        </div>
                                        {selectedInvoice.accountant_approved ? 
                                            <CheckCircle className="h-5 w-5 text-green-500" /> : 
                                            <XCircle className="h-5 w-5 text-gray-400" />
                                        }
                                    </div>
                                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                                        <div>
                                            <div className="text-sm font-medium">Pharmacist</div>
                                            <div className="text-xs text-gray-500">
                                                {selectedInvoice.pharmacist_approved ? 
                                                    formatDate(selectedInvoice._originalData?.pharmacist_approved_at) : 
                                                    'Not approved'}
                                            </div>
                                        </div>
                                        {selectedInvoice.pharmacist_approved ? 
                                            <CheckCircle className="h-5 w-5 text-green-500" /> : 
                                            <XCircle className="h-5 w-5 text-gray-400" />
                                        }
                                    </div>
                                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                                        <div>
                                            <div className="text-sm font-medium">Owner</div>
                                            <div className="text-xs text-gray-500">
                                                {selectedInvoice.owner_approved ? 
                                                    formatDate(selectedInvoice._originalData?.owner_approved_at) : 
                                                    'Not approved'}
                                            </div>
                                        </div>
                                        {selectedInvoice.owner_approved ? 
                                            <CheckCircle className="h-5 w-5 text-green-500" /> : 
                                            <XCircle className="h-5 w-5 text-gray-400" />
                                        }
                                    </div>
                                </div>
                            </div>

                            {/* Notes */}
                            {selectedInvoice.notes && (
                                <div>
                                    <h4 className="text-sm font-medium text-gray-700 mb-2">Notes</h4>
                                    <div className="p-3 bg-gray-50 rounded border">
                                        <p className="text-sm text-gray-700">{selectedInvoice.notes}</p>
                                    </div>
                                </div>
                            )}

                            {/* Action Buttons */}
                            <div className="flex justify-end space-x-2 pt-4 border-t">
                                <Button
                                    variant="outline"
                                    onClick={() => handleDownloadInvoice(selectedInvoice)}
                                >
                                    <Download className="h-4 w-4 mr-2" />
                                    Download PDF
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        setShowViewDialog(false);
                                        setSelectedInvoice(selectedInvoice);
                                        setShowSendDialog(true);
                                    }}
                                >
                                    <Mail className="h-4 w-4 mr-2" />
                                    Send Email
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => window.print()}
                                >
                                    <Printer className="h-4 w-4 mr-2" />
                                    Print
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Approve Invoice Dialog */}
            <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Approve Invoice Payment</DialogTitle>
                        <DialogDescription>
                            Approve the remaining payment for this invoice.
                        </DialogDescription>
                    </DialogHeader>
                    
                    {selectedInvoice && (
                        <div className="space-y-4">
                            <div className="p-3 bg-green-50 rounded-md">
                                <div className="flex justify-between mb-2">
                                    <span className="text-sm font-medium">Invoice:</span>
                                    <span className="text-sm font-bold">{selectedInvoice.invoice_number}</span>
                                </div>
                                <div className="flex justify-between mb-2">
                                    <span className="text-sm font-medium">Customer:</span>
                                    <span className="text-sm">{selectedInvoice.client_name}</span>
                                </div>
                                <div className="flex justify-between mb-2">
                                    <span className="text-sm font-medium">Payment Method:</span>
                                    <span className="text-sm">{selectedInvoice.payment_method}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-sm font-medium">Amount to Approve:</span>
                                    <span className="text-sm font-bold text-green-600">{formatCurrency(selectedInvoice.remaining_amount)}</span>
                                </div>
                            </div>
                            
                            <div className="space-y-2">
                                <Label htmlFor="approvalNotes">Approval Notes (Optional)</Label>
                                <Textarea
                                    id="approvalNotes"
                                    value={approvalNotes}
                                    onChange={(e) => setApprovalNotes(e.target.value)}
                                    placeholder="Add any notes about this approval..."
                                    rows={3}
                                />
                            </div>
                        </div>
                    )}
                    
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => {
                                setShowApproveDialog(false);
                                setApprovalNotes('');
                            }}
                            disabled={actionLoading}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleApproveInvoice}
                            disabled={actionLoading}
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
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Reject Invoice Dialog */}
            <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Reject Invoice</DialogTitle>
                        <DialogDescription>
                            Please provide a reason for rejecting this invoice.
                        </DialogDescription>
                    </DialogHeader>
                    
                    <div className="space-y-4">
                        {selectedInvoice && (
                            <div className="p-3 bg-red-50 rounded-md">
                                <div className="flex justify-between mb-2">
                                    <span className="text-sm font-medium">Invoice:</span>
                                    <span className="text-sm font-bold">{selectedInvoice.invoice_number}</span>
                                </div>
                                <div className="flex justify-between mb-2">
                                    <span className="text-sm font-medium">Customer:</span>
                                    <span className="text-sm">{selectedInvoice.client_name}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-sm font-medium">Amount:</span>
                                    <span className="text-sm font-bold">{formatCurrency(selectedInvoice.total_amount)}</span>
                                </div>
                            </div>
                        )}
                        
                        <div className="space-y-2">
                            <Label htmlFor="rejectionReason">Rejection Reason *</Label>
                            <Textarea
                                id="rejectionReason"
                                value={rejectionReason}
                                onChange={(e) => setRejectionReason(e.target.value)}
                                placeholder="Enter the reason for rejecting this invoice..."
                                rows={4}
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
                        <Button
                            variant="destructive"
                            onClick={handleRejectInvoice}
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
                                    Reject Invoice
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Send Invoice Dialog */}
            <Dialog open={showSendDialog} onOpenChange={setShowSendDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Send Invoice</DialogTitle>
                        <DialogDescription>
                            Send this invoice to the customer.
                        </DialogDescription>
                    </DialogHeader>
                    
                    <div className="space-y-4">
                        {selectedInvoice && (
                            <div className="space-y-3">
                                <div className="p-3 bg-blue-50 rounded-md">
                                    <div className="flex justify-between mb-2">
                                        <span className="text-sm font-medium">Customer:</span>
                                        <span className="text-sm font-medium">{selectedInvoice.client_name}</span>
                                    </div>
                                    <div className="flex justify-between mb-2">
                                        <span className="text-sm font-medium">Invoice:</span>
                                        <span className="text-sm font-bold">{selectedInvoice.invoice_number}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-sm font-medium">Amount:</span>
                                        <span className="text-sm font-bold">{formatCurrency(selectedInvoice.total_amount)}</span>
                                    </div>
                                </div>
                                
                                <div className="space-y-2">
                                    <Label htmlFor="customerEmail">Customer Email *</Label>
                                    <Input
                                        id="customerEmail"
                                        type="email"
                                        value={customerEmail}
                                        onChange={(e) => setCustomerEmail(e.target.value)}
                                        placeholder="Enter customer email address"
                                        defaultValue={selectedInvoice.client_email}
                                    />
                                </div>
                                
                                <div className="space-y-2">
                                    <Label htmlFor="emailMessage">Message</Label>
                                    <Textarea
                                        id="emailMessage"
                                        value={emailMessage}
                                        onChange={(e) => setEmailMessage(e.target.value)}
                                        placeholder="Add a custom message for the customer..."
                                        rows={4}
                                        defaultValue={`Dear ${selectedInvoice.client_name},\n\nPlease find attached your invoice ${selectedInvoice.invoice_number} for ${formatCurrency(selectedInvoice.total_amount)}.\n\nDue Date: ${formatDate(selectedInvoice.due_date)}\n\nPayment Method: ${selectedInvoice.payment_method}\n\nThank you for your business!\n\nBest regards,\nThe Accounting Team`}
                                    />
                                </div>
                                
                                <div className="space-y-2">
                                    <Label htmlFor="sendMethod">Send Method</Label>
                                    <Select value={sendMethod} onValueChange={setSendMethod}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select method" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="EMAIL_ATTACHMENT">Email with PDF Attachment</SelectItem>
                                            <SelectItem value="SMS">SMS with Payment Link</SelectItem>
                                            <SelectItem value="BOTH">Both Email and SMS</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        )}
                    </div>
                    
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => {
                                setShowSendDialog(false);
                                setEmailMessage('');
                                setCustomerEmail('');
                                setSendMethod('EMAIL_ATTACHMENT');
                            }}
                            disabled={actionLoading}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSendInvoice}
                            disabled={actionLoading || (!selectedInvoice?.client_email && !customerEmail)}
                            className="bg-blue-600 hover:bg-blue-700"
                        >
                            {actionLoading ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    Sending...
                                </>
                            ) : (
                                <>
                                    <Mail className="h-4 w-4 mr-2" />
                                    Send Invoice
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </DashboardLayout>
    );
}

export default Invoices;