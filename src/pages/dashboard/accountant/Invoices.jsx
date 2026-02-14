import React, { useEffect, useState } from 'react'
import { DashboardLayout } from "../../../components/layout/DashboardLayout"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../../../components/ui/dialog';
import { Label } from '../../../components/ui/label';
import { Textarea } from '../../../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Separator } from '../../../components/ui/separator';
import { toast } from 'sonner';
import { accountantService } from '../../../services/accountant.service';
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
  Clock,
  CheckCircle,
  XCircle,
  Send,
  Bell,
  Package,
  Truck,
  ShieldCheck,
  CreditCard,
  MoreVertical,
  ChevronDown,
  Filter,
  Smartphone,
  Tablet,
  Monitor,
  Edit,
  Copy,
  Share2,
  Trash2,
  Receipt,
  CreditCardIcon,
  Smartphone as SmartphoneIcon,
  TrendingUp,
  Percent,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Banknote,
  Wallet,
  CreditCard as CreditCardIcon2,
  Info,
  FileSpreadsheet,
  Percent as PercentIcon,
  ArrowUp,
  ArrowDown,
  Save,
  Send as SendIcon
} from 'lucide-react';
import { useCurrency } from '../../../hooks/useCurrency';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuGroup,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
  DropdownMenuShortcut
} from '../../../components/ui/dropdown-menu';
import { Input } from '../../../components/ui/input';
import { Progress } from '../../../components/ui/progress';
import { cn } from '../../../utils/cn';

