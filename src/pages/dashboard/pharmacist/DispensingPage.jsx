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
import { Pill, Clock, AlertTriangle, CheckCircle, Search, Filter } from 'lucide-react';
import { toast } from 'sonner';

export const DispensingPage = () => {
  const [pendingRequests, setPendingRequests] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showApprovalDialog, setShowApprovalDialog] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDispensingData();
  }, []);

  const loadDispensingData = async () => {
    try {
      setLoading(true);
      
      const [requestsRes, medicinesRes] = await Promise.all([
        financeService.getNotifications(),
        medicineService.getAll()
      ]);

      const apiData = requestsRes?.data || requestsRes || [];
      const pendingOnly = apiData.filter(item => item.status === 'PENDING');
      
      const formattedRequests = pendingOnly.map(request => ({
        id: request.id,
        paymentRequestId: request.payment_request_id,
        pharmacist: request.PaymentRequest?.StockRequest?.Cashier?.name || 'Unknown',
        medicine: request.PaymentRequest?.StockRequest?.Medicine?.name || 'Unknown Medicine',
        medicineId: request.PaymentRequest?.StockRequest?.medicine_id,
        quantity: request.PaymentRequest?.StockRequest?.quantity || 0,
        unitPrice: request.PaymentRequest?.StockRequest?.unit_price || '0.00',
        totalAmount: request.PaymentRequest?.amount || '0.00',
        paymentType: request.PaymentRequest?.payment_type || 'IMMEDIATE',
        dueDate: request.PaymentRequest?.due_date,
        requestDate: request.createdAt,
        notes: request.notes,
        priority: determinePriority(request),
        original: request
      }));

      setPendingRequests(formattedRequests);
      setMedicines(medicinesRes?.data || []);
    } catch (error) {
      console.error('Failed to load dispensing data:', error);
      toast.error('Failed to load dispensing data');
    } finally {
      setLoading(false);
    }
  };

  const determinePriority = (request) => {
    const dueDate = request.PaymentRequest?.due_date;
    const paymentType = request.PaymentRequest?.payment_type;
    
    if (paymentType === 'IMMEDIATE') return 'HIGH';
    if (dueDate) {
      const due = new Date(dueDate);
      const now = new Date();
      const diffHours = (due - now) / (1000 * 60 * 60);
      
      if (diffHours < 24) return 'HIGH';
      if (diffHours < 72) return 'MEDIUM';
    }
    return 'LOW';
  };

  const handleApproveDispensing = async (request, comment) => {
    try {
      await financeService.pharmacistApproval(request.original?.id, {
        status: 'APPROVED',
        comment: comment || 'Approved for dispensing',
        approved_by: localStorage.getItem('userId')
      });
      
      toast.success('Dispensing approved successfully');
      loadDispensingData();
    } catch (error) {
      console.error('Approval error:', error);
      toast.error('Failed to approve dispensing');
    }
  };

  const handleRejectDispensing = async (request, comment) => {
    try {
      await financeService.pharmacistApproval(request.original?.id, {
        status: 'REJECTED',
        comment: comment || 'Rejected - insufficient information',
        approved_by: localStorage.getItem('userId')
      });
      
      toast.success('Dispensing rejected');
      loadDispensingData();
    } catch (error) {
      console.error('Rejection error:', error);
      toast.error('Failed to reject dispensing');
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

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'HIGH': return 'bg-red-100 text-red-800';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800';
      case 'LOW': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredRequests = pendingRequests.filter(request => {
    const matchesSearch = request.medicine.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.pharmacist.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPriority = priorityFilter === 'ALL' || request.priority === priorityFilter;
    return matchesSearch && matchesPriority;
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
          <div className="text-lg">Loading dispensing requests...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Active Dispensing</h1>
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="text-red-600">
              <AlertTriangle className="h-3 w-3 mr-1" />
              {filteredRequests.filter(r => r.priority === 'HIGH').length} High Priority
            </Badge>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Pending</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingRequests.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">High Priority</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {pendingRequests.filter(r => r.priority === 'HIGH').length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Medium Priority</CardTitle>
              <Clock className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                {pendingRequests.filter(r => r.priority === 'MEDIUM').length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Low Priority</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {pendingRequests.filter(r => r.priority === 'LOW').length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Dispensing Requests */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Pending Dispensing Requests</CardTitle>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search medicine or pharmacist..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-64"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                    className="px-3 py-2 border rounded-md"
                  >
                    <option value="ALL">All Priorities</option>
                    <option value="HIGH">High Priority</option>
                    <option value="MEDIUM">Medium Priority</option>
                    <option value="LOW">Low Priority</option>
                  </select>
                </div>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              {filteredRequests.length} requests awaiting approval
            </p>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Priority</TableHead>
                  <TableHead>Medicine</TableHead>
                  <TableHead>Pharmacist</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Stock Available</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Payment Type</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Request Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRequests.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(request.priority)}`}>
                        {request.priority}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{request.medicine}</div>
                        <div className="text-xs text-muted-foreground">
                          <Pill className="h-3 w-3 inline mr-1" />
                          ID: {request.paymentRequestId?.substring(0, 8)}...
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{request.pharmacist}</TableCell>
                    <TableCell>
                      <span className="font-bold">{request.quantity}</span>
                    </TableCell>
                    <TableCell>
                      <span className={`font-medium ${
                        getMedicineStock(request.medicineId) >= request.quantity 
                          ? 'text-green-600' 
                          : 'text-red-600'
                      }`}>
                        {getMedicineStock(request.medicineId)}
                      </span>
                    </TableCell>
                    <TableCell className="font-bold">
                      {formatCurrency(request.totalAmount)}
                    </TableCell>
                    <TableCell>
                      <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                        {request.paymentType}
                      </span>
                    </TableCell>
                    <TableCell>
                      {request.dueDate ? formatDate(request.dueDate) : 'Immediate'}
                    </TableCell>
                    <TableCell>{formatDate(request.requestDate)}</TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        onClick={() => openApprovalDialog(request)}
                        disabled={getMedicineStock(request.medicineId) < request.quantity}
                      >
                        {getMedicineStock(request.medicineId) >= request.quantity ? 'Review' : 'Out of Stock'}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Approval Dialog */}
        <ApprovalDialog
          isOpen={showApprovalDialog}
          onClose={() => setShowApprovalDialog(false)}
          onApprove={handleApproveDispensing}
          onReject={handleRejectDispensing}
          title="Dispensing Approval"
          description={
            selectedRequest 
              ? `Review dispensing request for ${selectedRequest.medicine} by ${selectedRequest.pharmacist}. Amount: ${formatCurrency(selectedRequest.totalAmount)}`
              : ''
          }
          item={selectedRequest}
        />
      </div>
    </DashboardLayout>
  );
};