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
  const [statusFilter, setStatusFilter] = useState('PENDING');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showApprovalDialog, setShowApprovalDialog] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPartialPayments();
  }, []);

  const loadPartialPayments = async () => {
    try {
      setLoading(true);
      
      // Get partial payments and medicines in parallel
      const [partialPaymentsRes, medicinesRes] = await Promise.all([
        pharmacistService.getPartialPayments(),
        pharmacistService.getApprovalHistory()
      ]);

      // Handle different response structures
      const paymentsData = partialPaymentsRes?.data || partialPaymentsRes || [];
      
      // Filter for partial payment type and format the data
      const formattedPayments = paymentsData
        .filter(payment => {
          // Ensure it's a partial payment request
          const paymentType = payment.PaymentRequest?.payment_type || payment.payment_type;
          return paymentType === 'PARTIAL';
        })
        .map(payment => ({
          id: payment.id,
          paymentRequestId: payment.payment_request_id,
          pharmacist: payment.PaymentRequest?.StockRequest?.Cashier?.name || 'Unknown',
          medicine: payment.PaymentRequest?.StockRequest?.Medicine?.name || 'Unknown Medicine',
          medicineId: payment.PaymentRequest?.StockRequest?.medicine_id,
          quantity: payment.PaymentRequest?.StockRequest?.quantity || 0,
          unitPrice: payment.PaymentRequest?.StockRequest?.unit_price || '0.00',
          totalAmount: payment.PaymentRequest?.amount || '0.00',
          paidAmount: payment.PaymentRequest?.paid_amount || '0.00',
          remainingAmount: payment.PaymentRequest?.remaining_amount || 
                          (parseFloat(payment.PaymentRequest?.amount || 0) - parseFloat(payment.PaymentRequest?.paid_amount || 0)),
          paymentType: payment.PaymentRequest?.payment_type || 'PARTIAL',
          dueDate: payment.PaymentRequest?.due_date,
          requestDate: payment.createdAt,
          notes: payment.notes,
          status: payment.status || 'PENDING',
          paymentStatus: payment.PaymentRequest?.payment_status || 'PARTIAL',
          installmentPlan: payment.PaymentRequest?.installment_plan,
          original: payment
        }));

      setPartialPayments(formattedPayments);
      setMedicines(medicinesRes?.data || []);
    } catch (error) {
      console.error('Failed to load partial payments:', error);
      toast.error('Failed to load partial payment requests');
    } finally {
      setLoading(false);
    }
  };

  const handleApprovePartialPayment = async (request, comment) => {
    try {
      await financeService.pharmacistApproval(request.original?.id, {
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
      await financeService.pharmacistApproval(request.original?.id, {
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
    const percentage = (parseFloat(paid || 0) / parseFloat(total || 1)) * 100;
    return Math.min(percentage, 100);
  };

  const filteredPayments = partialPayments.filter(payment => {
    const matchesSearch = payment.medicine.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         payment.pharmacist.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         payment.paymentRequestId?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || payment.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString() + ' ' + 
           new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(parseFloat(amount || 0));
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
              {filteredPayments.length} Pending Requests
            </Badge>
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
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Amount</CardTitle>
              <DollarSign className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(partialPayments.reduce((sum, p) => sum + parseFloat(p.totalAmount || 0), 0))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Remaining Balance</CardTitle>
              <AlertTriangle className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
                {formatCurrency(partialPayments.reduce((sum, p) => sum + parseFloat(p.remainingAmount || 0), 0))}
              </div>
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
                    placeholder="Search by medicine, pharmacist, or ID..."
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
              {filteredPayments.length} partial payment requests
            </p>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Status</TableHead>
                  <TableHead>Request ID</TableHead>
                  <TableHead>Medicine</TableHead>
                  <TableHead>Pharmacist</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Total Amount</TableHead>
                  <TableHead>Paid Amount</TableHead>
                  <TableHead>Remaining</TableHead>
                  <TableHead>Payment Progress</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayments.map((payment) => {
                  const stockAvailable = getMedicineStock(payment.medicineId);
                  const progress = getPaymentProgress(payment.paidAmount, payment.totalAmount);
                  
                  return (
                    <TableRow key={payment.id}>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(payment.status)}`}>
                          {payment.status}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="font-mono text-xs">
                          {payment.paymentRequestId?.substring(0, 8)}...
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{payment.medicine}</div>
                          <div className="text-xs text-muted-foreground">
                            <Pill className="h-3 w-3 inline mr-1" />
                            Stock: {stockAvailable}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{payment.pharmacist}</TableCell>
                      <TableCell>
                        <span className="font-bold">{payment.quantity}</span>
                      </TableCell>
                      <TableCell className="font-bold">
                        {formatCurrency(payment.totalAmount)}
                      </TableCell>
                      <TableCell className="text-green-600 font-medium">
                        {formatCurrency(payment.paidAmount)}
                      </TableCell>
                      <TableCell className="text-orange-600 font-medium">
                        {formatCurrency(payment.remainingAmount)}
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
                        {payment.dueDate ? formatDate(payment.dueDate) : 'Not set'}
                      </TableCell>
                      <TableCell>
                        {payment.status === 'PENDING' && (
                          <Button
                            size="sm"
                            onClick={() => openApprovalDialog(payment)}
                            disabled={stockAvailable < payment.quantity}
                          >
                            {stockAvailable >= payment.quantity ? 'Review' : 'Out of Stock'}
                          </Button>
                        )}
                        {payment.status !== 'PENDING' && (
                          <Badge variant="outline">
                            {payment.status}
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Approval Dialog */}
        <ApprovalDialog
          isOpen={showApprovalDialog}
          onClose={() => setShowApprovalDialog(false)}
          onApprove={handleApprovePartialPayment}
          onReject={handleRejectPartialPayment}
          title="Partial Payment Approval"
          description={
            selectedRequest 
              ? `Review partial payment request for ${selectedRequest.medicine} by ${selectedRequest.pharmacist}. Total: ${formatCurrency(selectedRequest.totalAmount)}, Paid: ${formatCurrency(selectedRequest.paidAmount)}, Remaining: ${formatCurrency(selectedRequest.remainingAmount)}`
              : ''
          }
          item={selectedRequest}
        />
      </div>
    </DashboardLayout>
  );
};