function AccountantInvoices() {
  const { formatCurrency } = useCurrency();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showReminderDialog, setShowReminderDialog] = useState(false);
  const [showApprovePaymentDialog, setShowApprovePaymentDialog] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [reminderMessage, setReminderMessage] = useState('');
  const [reminderMethod, setReminderMethod] = useState('EMAIL');
  const [paymentType, setPaymentType] = useState('FULL');
  const [paymentAmountOptions] = useState([25, 50, 75, 100]);
  
  // Payment Steps State
  const [currentStep, setCurrentStep] = useState(1);
  const [paymentDetails, setPaymentDetails] = useState({
    amount: '',
    paymentMethod: 'CASH',
    referenceNumber: '',
    notes: '',
    confirmation: false
  });
  
  // Sticky button state
  const [isStickyVisible, setIsStickyVisible] = useState(true);
  
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    partiallyPaid: 0,
    approvedForDelivery: 0,
    paid: 0,
    overdue: 0,
    totalAmount: 0
  });
  const [filter, setFilter] = useState('ALL');
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);

  // Payment Steps Configuration
  const paymentSteps = [
    { id: 1, title: 'Payment Type', description: 'Choose payment type' },
    { id: 2, title: 'Amount & Method', description: 'Enter payment details' },
    { id: 3, title: 'Review & Confirm', description: 'Verify information' }
  ];

  useEffect(() => {
    loadInvoices();
    
    const checkScreenSize = () => {
      const width = window.innerWidth;
      setIsMobile(width < 768);
      setIsTablet(width >= 768 && width < 1024);
    };
    
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Handle scroll in payment dialog
  useEffect(() => {
    if (!showApprovePaymentDialog) return;

    const handleScroll = () => {
      const dialogContent = document.querySelector('.payment-dialog-content');
      if (dialogContent) {
        const scrollTop = dialogContent.scrollTop;
        const scrollHeight = dialogContent.scrollHeight;
        const clientHeight = dialogContent.clientHeight;
        
        // Show sticky buttons when scrolled down
        setIsStickyVisible(scrollTop > 100 || (scrollHeight - clientHeight - scrollTop) < 100);
      }
    };

    const dialogContent = document.querySelector('.payment-dialog-content');
    if (dialogContent) {
      dialogContent.addEventListener('scroll', handleScroll);
      return () => dialogContent.removeEventListener('scroll', handleScroll);
    }
  }, [showApprovePaymentDialog]);

  const loadInvoices = async () => {
    try {
      setLoading(true);
      const response = await accountantService.getInvoices();
      const invoiceData = response.results || [];
      setInvoices(invoiceData);
      calculateStats(invoiceData);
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
    const approvedForDelivery = invoiceData.filter(inv => inv.status === 'APPROVED_FOR_DELIVERY').length;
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
      approvedForDelivery,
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
    const isOverdue = new Date(invoice.due_date) < new Date() && 
                    (invoice.status === 'PENDING' || invoice.status === 'PARTIALLY_PAID');
    
    if (isOverdue) {
      return (
        <Badge className="bg-red-100 text-red-800 hover:bg-red-100 text-xs sm:text-sm">
          {isMobile ? 'Overdue' : 'Overdue'}
        </Badge>
      );
    }

    switch (invoice.status) {
      case 'PAID':
        return (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-100 text-xs sm:text-sm">
            {isMobile ? 'Paid' : 'Paid'}
          </Badge>
        );
      case 'PARTIALLY_PAID':
        return (
          <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100 text-xs sm:text-sm">
            {isMobile ? 'Partial' : 'Partially'}
          </Badge>
        );
      case 'APPROVED_FOR_DELIVERY':
        return (
          <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-100 text-xs sm:text-sm">
            {isMobile ? (
              <Package className="h-3 w-3" />
            ) : (
              <>
                <Package className="h-3 w-3 mr-1" />
                Approved for Delivery
              </>
            )}
          </Badge>
        );
      case 'PENDING':
        return (
          <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100 text-xs sm:text-sm">
            {isMobile ? 'Pending' : 'Pending'}
          </Badge>
        );
      case 'REJECTED':
        return (
          <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100 text-xs sm:text-sm">
            {isMobile ? 'Rejected' : 'Rejected'}
          </Badge>
        );
      default:
        return <Badge variant="outline" className="text-xs sm:text-sm">{invoice.status}</Badge>;
    }
  };

  // Initialize payment approval wizard
  const handleOpenApprovePayment = (invoice, type = 'FULL') => {
    setSelectedInvoice(invoice);
    setPaymentType(type);
    setCurrentStep(1);
    setIsStickyVisible(true);
    
    const remainingAmount = parseFloat(invoice.remaining_amount || 0);
    let initialAmount = '';
    
    if (type === 'FULL') {
      initialAmount = remainingAmount.toString();
    } else if (type === 'PARTIAL') {
      initialAmount = (remainingAmount * 0.5).toFixed(2);
    }
    
    setPaymentDetails({
      amount: initialAmount,
      paymentMethod: 'CASH',
      referenceNumber: `PAY-${Date.now()}`,
      notes: `${type === 'FULL' ? 'Full' : 'Partial'} payment for invoice ${invoice.invoice_number}`,
      confirmation: false
    });
    setShowApprovePaymentDialog(true);
  };

  // Handle next step in wizard
  const handleNextStep = () => {
    // Validate current step before proceeding
    if (currentStep === 1) {
      // Step 1 validation: Payment type is selected
      if (!paymentType) {
        toast.error('Please select a payment type');
        return;
      }
    } else if (currentStep === 2) {
      // Step 2 validation: Amount and method
      const paymentAmount = parseFloat(paymentDetails.amount);
      if (isNaN(paymentAmount) || paymentAmount <= 0) {
        toast.error('Please enter a valid payment amount');
        return;
      }

      const remainingAmount = parseFloat(selectedInvoice.remaining_amount || 0);
      if (paymentAmount > remainingAmount) {
        toast.error(`Payment amount cannot exceed remaining balance of ${formatCurrency(remainingAmount)}`);
        return;
      }

      if (!paymentDetails.paymentMethod) {
        toast.error('Please select a payment method');
        return;
      }
    }
    
    setCurrentStep(prev => Math.min(prev + 1, paymentSteps.length));
    
    // Scroll to top when moving to next step
    const dialogContent = document.querySelector('.payment-dialog-content');
    if (dialogContent) {
      dialogContent.scrollTop = 0;
    }
  };

  // Handle previous step
  const handlePrevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
    
    // Scroll to top when moving to previous step
    const dialogContent = document.querySelector('.payment-dialog-content');
    if (dialogContent) {
      dialogContent.scrollTop = 0;
    }
  };

  // Handle percentage button click
  const handlePercentageClick = (percentage) => {
    if (!selectedInvoice) return;
    
    const remainingAmount = parseFloat(selectedInvoice.remaining_amount || 0);
    const calculatedAmount = (remainingAmount * (percentage / 100)).toFixed(2);
    
    setPaymentDetails(prev => ({
      ...prev,
      amount: calculatedAmount
    }));
    
    if (percentage < 100) {
      setPaymentType('PARTIAL');
    } else {
      setPaymentType('FULL');
    }
  };

  // Submit payment
  const handleSubmitPayment = async () => {
    if (!selectedInvoice) return;
    
    const paymentAmount = parseFloat(paymentDetails.amount);
    if (isNaN(paymentAmount) || paymentAmount <= 0) {
      toast.error('Please enter a valid payment amount');
      return;
    }

    const remainingAmount = parseFloat(selectedInvoice.remaining_amount || 0);
    if (paymentAmount > remainingAmount) {
      toast.error(`Payment amount cannot exceed remaining balance of ${formatCurrency(remainingAmount)}`);
      return;
    }

    try {
      setActionLoading(true);
      
      const paymentData = {
        amount: paymentAmount,
        payment_method: paymentDetails.paymentMethod,
        reference_number: paymentDetails.referenceNumber || `PAY-${Date.now()}`,
        notes: paymentDetails.notes,
        status: 'APPROVED',
        invoice_id: selectedInvoice.id,
        is_partial: paymentType === 'PARTIAL'
      };
      
      await invoiceService.addPartialPayment(selectedInvoice.id, paymentData);
      
      const successMessage = paymentType === 'FULL' 
        ? 'Full payment approved successfully! Invoice marked as PAID.'
        : `Partial payment of ${formatCurrency(paymentAmount)} approved successfully!`;
      
      toast.success(successMessage);
      
      // Reset and close
      resetPaymentWizard();
      loadInvoices();
      
    } catch (error) {
      console.error('Failed to approve payment:', error);
      toast.error(error.response?.data?.error || 'Failed to process payment');
    } finally {
      setActionLoading(false);
    }
  };

  // Reset payment wizard
  const resetPaymentWizard = () => {
    setCurrentStep(1);
    setPaymentDetails({
      amount: '',
      paymentMethod: 'CASH',
      referenceNumber: '',
      notes: '',
      confirmation: false
    });
    setPaymentType('FULL');
    setShowApprovePaymentDialog(false);
    setSelectedInvoice(null);
    setIsStickyVisible(true);
  };

  // Handle opening reminder dialog with smart message
  const handleOpenReminder = (invoice) => {
    setSelectedInvoice(invoice);
    
    const remainingAmount = parseFloat(invoice.remaining_amount || 0);
    const totalAmount = parseFloat(invoice.total_amount || 1);
    const paidPercentage = ((totalAmount - remainingAmount) / totalAmount * 100).toFixed(0);
    const daysOverdue = Math.floor((new Date() - new Date(invoice.due_date)) / (1000 * 60 * 60 * 24));
    
    let message = `URGENT: OUTSTANDING BALANCE REMINDER\n\n`;
    message += `Dear ${invoice.client_name},\n\n`;
    
    message += `📦 PRODUCT DELIVERY CONFIRMED\n`;
    message += `We confirm that your order has been delivered as per invoice ${invoice.invoice_number}.\n\n`;
    
    message += `💰 PAYMENT STATUS: PARTIALLY PAID\n`;
    message += `• Invoice Amount: ${formatCurrency(totalAmount)}\n`;
    message += `• Amount Paid: ${formatCurrency(invoice.approved_amount)}\n`;
    message += `• Outstanding Balance: ${formatCurrency(remainingAmount)}\n`;
    message += `• Payment Completion: ${paidPercentage}%\n`;
    
    if (daysOverdue > 0) {
      message += `• Days Overdue: ${daysOverdue} days\n`;
    }
    
    message += `\n⚠️ ATTENTION REQUIRED\n`;
    message += `The outstanding balance of ${formatCurrency(remainingAmount)} is now overdue and requires immediate attention.\n\n`;
    
    message += `📅 IMPORTANT NOTES:\n`;
    message += `1. Product delivery was completed on good faith based on your initial payment\n`;
    message += `2. The remaining balance was expected to be settled within the agreed terms\n`;
    message += `3. This outstanding amount is affecting our accounting records\n\n`;
    
    message += `💳 SETTLEMENT OPTIONS:\n`;
    message += `Please settle the balance using any of these methods:\n`;
    message += `• Mobile Money: 078X XXX XXX\n`;
    message += `• Bank Transfer: [Your Bank Details]\n`;
    message += `• Cash Payment: Visit our pharmacy\n`;
    message += `• Online Payment: [Payment Link if available]\n\n`;
    
    message += `⏰ URGENT TIMELINE:\n`;
    message += `To avoid further actions, please clear the outstanding balance within 24 hours.\n\n`;
    
    message += `📞 CONTACT FOR PAYMENT CONFIRMATION:\n`;
    message += `Once payment is made, please send proof of payment to:\n`;
    message += `Email: accounting@yourpharmacy.com\n`;
    message += `Phone: 078X XXX XXX\n\n`;
    
    message += `We appreciate your prompt attention to this matter.\n\n`;
    message += `Sincerely,\n`;
    message += `Accounts Receivable Department\n`;
    message += `Your Pharmacy Name`;
    
    setReminderMessage(message);
    setShowReminderDialog(true);
  };

  const handleSendReminder = async () => {
    if (!selectedInvoice) return;
    
    try {
      setActionLoading(true);
      
      const reminderData = {
        message: reminderMessage,
        method: reminderMethod,
        invoice_id: selectedInvoice.id
      };
      
      await invoiceService.sendReminder(selectedInvoice.id, reminderData);
      
      toast.success('Reminder sent successfully');
      setShowReminderDialog(false);
      setReminderMessage('');
      setReminderMethod('EMAIL');
      loadInvoices();
    } catch (error) {
      console.error('Failed to send reminder:', error);
      toast.error(error.response?.data?.error || 'Failed to send reminder');
    } finally {
      setActionLoading(false);
      setSelectedInvoice(null);
    }
  };

  const handleDownloadInvoice = async (invoice) => {
    try {
      const response = await invoiceService.downloadInvoice(invoice.id);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoice-${invoice.invoice_number}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success('Invoice downloaded successfully');
    } catch (error) {
      console.error('Failed to download invoice:', error);
      toast.error('Failed to download invoice');
    }
  };

  const handlePrintInvoice = (invoice) => {
    setSelectedInvoice(invoice);
    toast.info('Opening print dialog...');
    setTimeout(() => window.print(), 500);
  };

  const handleCopyInvoiceLink = (invoice) => {
    const link = `${window.location.origin}/invoices/${invoice.id}`;
    navigator.clipboard.writeText(link);
    toast.success('Invoice link copied to clipboard');
  };

  const handleShareInvoice = async (invoice) => {
    try {
      const link = `${window.location.origin}/invoices/${invoice.id}`;
      if (navigator.share) {
        await navigator.share({
          title: `Invoice ${invoice.invoice_number}`,
          text: `Invoice ${invoice.invoice_number} for ${invoice.client_name}`,
          url: link,
        });
      } else {
        navigator.clipboard.writeText(link);
        toast.success('Invoice link copied to clipboard');
      }
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleDeleteInvoice = async (invoice) => {
    if (!confirm(`Are you sure you want to delete invoice ${invoice.invoice_number}?`)) return;
    
    try {
      setActionLoading(true);
      await invoiceService.deleteInvoice(invoice.id);
      toast.success('Invoice deleted successfully');
      loadInvoices();
    } catch (error) {
      console.error('Failed to delete invoice:', error);
      toast.error(error.response?.data?.error || 'Failed to delete invoice');
    } finally {
      setActionLoading(false);
    }
  };

  const getFilteredInvoices = () => {
    if (filter === 'ALL') return invoices;
    
    return invoices.filter(invoice => {
      if (filter === 'OVERDUE') {
        return new Date(invoice.due_date) < new Date() && 
              (invoice.status === 'PENDING' || invoice.status === 'PARTIALLY_PAID');
      }
      if (filter === 'READY_FOR_DELIVERY') {
        return invoice.status === 'APPROVED_FOR_DELIVERY';
      }
      return invoice.status === filter;
    });
  };

  const getPaymentProgress = (invoice) => {
    const paid = parseFloat(invoice.approved_amount || 0);
    const total = parseFloat(invoice.total_amount || 1);
    return Math.round((paid / total) * 100);
  };

  const getDeliveryActions = (invoice) => {
    if (invoice.status !== 'APPROVED_FOR_DELIVERY') return null;

    const deliveryInfo = invoice.delivery_approved_at ? 
      `Approved on ${formatDate(invoice.delivery_approved_at)}` : 
      'Pending delivery';

    return (
      <div className="mt-1">
        <div className="text-xs text-purple-600 truncate">{deliveryInfo}</div>
        {invoice.delivery_notes && (
          <div className="text-xs text-gray-500 truncate">
            📝 {invoice.delivery_notes}
          </div>
        )}
      </div>
    );
  };

  // Check if invoice can be marked as fully paid
  const canMarkAsPaid = (invoice) => {
    return invoice.status === 'APPROVED_FOR_DELIVERY' || 
          invoice.status === 'PARTIALLY_PAID' ||
          invoice.status === 'PENDING';
  };

  // Invoice Actions Dropdown Component
  const InvoiceActionsDropdown = ({ invoice }) => {
    const remainingAmount = parseFloat(invoice.remaining_amount || 0);
    const paymentProgress = getPaymentProgress(invoice);
    
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-8 w-8 p-0 hover:bg-gray-100"
          >
            <MoreVertical className="h-4 w-4" />
            <span className="sr-only">Open menu</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent 
          align="end" 
          className={`w-56 ${isMobile ? 'mr-2' : ''}`}
        >
          <DropdownMenuLabel className="text-xs font-normal">
            <div className="flex flex-col space-y-1">
              <span className="font-semibold text-sm">{invoice.invoice_number}</span>
              <span className="text-gray-500">{invoice.client_name}</span>
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs">Status:</span>
                {getStatusBadge(invoice)}
              </div>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => {
              setSelectedInvoice(invoice);
              setShowViewDialog(true);
            }}>
              <Eye className="mr-2 h-4 w-4" />
              View Details
              <DropdownMenuShortcut>⌘V</DropdownMenuShortcut>
            </DropdownMenuItem>
            
            <DropdownMenuItem onClick={() => handleDownloadInvoice(invoice)}>
              <Download className="mr-2 h-4 w-4" />
              Download PDF
              <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
            </DropdownMenuItem>
            
            <DropdownMenuItem onClick={() => handlePrintInvoice(invoice)}>
              <Printer className="mr-2 h-4 w-4" />
              Print
              <DropdownMenuShortcut>⌘P</DropdownMenuShortcut>
            </DropdownMenuItem>
            
            <DropdownMenuItem onClick={() => handleCopyInvoiceLink(invoice)}>
              <Copy className="mr-2 h-4 w-4" />
              Copy Link
            </DropdownMenuItem>
            
            <DropdownMenuItem onClick={() => handleShareInvoice(invoice)}>
              <Share2 className="mr-2 h-4 w-4" />
              Share
            </DropdownMenuItem>
          </DropdownMenuGroup>
          
          <DropdownMenuSeparator />
          
          {/* Payment Actions Group */}
          <DropdownMenuLabel className="text-xs font-semibold text-gray-700">
            Payment Actions
          </DropdownMenuLabel>
          
          {remainingAmount > 0 && canMarkAsPaid(invoice) && (
            <>
              <DropdownMenuItem 
                onClick={() => handleOpenApprovePayment(invoice, 'FULL')}
                className="text-green-600 hover:text-green-700 hover:bg-green-50"
              >
                <CheckCircle className="mr-2 h-4 w-4" />
                Mark as Fully Paid
                <div className="ml-auto text-xs font-semibold">
                  {formatCurrency(remainingAmount)}
                </div>
              </DropdownMenuItem>
              
              <DropdownMenuItem 
                onClick={() => handleOpenApprovePayment(invoice, 'PARTIAL')}
                className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
              >
                <TrendingUp className="mr-2 h-4 w-4" />
                Add Partial Payment
              </DropdownMenuItem>
            </>
          )}
          
          {invoice.status === 'APPROVED_FOR_DELIVERY' && remainingAmount > 0 && (
            <DropdownMenuItem 
              onClick={() => handleOpenReminder(invoice)}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <Bell className="mr-2 h-4 w-4" />
              Send Reminder
              <div className="ml-auto text-xs font-semibold">
                {formatCurrency(remainingAmount)}
              </div>
            </DropdownMenuItem>
          )}
          
          {/* Quick Payment Methods Submenu */}
          {remainingAmount > 0 && (
            <DropdownMenuSub>
              <DropdownMenuSubTrigger className="text-blue-600 hover:text-blue-700">
                <CreditCardIcon className="mr-2 h-4 w-4" />
                Quick Payment
              </DropdownMenuSubTrigger>
              <DropdownMenuPortal>
                <DropdownMenuSubContent>
                  <DropdownMenuItem onClick={() => {
                    handleOpenApprovePayment(invoice, 'FULL');
                    setPaymentDetails(prev => ({
                      ...prev,
                      paymentMethod: 'CASH'
                    }));
                  }}>
                    <DollarSign className="mr-2 h-4 w-4" />
                    Full Cash Payment
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => {
                    handleOpenApprovePayment(invoice, 'PARTIAL');
                    setPaymentDetails(prev => ({
                      ...prev,
                      paymentMethod: 'MOBILE_MONEY'
                    }));
                  }}>
                    <SmartphoneIcon className="mr-2 h-4 w-4" />
                    Partial Mobile Money
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => {
                    handleOpenApprovePayment(invoice, 'FULL');
                    setPaymentDetails(prev => ({
                      ...prev,
                      paymentMethod: 'BANK_TRANSFER'
                    }));
                  }}>
                    <CreditCard className="mr-2 h-4 w-4" />
                    Full Bank Transfer
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuPortal>
            </DropdownMenuSub>
          )}
          
          {/* View Payment History */}
          {invoice.Payments && invoice.Payments.length > 0 && (
            <DropdownMenuItem onClick={() => {
              setSelectedInvoice(invoice);
              setShowViewDialog(true);
            }}>
              <Receipt className="mr-2 h-4 w-4" />
              View Payment History
              <div className="ml-auto text-xs">
                {invoice.Payments.length} payment(s)
              </div>
            </DropdownMenuItem>
          )}
          
          <DropdownMenuSeparator />
          
          {/* Dangerous Actions */}
          <DropdownMenuItem 
            onClick={() => handleDeleteInvoice(invoice)}
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete Invoice
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };

  // Mobile invoice card view with dropdown
  const renderMobileInvoiceCard = (invoice) => {
    const isOverdue = new Date(invoice.due_date) < new Date() && 
                    (invoice.status === 'PENDING' || invoice.status === 'PARTIALLY_PAID');
    const paymentProgress = getPaymentProgress(invoice);
    const remainingAmount = parseFloat(invoice.remaining_amount || 0);
    
    return (
      <Card key={invoice.id} className={`mb-3 ${isOverdue ? 'border-red-200' : ''}`}>
        <CardContent className="pt-4">
          <div className="space-y-3">
            {/* Header */}
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center space-x-2">
                  <FileText className="h-4 w-4 text-blue-500" />
                  <div className="font-bold">{invoice.invoice_number}</div>
                </div>
                <div className="text-sm text-gray-500">{invoice.client_name}</div>
              </div>
              <div className="flex items-center space-x-2">
                {getStatusBadge(invoice)}
                <InvoiceActionsDropdown invoice={invoice} />
              </div>
            </div>
            
            {/* Client Info */}
            <div className="text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Phone:</span>
                <span className="font-medium">{invoice.client_phone || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Created:</span>
                <span className="font-medium">{formatDate(invoice.createdAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Due Date:</span>
                <span className={`font-medium ${isOverdue ? 'text-red-600' : ''}`}>
                  {formatDate(invoice.due_date)}
                </span>
              </div>
            </div>
            
            {/* Amounts */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gray-50 p-2 rounded">
                <div className="text-xs text-gray-600">Total Amount</div>
                <div className="font-bold text-lg">{formatCurrency(invoice.total_amount)}</div>
              </div>
              <div className={`p-2 rounded ${remainingAmount > 0 ? 'bg-red-50' : 'bg-green-50'}`}>
                <div className="text-xs text-gray-600">Balance Due</div>
                <div className={`font-bold text-lg ${remainingAmount > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {formatCurrency(remainingAmount)}
                </div>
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
                  className={`h-2 rounded-full ${
                    paymentProgress === 100 ? 'bg-green-600' : 
                    paymentProgress > 0 ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                  style={{ width: `${paymentProgress}%` }}
                />
              </div>
              <div className="text-xs text-gray-500 text-center">
                {formatCurrency(invoice.approved_amount)} of {formatCurrency(invoice.total_amount)}
              </div>
            </div>
            
            {/* Delivery Info (if applicable) */}
            {invoice.status === 'APPROVED_FOR_DELIVERY' && (
              <div className="bg-purple-50 p-2 rounded border border-purple-100">
                <div className="flex items-center space-x-1">
                  <Package className="h-3 w-3 text-purple-600" />
                  <span className="text-xs font-medium text-purple-700">Ready for Delivery</span>
                </div>
                {invoice.delivery_approved_at && (
                  <div className="text-xs text-purple-600 mt-1">
                    Approved: {formatDate(invoice.delivery_approved_at)}
                  </div>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  // Step 1: Payment Type Selection
  const renderStep1 = () => (
    <div className="space-y-6 pb-24"> {/* Added padding for sticky buttons */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 mb-3">
          <Banknote className="h-6 w-6 text-blue-600" />
        </div>
        <h3 className="text-lg font-semibold">Select Payment Type</h3>
        <p className="text-sm text-gray-500 mt-1">
          Choose how you want to process this payment
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => setPaymentType('FULL')}
          className={cn(
            "p-4 rounded-lg border-2 transition-all duration-200 text-left",
            paymentType === 'FULL'
              ? "border-green-500 bg-green-50"
              : "border-gray-200 hover:border-green-300 hover:bg-gray-50"
          )}
        >
          <div className="flex items-start space-x-3">
            <div className={cn(
              "flex-shrink-0 w-6 h-6 rounded-full border flex items-center justify-center",
              paymentType === 'FULL' 
                ? "border-green-500 bg-green-500" 
                : "border-gray-300"
            )}>
              {paymentType === 'FULL' && <Check className="h-4 w-4 text-white" />}
            </div>
            <div>
              <div className="font-semibold text-gray-900">Full Payment</div>
              <p className="text-sm text-gray-500 mt-1">
                Mark the invoice as fully paid. All outstanding balance will be cleared.
              </p>
              {selectedInvoice && (
                <div className="mt-2 text-sm font-medium text-green-600">
                  Balance: {formatCurrency(selectedInvoice.remaining_amount)}
                </div>
              )}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setPaymentType('PARTIAL')}
          className={cn(
            "p-4 rounded-lg border-2 transition-all duration-200 text-left",
            paymentType === 'PARTIAL'
              ? "border-blue-500 bg-blue-50"
              : "border-gray-200 hover:border-blue-300 hover:bg-gray-50"
          )}
        >
          <div className="flex items-start space-x-3">
            <div className={cn(
              "flex-shrink-0 w-6 h-6 rounded-full border flex items-center justify-center",
              paymentType === 'PARTIAL' 
                ? "border-blue-500 bg-blue-500" 
                : "border-gray-300"
            )}>
              {paymentType === 'PARTIAL' && <Check className="h-4 w-4 text-white" />}
            </div>
            <div>
              <div className="font-semibold text-gray-900">Partial Payment</div>
              <p className="text-sm text-gray-500 mt-1">
                Record a partial payment. Invoice will remain partially paid status.
              </p>
              {selectedInvoice && (
                <div className="mt-2 text-sm text-gray-600">
                  Current paid: {formatCurrency(selectedInvoice.approved_amount)}
                </div>
              )}
            </div>
          </div>
        </button>
      </div>

      <div className="bg-gray-50 p-4 rounded-lg">
        <div className="flex items-center text-sm">
          <Info className="h-4 w-4 text-gray-400 mr-2" />
          <span className="text-gray-600">
            {paymentType === 'FULL' 
              ? 'Full payment will change invoice status to PAID.'
              : 'Partial payment will keep the invoice as PARTIALLY_PAID.'}
          </span>
        </div>
      </div>
    </div>
  );

  // Step 2: Amount & Method
  const renderStep2 = () => (
    <div className="space-y-6 pb-24"> {/* Added padding for sticky buttons */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 mb-3">
          <CreditCardIcon2 className="h-6 w-6 text-blue-600" />
        </div>
        <h3 className="text-lg font-semibold">Enter Payment Details</h3>
        <p className="text-sm text-gray-500 mt-1">
          Specify the payment amount and method
        </p>
      </div>

      {/* Invoice Summary */}
      <div className="bg-blue-50 p-4 rounded-lg">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-xs font-medium text-gray-600">Invoice</div>
            <div className="font-bold">{selectedInvoice?.invoice_number}</div>
          </div>
          <div>
            <div className="text-xs font-medium text-gray-600">Balance Due</div>
            <div className="font-bold text-red-600">
              {formatCurrency(selectedInvoice?.remaining_amount || 0)}
            </div>
          </div>
        </div>
      </div>

      {/* Payment Amount */}
      <div className="space-y-3">
        <Label htmlFor="paymentAmount" className="text-sm font-medium">
          Payment Amount *
        </Label>
        <div className="relative">
          <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            type="number"
            id="paymentAmount"
            value={paymentDetails.amount}
            onChange={(e) => setPaymentDetails({
              ...paymentDetails,
              amount: e.target.value
            })}
            className="pl-10"
            min="0.01"
            max={selectedInvoice?.remaining_amount}
            step="0.01"
            placeholder="0.00"
          />
        </div>
        
        {/* Quick Amount Buttons */}
        <div className="flex flex-wrap gap-2">
          {paymentAmountOptions.map((percentage) => (
            <Button
              key={percentage}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handlePercentageClick(percentage)}
              className="text-xs"
            >
              <PercentIcon className="h-3 w-3 mr-1" />
              {percentage}%
            </Button>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              if (selectedInvoice) {
                setPaymentDetails(prev => ({
                  ...prev,
                  amount: selectedInvoice.remaining_amount
                }));
                setPaymentType('FULL');
              }
            }}
            className="text-xs border-green-200 text-green-700"
          >
            Full Amount
          </Button>
        </div>
      </div>

      {/* Payment Method */}
      <div className="space-y-3">
        <Label htmlFor="paymentMethod" className="text-sm font-medium">
          Payment Method *
        </Label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { value: 'CASH', label: 'Cash', icon: Banknote },
            { value: 'MOBILE_MONEY', label: 'Mobile Money', icon: SmartphoneIcon },
            { value: 'BANK_TRANSFER', label: 'Bank Transfer', icon: CreditCardIcon2 },
            { value: 'CARD', label: 'Card', icon: CreditCard },
            { value: 'CHECK', label: 'Check', icon: FileText },
            { value: 'OTHER', label: 'Other', icon: MoreVertical }
          ].map((method) => (
            <button
              key={method.value}
              type="button"
              onClick={() => setPaymentDetails({
                ...paymentDetails,
                paymentMethod: method.value
              })}
              className={cn(
                "p-3 rounded-lg border flex flex-col items-center justify-center transition-all duration-200",
                paymentDetails.paymentMethod === method.value
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 hover:border-blue-300 hover:bg-gray-50"
              )}
            >
              <method.icon className={cn(
                "h-5 w-5 mb-2",
                paymentDetails.paymentMethod === method.value
                  ? "text-blue-600"
                  : "text-gray-400"
              )} />
              <span className="text-xs font-medium">{method.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Reference Number */}
      <div className="space-y-2">
        <Label htmlFor="referenceNumber" className="text-sm font-medium">
          Reference Number
        </Label>
        <Input
          type="text"
          id="referenceNumber"
          value={paymentDetails.referenceNumber}
          onChange={(e) => setPaymentDetails({
            ...paymentDetails,
            referenceNumber: e.target.value
          })}
          placeholder="Transaction ID, Check #, etc."
        />
        <p className="text-xs text-gray-500">
          Optional: Leave blank to auto-generate
        </p>
      </div>
    </div>
  );

  // Step 3: Review & Confirm
  const renderStep3 = () => (
    <div className="space-y-6 pb-24"> {/* Added padding for sticky buttons */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-green-100 mb-3">
          <ShieldCheck className="h-6 w-6 text-green-600" />
        </div>
        <h3 className="text-lg font-semibold">Review & Confirm</h3>
        <p className="text-sm text-gray-500 mt-1">
          Please review all details before submitting
        </p>
      </div>

      {/* Invoice Summary */}
      <div className="border rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="font-bold">{selectedInvoice?.invoice_number}</div>
          <div className="text-sm text-gray-500">{selectedInvoice?.client_name}</div>
        </div>
        
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Payment Type:</span>
            <Badge className={
              paymentType === 'FULL' 
                ? 'bg-green-100 text-green-800' 
                : 'bg-blue-100 text-blue-800'
            }>
              {paymentType === 'FULL' ? 'Full Payment' : 'Partial Payment'}
            </Badge>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Amount:</span>
            <div className="font-bold text-lg">
              {formatCurrency(paymentDetails.amount)}
            </div>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Payment Method:</span>
            <div className="font-medium capitalize">
              {paymentDetails.paymentMethod.replace('_', ' ').toLowerCase()}
            </div>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Reference:</span>
            <div className="font-mono text-sm">
              {paymentDetails.referenceNumber || 'Auto-generated'}
            </div>
          </div>
          
          {paymentDetails.notes && (
            <div className="pt-3 border-t">
              <div className="text-gray-600 mb-1">Notes:</div>
              <div className="text-sm text-gray-700 bg-gray-50 p-2 rounded">
                {paymentDetails.notes}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Impact Summary */}
      <div className={cn(
        "p-4 rounded-lg",
        paymentType === 'FULL' 
          ? "bg-green-50 border border-green-200"
          : "bg-blue-50 border border-blue-200"
      )}>
        <h4 className="font-medium mb-2">This will:</h4>
        <ul className="space-y-2 text-sm">
          <li className="flex items-start">
            <CheckCircle2 className="h-4 w-4 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
            <span>Record a {paymentType === 'FULL' ? 'full' : 'partial'} payment of {formatCurrency(paymentDetails.amount)}</span>
          </li>
          <li className="flex items-start">
            <CheckCircle2 className="h-4 w-4 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
            <span>
              {paymentType === 'FULL' 
                ? 'Change invoice status to PAID'
                : 'Update invoice balance and keep as PARTIALLY_PAID'}
            </span>
          </li>
          <li className="flex items-start">
            <CheckCircle2 className="h-4 w-4 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
            <span>Update payment history and accounting records</span>
          </li>
        </ul>
      </div>

      {/* Notes Field */}
      <div className="space-y-2">
        <Label htmlFor="finalNotes" className="text-sm font-medium">
          Additional Notes (Optional)
        </Label>
        <Textarea
          id="finalNotes"
          value={paymentDetails.notes}
          onChange={(e) => setPaymentDetails({
            ...paymentDetails,
            notes: e.target.value
          })}
          placeholder="Add any additional notes about this payment..."
          rows={2}
          className="text-sm"
        />
      </div>

      {/* Confirmation Checkbox */}
      <div className="flex items-start space-x-2">
        <input
          type="checkbox"
          id="confirmation"
          checked={paymentDetails.confirmation}
          onChange={(e) => setPaymentDetails({
            ...paymentDetails,
            confirmation: e.target.checked
          })}
          className="mt-1"
        />
        <label htmlFor="confirmation" className="text-sm text-gray-700">
          I confirm that I have verified this payment and all details are correct.
          This action cannot be undone.
        </label>
      </div>
    </div>
  );

  // Sticky Action Bar Component
  const StickyActionBar = () => (
    <div className={cn(
      "sticky bottom-0 left-0 right-0 bg-white border-t shadow-lg transition-all duration-300 z-10",
      isStickyVisible 
        ? "translate-y-0 opacity-100" 
        : "translate-y-full opacity-0"
    )}>
      <div className="p-4">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="text-sm text-gray-600 flex items-center">
            <div className="flex items-center mr-4">
              <div className={cn(
                "w-2 h-2 rounded-full mr-2",
                paymentType === 'FULL' ? 'bg-green-500' : 'bg-blue-500'
              )} />
              <span className="font-medium">{paymentType === 'FULL' ? 'Full Payment' : 'Partial Payment'}</span>
            </div>
            {paymentDetails.amount && (
              <div className="font-bold">
                {formatCurrency(paymentDetails.amount)}
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <Button
              type="button"
              variant="outline"
              onClick={currentStep === 1 ? resetPaymentWizard : handlePrevStep}
              disabled={actionLoading}
              className="flex-1 sm:flex-none"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              {currentStep === 1 ? 'Cancel' : 'Back'}
            </Button>
            
            {currentStep < paymentSteps.length ? (
              <Button
                type="button"
                onClick={handleNextStep}
                className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700"
              >
                Next Step
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleSubmitPayment}
                disabled={actionLoading || !paymentDetails.confirmation}
                className={cn(
                  "flex-1 sm:flex-none",
                  paymentType === 'FULL' 
                    ? 'bg-green-600 hover:bg-green-700' 
                    : 'bg-blue-600 hover:bg-blue-700'
                )}
              >
                {actionLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    {paymentType === 'FULL' ? 'Approve Payment' : 'Add Partial Payment'}
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  // Floating scroll indicator
  const FloatingScrollIndicator = () => (
    <button
      type="button"
      onClick={() => {
        const dialogContent = document.querySelector('.payment-dialog-content');
        if (dialogContent) {
          dialogContent.scrollTo({
            top: dialogContent.scrollHeight,
            behavior: 'smooth'
          });
        }
      }}
      className={cn(
        "fixed right-6 bg-blue-600 text-white p-3 rounded-full shadow-lg transition-all duration-300 z-20",
        isStickyVisible 
          ? "bottom-24 opacity-100" 
          : "bottom-6 opacity-0 pointer-events-none"
      )}
      title="Scroll to actions"
    >
      <ArrowDown className="h-5 w-5" />
    </button>
  );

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

  const filteredInvoices = getFilteredInvoices();

  return (
    <DashboardLayout>
      <div className="space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-3 sm:space-y-0">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Accountant Invoices</h1>
            <p className="text-sm sm:text-base text-gray-600">Manage invoices and track payments</p>
          </div>
          <div className="flex space-x-2">
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="h-10 w-full sm:w-auto">
                <SelectValue placeholder="Filter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Invoices</SelectItem>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="PARTIALLY_PAID">Partially Paid</SelectItem>
                <SelectItem value="APPROVED_FOR_DELIVERY">Ready for Delivery</SelectItem>
                <SelectItem value="PAID">Paid</SelectItem>
                <SelectItem value="OVERDUE">Overdue</SelectItem>
              </SelectContent>
            </Select>
            <Button className="h-10">
              <FileText className="h-4 w-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Create Invoice</span>
              <span className="sm:hidden">Create</span>
            </Button>
          </div>
        </div>

        {/* Stats Cards - Responsive Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-2 sm:gap-4">
          <Card className="col-span-2 md:col-span-1">
            <CardHeader className="flex flex-row items-center justify-between pb-2 p-3 sm:p-4">
              <CardTitle className="text-xs sm:text-sm font-medium">Total Invoices</CardTitle>
              <FileText className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent className="p-3 sm:p-4 pt-0">
              <div className="text-xl sm:text-2xl font-bold">{stats.total}</div>
              <p className="text-xs text-muted-foreground truncate">
                {formatCurrency(stats.totalAmount)} total
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 p-3 sm:p-4">
              <CardTitle className="text-xs sm:text-sm font-medium">Pending</CardTitle>
              <Clock className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent className="p-3 sm:p-4 pt-0">
              <div className="text-xl sm:text-2xl font-bold text-yellow-600">{stats.pending}</div>
              <p className="text-xs text-muted-foreground">Awaiting payment</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 p-3 sm:p-4">
              <CardTitle className="text-xs sm:text-sm font-medium">Part Paid</CardTitle>
              <DollarSign className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent className="p-3 sm:p-4 pt-0">
              <div className="text-xl sm:text-2xl font-bold text-blue-600">{stats.partiallyPaid}</div>
              <p className="text-xs text-muted-foreground truncate">Partial payments</p>
            </CardContent>
          </Card>

          <Card className="hidden sm:block">
            <CardHeader className="flex flex-row items-center justify-between pb-2 p-3 sm:p-4">
              <CardTitle className="text-xs sm:text-sm font-medium">For Delivery</CardTitle>
              <Package className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent className="p-3 sm:p-4 pt-0">
              <div className="text-xl sm:text-2xl font-bold text-purple-600">{stats.approvedForDelivery}</div>
              <p className="text-xs text-muted-foreground">Pending delivery</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 p-3 sm:p-4">
              <CardTitle className="text-xs sm:text-sm font-medium">Paid</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent className="p-3 sm:p-4 pt-0">
              <div className="text-xl sm:text-2xl font-bold text-green-600">{stats.paid}</div>
              <p className="text-xs text-muted-foreground">Completed</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2 p-3 sm:p-4">
              <CardTitle className="text-xs sm:text-sm font-medium">Overdue</CardTitle>
              <AlertCircle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent className="p-3 sm:p-4 pt-0">
              <div className="text-xl sm:text-2xl font-bold text-red-600">{stats.overdue}</div>
              <p className="text-xs text-muted-foreground">Past due date</p>
            </CardContent>
          </Card>

          <Card className="hidden xl:block">
            <CardHeader className="flex flex-row items-center justify-between pb-2 p-3 sm:p-4">
              <CardTitle className="text-xs sm:text-sm font-medium">Total Amount</CardTitle>
              <DollarSign className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent className="p-3 sm:p-4 pt-0">
              <div className="text-xl sm:text-2xl font-bold">{formatCurrency(stats.totalAmount)}</div>
              <p className="text-xs text-muted-foreground">Total outstanding</p>
            </CardContent>
          </Card>
        </div>

        {/* Invoices List */}
        <Card>
          <CardHeader className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-2 sm:space-y-0">
              <div>
                <CardTitle className="text-lg sm:text-xl">Invoice List</CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  {filteredInvoices.length} invoice(s) found • {filter === 'ALL' ? 'All' : filter.replace('_', ' ')}
                </CardDescription>
              </div>
              <div className="flex items-center text-xs sm:text-sm text-gray-500">
                <div className="flex items-center mr-4">
                  <Smartphone className="h-3 w-3 mr-1" />
                  <span className="hidden sm:inline">Mobile</span>
                </div>
                <div className="flex items-center mr-4">
                  <Tablet className="h-3 w-3 mr-1" />
                  <span className="hidden sm:inline">Tablet</span>
                </div>
                <div className="flex items-center">
                  <Monitor className="h-3 w-3 mr-1" />
                  <span className="hidden sm:inline">Desktop</span>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0">
            {filteredInvoices.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 mx-auto text-muted-foreground" />
                <p className="text-muted-foreground mt-2">No invoices found</p>
              </div>
            ) : isMobile ? (
              // Mobile View - Cards
              <div className="space-y-3">
                {filteredInvoices.map(renderMobileInvoiceCard)}
              </div>
            ) : isTablet ? (
              // Tablet View - Compact Table
              <div className="border rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="px-3 py-2">Invoice</TableHead>
                        <TableHead className="px-3 py-2">Client</TableHead>
                        <TableHead className="px-3 py-2">Amount</TableHead>
                        <TableHead className="px-3 py-2">Status</TableHead>
                        <TableHead className="px-3 py-2 text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredInvoices.map((invoice) => {
                        const isOverdue = new Date(invoice.due_date) < new Date() && 
                                        (invoice.status === 'PENDING' || invoice.status === 'PARTIALLY_PAID');
                        const remainingAmount = parseFloat(invoice.remaining_amount || 0);
                        
                        return (
                          <TableRow key={invoice.id} className={isOverdue ? 'bg-red-50' : ''}>
                            <TableCell className="px-3 py-3">
                              <div>
                                <div className="font-medium text-sm">{invoice.invoice_number}</div>
                                <div className="text-xs text-gray-500">
                                  Due: {formatDate(invoice.due_date)}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="px-3 py-3">
                              <div>
                                <div className="font-medium text-sm truncate max-w-[120px]">
                                  {invoice.client_name}
                                </div>
                                <div className="text-xs text-gray-500 truncate max-w-[120px]">
                                  {invoice.client_phone}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="px-3 py-3">
                              <div className="text-sm font-bold">
                                {formatCurrency(invoice.total_amount)}
                              </div>
                              <div className={`text-xs ${remainingAmount > 0 ? 'text-red-600' : 'text-green-600'}`}>
                                Balance: {formatCurrency(remainingAmount)}
                              </div>
                            </TableCell>
                            <TableCell className="px-3 py-3">
                              {getStatusBadge(invoice)}
                            </TableCell>
                            <TableCell className="px-3 py-3 text-right">
                              <InvoiceActionsDropdown invoice={invoice} />
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </div>
            ) : (
              // Desktop View - Full Table
              <div className="border rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="px-4 py-3">Invoice #</TableHead>
                        <TableHead className="px-4 py-3">Client</TableHead>
                        <TableHead className="px-4 py-3">Date</TableHead>
                        <TableHead className="px-4 py-3">Due Date</TableHead>
                        <TableHead className="px-4 py-3">Amount</TableHead>
                        <TableHead className="px-4 py-3">Paid</TableHead>
                        <TableHead className="px-4 py-3">Status</TableHead>
                        <TableHead className="px-4 py-3">Delivery Info</TableHead>
                        <TableHead className="px-4 py-3">Balance</TableHead>
                        <TableHead className="px-4 py-3 text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredInvoices.map((invoice) => {
                        const isOverdue = new Date(invoice.due_date) < new Date() && 
                                        (invoice.status === 'PENDING' || invoice.status === 'PARTIALLY_PAID');
                        const paymentProgress = getPaymentProgress(invoice);
                        const remainingAmount = parseFloat(invoice.remaining_amount || 0);
                        
                        return (
                          <TableRow key={invoice.id} className={isOverdue ? 'bg-red-50 hover:bg-red-100' : ''}>
                            <TableCell className="px-4 py-3">
                              <div className="flex items-center space-x-2">
                                <FileText className="h-4 w-4 text-blue-500" />
                                <div>
                                  <div className="font-medium">{invoice.invoice_number}</div>
                                  {isOverdue && (
                                    <div className="text-xs text-red-500">Overdue!</div>
                                  )}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="px-4 py-3">
                              <div>
                                <div className="font-medium">{invoice.client_name}</div>
                                <div className="text-xs text-gray-500">{invoice.client_email}</div>
                                <div className="text-xs text-gray-500">{invoice.client_phone}</div>
                              </div>
                            </TableCell>
                            <TableCell className="px-4 py-3">
                              {formatDate(invoice.createdAt)}
                            </TableCell>
                            <TableCell className="px-4 py-3">
                              <div className={isOverdue ? 'text-red-600 font-medium' : ''}>
                                {formatDate(invoice.due_date)}
                              </div>
                            </TableCell>
                            <TableCell className="px-4 py-3 font-bold">
                              {formatCurrency(invoice.total_amount)}
                            </TableCell>
                            <TableCell className="px-4 py-3">
                              <div className="space-y-1">
                                <div className="text-sm font-medium">
                                  {formatCurrency(invoice.approved_amount)} / {formatCurrency(invoice.total_amount)}
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                  <div 
                                    className={`h-2 rounded-full ${
                                      paymentProgress === 100 ? 'bg-green-600' : 
                                      paymentProgress > 0 ? 'bg-blue-600' : 'bg-gray-300'
                                    }`}
                                    style={{ width: `${paymentProgress}%` }}
                                  />
                                </div>
                                <div className="text-xs text-gray-500">
                                  {paymentProgress}% paid
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="px-4 py-3">
                              {getStatusBadge(invoice)}
                            </TableCell>
                            <TableCell className="px-4 py-3">
                              {getDeliveryActions(invoice)}
                            </TableCell>
                            <TableCell className="px-4 py-3">
                              <div className={remainingAmount > 0 ? 'text-red-600 font-bold' : 'text-green-600 font-bold'}>
                                {formatCurrency(remainingAmount)}
                              </div>
                            </TableCell>
                            <TableCell className="px-4 py-3 text-right">
                              <InvoiceActionsDropdown invoice={invoice} />
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* View Invoice Dialog - Responsive */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className={`${isMobile ? 'max-w-[95vw] p-4' : 'max-w-4xl'} max-h-[90vh] overflow-y-auto`}>
          <DialogHeader className="space-y-2">
            <DialogTitle className="flex items-center text-lg sm:text-xl">
              <FileText className="h-5 w-5 mr-2 text-blue-600" />
              Invoice Details
            </DialogTitle>
            <DialogDescription className="text-sm">
              View complete invoice information
            </DialogDescription>
          </DialogHeader>
          
          {selectedInvoice && (
            <div className="space-y-4 sm:space-y-6">
              {/* Invoice Header */}
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start space-y-3 sm:space-y-0">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold">{selectedInvoice.invoice_number}</h3>
                  <div className="flex items-center space-x-2 mt-2">
                    {getStatusBadge(selectedInvoice)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-600">Created Date</div>
                  <div className="font-medium">{formatDate(selectedInvoice.createdAt)}</div>
                </div>
              </div>

              <Separator />

              {/* Client and Invoice Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-3">Client Information</h4>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4 text-gray-400 flex-shrink-0" />
                      <div className="min-w-0">
                        <div className="font-medium truncate">{selectedInvoice.client_name}</div>
                        <div className="text-sm text-gray-600">Client Name</div>
                      </div>
                    </div>
                    {selectedInvoice.client_phone && (
                      <div className="flex items-center space-x-2">
                        <Phone className="h-4 w-4 text-gray-400 flex-shrink-0" />
                        <div className="min-w-0">
                          <div className="font-medium truncate">{selectedInvoice.client_phone}</div>
                          <div className="text-sm text-gray-600">Phone Number</div>
                        </div>
                      </div>
                    )}
                    {selectedInvoice.client_email && (
                      <div className="flex items-center space-x-2">
                        <Mail className="h-4 w-4 text-gray-400 flex-shrink-0" />
                        <div className="min-w-0">
                          <div className="font-medium truncate">{selectedInvoice.client_email}</div>
                          <div className="text-sm text-gray-600">Email Address</div>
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
                      <span className="text-gray-600">Total Amount:</span>
                      <span className="font-bold">{formatCurrency(selectedInvoice.total_amount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Approved Amount:</span>
                      <span className="font-bold text-green-600">{formatCurrency(selectedInvoice.approved_amount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Remaining Amount:</span>
                      <span className="font-bold text-red-600">{formatCurrency(selectedInvoice.remaining_amount)}</span>
                    </div>
                    {selectedInvoice.status === 'APPROVED_FOR_DELIVERY' && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Delivery Approved:</span>
                          <span className="font-medium">{formatDate(selectedInvoice.delivery_approved_at)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Approved By:</span>
                          <span className="font-medium truncate">{selectedInvoice.approved_for_delivery_by || 'N/A'}</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Delivery Notes */}
              {selectedInvoice.delivery_notes && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Delivery Notes</h4>
                  <div className="p-3 bg-purple-50 rounded border border-purple-200">
                    <p className="text-sm text-purple-700">{selectedInvoice.delivery_notes}</p>
                  </div>
                </div>
              )}

              {/* Associated Payments */}
              {selectedInvoice.Payments && selectedInvoice.Payments.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-3">Payment History</h4>
                  <div className="border rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[300px]">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Date</th>
                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Amount</th>
                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Method</th>
                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Status</th>
                            {!isMobile && (
                              <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Reference</th>
                            )}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {selectedInvoice.Payments.map((payment) => (
                            <tr key={payment.id}>
                              <td className="px-3 py-2 text-xs sm:text-sm">
                                {formatDate(payment.approved_at || payment.createdAt)}
                              </td>
                              <td className="px-3 py-2 text-xs sm:text-sm font-medium">
                                {formatCurrency(payment.amount)}
                              </td>
                              <td className="px-3 py-2 text-xs sm:text-sm">
                                {payment.payment_method}
                              </td>
                              <td className="px-3 py-2 text-xs sm:text-sm">
                                <Badge className={`text-xs ${
                                  payment.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                                  payment.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-gray-100 text-gray-800'
                                }`}>
                                  {isMobile ? payment.status.substring(0, 1) : payment.status}
                                </Badge>
                              </td>
                              {!isMobile && (
                                <td className="px-3 py-2 text-xs sm:text-sm">
                                  {payment.reference_number || '-'}
                                </td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-2 pt-4 border-t">
                <Button
                  variant="outline"
                  size={isMobile ? "sm" : "default"}
                  onClick={() => handleDownloadInvoice(selectedInvoice)}
                  className="w-full sm:w-auto"
                >
                  <Download className="h-4 w-4 mr-2" />
                  {isMobile ? 'Download' : 'Download PDF'}
                </Button>
                
                {/* Mark as Paid button in view dialog */}
                {selectedInvoice.remaining_amount > 0 && canMarkAsPaid(selectedInvoice) && (
                  <>
                    <Button
                      variant="outline"
                      size={isMobile ? "sm" : "default"}
                      className="w-full sm:w-auto bg-green-50 text-green-700 border-green-200 hover:bg-green-100"
                      onClick={() => {
                        setShowViewDialog(false);
                        handleOpenApprovePayment(selectedInvoice, 'FULL');
                      }}
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      {isMobile ? 'Full Pay' : 'Mark as Fully Paid'}
                    </Button>
                    
                    <Button
                      variant="outline"
                      size={isMobile ? "sm" : "default"}
                      className="w-full sm:w-auto bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
                      onClick={() => {
                        setShowViewDialog(false);
                        handleOpenApprovePayment(selectedInvoice, 'PARTIAL');
                      }}
                    >
                      <TrendingUp className="h-4 w-4 mr-2" />
                      {isMobile ? 'Partial' : 'Add Partial Payment'}
                    </Button>
                  </>
                )}
                
                {selectedInvoice.status === 'APPROVED_FOR_DELIVERY' && selectedInvoice.remaining_amount > 0 && (
                  <Button
                    variant="outline"
                    size={isMobile ? "sm" : "default"}
                    className="w-full sm:w-auto bg-red-50 text-red-700 border-red-200 hover:bg-red-100"
                    onClick={() => {
                      setShowViewDialog(false);
                      handleOpenReminder(selectedInvoice);
                    }}
                  >
                    <Bell className="h-4 w-4 mr-2" />
                    {isMobile ? 'Remind' : 'Send Reminder'}
                  </Button>
                )}
                <Button
                  variant="outline"
                  size={isMobile ? "sm" : "default"}
                  onClick={() => window.print()}
                  className="w-full sm:w-auto"
                >
                  <Printer className="h-4 w-4 mr-2" />
                  {isMobile ? 'Print' : 'Print Invoice'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Send Reminder Dialog - Responsive */}
      <Dialog open={showReminderDialog} onOpenChange={setShowReminderDialog}>
        <DialogContent className={`${isMobile ? 'max-w-[95vw] p-4' : 'max-w-2xl'}`}>
          <DialogHeader className="space-y-2">
            <DialogTitle className="flex items-center text-lg sm:text-xl">
              <Bell className="h-5 w-5 mr-2 text-red-600" />
              Send Payment Reminder
            </DialogTitle>
            <DialogDescription className="text-sm">
              Send a reminder about outstanding balance for delivered products
            </DialogDescription>
          </DialogHeader>
          
          {selectedInvoice && (
            <div className="space-y-4">
              <div className="p-3 bg-red-50 rounded-md border border-red-200">
                <div className="flex items-start space-x-2">
                  <Truck className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                  <div className="min-w-0">
                    <div className="font-medium text-red-800">Product Delivered - Balance Due</div>
                    <div className="text-sm text-red-600 mt-1">
                      Invoice {selectedInvoice.invoice_number} products were delivered. 
                      Client owes {formatCurrency(selectedInvoice.remaining_amount)}.
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="p-3 bg-blue-50 rounded-md">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <div className="text-xs sm:text-sm font-medium text-gray-600">To:</div>
                      <div className="font-medium truncate">{selectedInvoice.client_email}</div>
                    </div>
                    <div>
                      <div className="text-xs sm:text-sm font-medium text-gray-600">Invoice:</div>
                      <div className="font-bold">{selectedInvoice.invoice_number}</div>
                    </div>
                    <div>
                      <div className="text-xs sm:text-sm font-medium text-gray-600">Client:</div>
                      <div className="font-medium truncate">{selectedInvoice.client_name}</div>
                    </div>
                    <div>
                      <div className="text-xs sm:text-sm font-medium text-gray-600">Balance Due:</div>
                      <div className="font-bold text-red-600">{formatCurrency(selectedInvoice.remaining_amount)}</div>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="reminderMethod" className="text-sm">Reminder Method</Label>
                  <Select value={reminderMethod} onValueChange={setReminderMethod}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EMAIL">Email</SelectItem>
                      <SelectItem value="SMS">SMS</SelectItem>
                      <SelectItem value="BOTH">Email & SMS</SelectItem>
                      <SelectItem value="CALL">Phone Call</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="reminderMessage" className="text-sm">Message</Label>
                  <Textarea
                    id="reminderMessage"
                    value={reminderMessage}
                    onChange={(e) => setReminderMessage(e.target.value)}
                    placeholder="Enter your reminder message..."
                    rows={isMobile ? 4 : 6}
                    className="font-mono text-xs sm:text-sm"
                  />
                  <p className="text-xs text-gray-500">
                    Edit the message above. This will be sent to the client.
                  </p>
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
            <Button
              variant="outline"
              onClick={() => {
                setShowReminderDialog(false);
                setReminderMessage('');
              }}
              disabled={actionLoading}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSendReminder}
              disabled={actionLoading || !reminderMessage.trim()}
              className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white"
            >
              {actionLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Send Reminder
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Approve Payment Dialog with Steps */}
      <Dialog open={showApprovePaymentDialog} onOpenChange={resetPaymentWizard}>
        <DialogContent className={`${isMobile ? 'max-w-[95vw] p-4' : 'max-w-2xl'} h-[80vh] flex flex-col p-0`}>
          <div className="p-4 sm:p-6 border-b">
            <DialogHeader className="space-y-2">
              <DialogTitle className="flex items-center text-lg sm:text-xl">
                <ShieldCheck className="h-5 w-5 mr-2 text-blue-600" />
                {paymentType === 'FULL' ? 'Approve Full Payment' : 'Add Partial Payment'}
              </DialogTitle>
              <DialogDescription className="text-sm">
                Step {currentStep} of {paymentSteps.length}: {paymentSteps[currentStep - 1].description}
              </DialogDescription>
            </DialogHeader>

            {/* Progress Steps */}
            <div className="py-4">
              <div className="relative">
                <div className="absolute top-5 left-0 right-0 h-0.5 bg-gray-200"></div>
                <div 
                  className="absolute top-5 left-0 h-0.5 bg-blue-600 transition-all duration-300"
                  style={{ width: `${((currentStep - 1) / (paymentSteps.length - 1)) * 100}%` }}
                ></div>
                
                <div className="relative flex justify-between">
                  {paymentSteps.map((step) => (
                    <div key={step.id} className="flex flex-col items-center">
                      <div className={cn(
                        "relative z-10 flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-300",
                        currentStep >= step.id
                          ? "bg-blue-600 border-blue-600 text-white"
                          : "bg-white border-gray-300 text-gray-400"
                      )}>
                        {currentStep > step.id ? (
                          <Check className="h-5 w-5" />
                        ) : (
                          <span className="font-medium">{step.id}</span>
                        )}
                      </div>
                      <div className="mt-2 text-center">
                        <div className={cn(
                          "text-xs font-medium",
                          currentStep >= step.id ? "text-blue-600" : "text-gray-500"
                        )}>
                          {step.title}
                        </div>
                        <div className="text-xs text-gray-400 hidden sm:block">
                          {step.description}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Invoice Summary Card */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold">{selectedInvoice?.invoice_number}</div>
                  <div className="text-sm text-gray-600">{selectedInvoice?.client_name}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-600">Remaining Balance</div>
                  <div className="font-bold text-lg text-red-600">
                    {formatCurrency(selectedInvoice?.remaining_amount || 0)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Scrollable Step Content */}
          <div className="payment-dialog-content flex-1 overflow-y-auto p-4 sm:p-6">
            {currentStep === 1 && renderStep1()}
            {currentStep === 2 && renderStep2()}
            {currentStep === 3 && renderStep3()}
          </div>

          {/* Sticky Action Bar */}
          <StickyActionBar />
          
          {/* Floating Scroll Indicator */}
          <FloatingScrollIndicator />
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}

export default AccountantInvoices;