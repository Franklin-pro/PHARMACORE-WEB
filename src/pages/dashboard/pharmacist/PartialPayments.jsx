import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Badge } from '../../../components/ui/badge';
import { ApprovalDialog } from '../../../components/ui/ApprovalDialog';
import { financeService } from '../../../services/finance.service';
import { medicineService } from '../../../services/medicine.service';
import { Pill, Clock, AlertTriangle, CheckCircle, Search, Filter, DollarSign } from 'lucide-react';
import { toast } from 'sonner';
import { pharmacistService } from '../../../services/pharmacist.service';

export const PartialPayments = () => {
  const [partialPayments, setPartialPayments] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('PARTIAL'); // Changed default to PARTIAL
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showApprovalDialog, setShowApprovalDialog] = useState(false);
  const [currency,setCurrency]= useState('')
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPartialPayments();
  }, []);

  const formatNumber = (num) => {
    if (!num) return '0.00';
    const number = parseFloat(num);
    if (isNaN(number)) return '0.00';
    return number.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const loadPartialPayments = async () => {
    try {
      setLoading(true);
      
      // Get partial payments
      const response = await pharmacistService.getPartialPayments();
      setCurrency(response.currency || 'USD')
      // Handle response structure - it has results array
      const paymentsData = response?.results || response || [];
      console.log("paymentsData:", response.currency);
      
      // Filter for partial payment type and format the data
      const formattedPayments = paymentsData
        .filter(payment => {
          // Check payment option directly from the response
          return payment.paymentOption === 'PARTIAL';
        })
        .map(payment => ({
          id: payment.invoiceId,
          paymentRequestId: payment.invoiceId,
          pharmacist: payment.customerName || 'Unknown',
          medicine: 'Medicine Name', // You'll need to fetch this from medicine details if needed
          medicineId: null,
          quantity: 0,
          unitPrice: '0.00',
          totalAmount: payment.totalAmount || '0.00',
          paidAmount: payment.paidAmount || '0.00',
          dueAmount: payment.dueAmount || 
                    (parseFloat(payment.totalAmount || 0) - parseFloat(payment.paidAmount || 0)),
          paymentType: payment.paymentMethod || 'PARTIAL',
          paymentOption: payment.paymentOption,
          dueDate: payment.dueDate,
          requestDate: payment.invoiceDate || payment.createdAt,
          notes: '',
          status: 'PENDING', // Set to PENDING since it's waiting for approval
          paymentStatus: 'PARTIAL',
          invoiceNumber: payment.invoiceNumber,
          customerPhone: payment.customerPhone || 'N/A',
          paymentMethod: payment.paymentMethod,
          original: payment
        }));

      setPartialPayments(formattedPayments);
      
      // Load medicines if needed
      // setMedicines(medicinesRes?.data || []);
    } catch (error) {
      console.error('Failed to load partial payments:', error);
      toast.error('Failed to load partial payment requests');
    } finally {
      setLoading(false);
    }
  };

  const handleApprovePartialPayment = async (request, comment) => {
    try {
      await pharmacistService.approvePartialPayment(request.id, {
        status: 'APPROVED',
        comment: comment || 'Partial payment approved',
        approved_by: localStorage.getItem('userId')
      });
      
      toast.success('Partial payment approved successfully');
      loadPartialPayments();
    } catch (error) {
      console.error('Approval error:', error);
      toast.error('Failed to approve partial payment');
    }
  };

  const handleRejectPartialPayment = async (request, comment) => {
    try {
      await financeService.pharmacistApproval(request.id, {
        status: 'REJECTED',
        comment: comment || 'Partial payment rejected',
        approved_by: localStorage.getItem('userId')
      });
      
      toast.success('Partial payment rejected');
      loadPartialPayments();
    } catch (error) {
      console.error('Rejection error:', error);
      toast.error('Failed to reject partial payment');
    }
  };

  const openApprovalDialog = (request) => {
    setSelectedRequest(request);
    setShowApprovalDialog(true);
  };

  const getMedicineStock = (medicineId) => {
    const medicine = medicines.find(m => m.id === medicineId);
    return medicine?.quantity || 0;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'APPROVED': return 'bg-green-100 text-green-800';
      case 'REJECTED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentProgress = (paid, total) => {
    const paidNum = parseFloat(paid || 0);
    const totalNum = parseFloat(total || 1);
    const percentage = (paidNum / totalNum) * 100;
    return Math.min(percentage, 100);
  };

  const filteredPayments = partialPayments.filter(payment => {
    const matchesSearch = (payment.pharmacist || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (payment.invoiceNumber || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (payment.customerPhone || '').includes(searchTerm);
    const matchesStatus = statusFilter === 'ALL' || payment.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString() + ' ' + 
           new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatCurrency = (amount) => {
    const numAmount = parseFloat(amount || 0);
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(numAmount);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading partial payment requests...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Partial Payment Requests</h1>
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="text-blue-600">
              <DollarSign className="h-3 w-3 mr-1" />
              {partialPayments.length} Total Requests
            </Badge>
            <Button variant="outline" size="sm" onClick={loadPartialPayments}>
              <Clock className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Partial Payments</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{partialPayments.length}</div>
              <p className="text-xs text-muted-foreground">Pending requests</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Pending Approval</CardTitle>
              <Clock className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                {partialPayments.filter(p => p.status === 'PENDING').length}
              </div>
              <p className="text-xs text-muted-foreground">Awaiting review</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Amount</CardTitle>
              <DollarSign className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
               {currency} {formatNumber( partialPayments.reduce((sum, p) => sum + parseFloat(p.totalAmount || 0), 0))}
              </div>
              <p className="text-xs text-muted-foreground">Invoice total</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Remaining Balance</CardTitle>
              <AlertTriangle className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
               {currency}  {formatNumber(partialPayments.reduce((sum, p) => sum + parseFloat(p.dueAmount || 0), 0))}
              </div>
              <p className="text-xs text-muted-foreground">To be collected</p>
            </CardContent>
          </Card>
        </div>

        {/* Partial Payment Requests */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Partial Payment Requests</CardTitle>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by customer or invoice..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-64"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-2 border rounded-md"
                  >
                    <option value="ALL">All Status</option>
                    <option value="PENDING">Pending</option>
                    <option value="APPROVED">Approved</option>
                    <option value="REJECTED">Rejected</option>
                  </select>
                </div>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              {filteredPayments.length} partial payment request(s) found
            </p>
          </CardHeader>
          <CardContent>
            {filteredPayments.length === 0 ? (
              <div className="text-center py-8">
                <DollarSign className="h-12 w-12 mx-auto text-muted-foreground" />
                <p className="text-muted-foreground mt-2">No partial payment requests found</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Status</TableHead>
                    <TableHead>Invoice #</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Total Amount</TableHead>
                    <TableHead>Paid Amount</TableHead>
                    <TableHead>Remaining</TableHead>
                    <TableHead>Payment Progress</TableHead>
                    <TableHead>Payment Method</TableHead>
                    <TableHead>Request Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPayments.map((payment) => {
                    const progress = getPaymentProgress(payment.paidAmount, payment.totalAmount);
                    
                    return (
                      <TableRow key={payment.id}>
                        <TableCell>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(payment.status)}`}>
                            {payment.status}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="font-mono text-xs font-medium">
                            {payment.invoiceNumber}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            ID: {payment.id.substring(0, 8)}...
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{payment.pharmacist}</div>
                        </TableCell>
                        <TableCell>
                          {payment.customerPhone || 'N/A'}
                        </TableCell>
                        <TableCell className="font-bold">
                         {currency} {formatNumber(payment.totalAmount)}
                        </TableCell>
                        <TableCell className="text-green-600 font-medium">
                         {currency} {formatNumber(payment.paidAmount)}
                        </TableCell>
                        <TableCell className="text-orange-600 font-medium">
                         {currency} {formatNumber(payment.dueAmount)}
                        </TableCell>
                        <TableCell>
                          <div className="w-24">
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span>{progress.toFixed(0)}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full" 
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-blue-50">
                            {payment.paymentMethod || 'N/A'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {formatDate(payment.requestDate)}
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            onClick={() => openApprovalDialog(payment)}
                            className="bg-blue-600 hover:bg-blue-700"
                          >
                            Review
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Approval Dialog */}
        <ApprovalDialog
          isOpen={showApprovalDialog}
          onClose={() => setShowApprovalDialog(false)}
          onApprove={handleApprovePartialPayment}
          onReject={handleRejectPartialPayment}
          title="Review Partial Payment Request"
          description={
            selectedRequest 
              ? `Review partial payment request for ${selectedRequest.pharmacist}. Invoice: ${selectedRequest.invoiceNumber}. Total: ${formatCurrency(selectedRequest.totalAmount)}, Already Paid: ${formatCurrency(selectedRequest.paidAmount)}, Remaining: ${formatCurrency(selectedRequest.dueAmount)}`
              : ''
          }
          item={selectedRequest}
        />
      </div>
    </DashboardLayout>
  );
};