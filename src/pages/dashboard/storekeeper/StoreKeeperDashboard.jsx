import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { ApprovalDialog } from '../../../components/ui/ApprovalDialog';
import { PaymentRequestForm } from '../../../components/ui/PaymentRequestForm';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { stockService } from '../../../services/stock.service';
import { storekeeperService } from '../../../services/storekeeper.service';
import { medicineService } from '../../../services/medicine.service';
import { financeService } from '../../../services/finance.service';
import { Package, AlertCircle, Clock, CheckCircle, DollarSign } from 'lucide-react';
import { toast } from 'sonner';
import { formatDate } from '../../../utils/dateFormat';
import { useCurrency } from '../../../hooks/useCurrency';

export const StoreKeeperDashboard = () => {
  const { formatCurrency } = useCurrency();
  const [stats, setStats] = useState({
    totalStock: 0,
    lowStock: 0,
    expiring: 0,
    pendingRequests: 0,
    pendingPayments: 0
  });
  const [stockRequests, setStockRequests] = useState([]);
  const [paymentRequests, setPaymentRequests] = useState([]);
  const [expiringItems, setExpiringItems] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showApprovalDialog, setShowApprovalDialog] = useState(false);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load data from APIs
      const [requestsRes, expiringRes, medicinesRes] = await Promise.all([
        storekeeperService.getPendingSales(),
        storekeeperService.getExpiryAlertsSummary(),
        storekeeperService.getInventory()
      ]);

      // Process stock requests based on your API response structure
      const requests = Array.isArray(requestsRes?.data) ? requestsRes.data : [];
      const formattedRequests = requests.map(request => ({
        id: request.id,
        medicine: request.Medicine?.name || 'Unknown Medicine',
        requestedBy: request.Cashier?.name || 'Unknown Cashier',
        quantity: request.quantity,
        priority: 'MEDIUM', // You might need to add priority to your API
        status: request.status || 'PENDING',
        requestDate: new Date(request.createdAt).toLocaleDateString(),
        notes: request.notes,
        // Keep original data for approval dialog
        original: request
      }));

      // Process expiring items
      const expiring = Array.isArray(expiringRes?.data) ? expiringRes.data : [];
      const formattedExpiring = expiring.map(item => ({
        id: item.id,
        name: item.Medicine?.name || item.medicine_name || 'Unknown',
        batchNumber: item.batch_number,
        quantity: item.quantity,
        expiryDate: new Date(item.expiry_date).toLocaleDateString(),
        daysToExpiry: Math.ceil((new Date(item.expiry_date) - new Date()) / (1000 * 60 * 60 * 24))
      }));

      // Process medicines for stats
      const medicines = Array.isArray(medicinesRes?.data) ? medicinesRes.data : [];

      // Filter low stock medicines (quantity < 10)
      const lowStockMedicines = medicines.filter(m => m.quantity < 10);

      setStockRequests(formattedRequests);
      setExpiringItems(formattedExpiring);
      
      setStats({
        totalStock: medicines.length,
        lowStock: lowStockMedicines.length,
        expiring: formattedExpiring.length,
        pendingRequests: formattedRequests.filter(r => r.status === 'PENDING').length
      });
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveRequest = async (request, comment) => {
    try {
      // Use the original request ID from your API response
      const requestId = request.original?.id || request.id;
      await stockService.approveRequest(requestId, comment);
      toast.success('Request approved successfully');
      loadDashboardData(); // Refresh data
    } catch (error) {
      console.error('Approval error:', error);
      toast.error('Failed to approve request');
    }
  };

  const handleRejectRequest = async (request, comment) => {
    try {
      const requestId = request.original?.id || request.id;
      // If your backend has a reject endpoint
      if (stockService.rejectRequest) {
        await stockService.rejectRequest(requestId, comment);
      } else {
        // Fallback to approve with rejection status
        await stockService.approveRequest(requestId, comment, 'REJECTED');
      }
      toast.success('Request rejected');
      loadDashboardData(); // Refresh data
    } catch (error) {
      console.error('Rejection error:', error);
      toast.error('Failed to reject request');
    }
  };

  const handlePaymentRequest = async (paymentData) => {
    try {
      await financeService.createPaymentRequest(paymentData);
      setShowPaymentForm(false);
      toast.success('Payment request submitted successfully');
      loadDashboardData();
    } catch (error) {
      toast.error('Failed to submit payment request');
    }
  };

  const openApprovalDialog = (request) => {
    setSelectedRequest(request);
    setShowApprovalDialog(true);
  };

  // Status color mapping
  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'APPROVED': return 'bg-green-100 text-green-800';
      case 'REJECTED': return 'bg-red-100 text-red-800';
      case 'COMPLETED': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading store keeper dashboard...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Store Keeper Dashboard</h1>
          <Button onClick={() => window.location.href = '/dashboard/storekeeper/add-stock'}>
            Add Stock
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Stock Items</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalStock}</div>
              <p className="text-xs text-muted-foreground">Active inventory items</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
              <Clock className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{stats.pendingRequests}</div>
              <p className="text-xs text-muted-foreground">Awaiting approval</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Low Stock Alerts</CardTitle>
              <AlertCircle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">{stats.lowStock}</div>
              <p className="text-xs text-muted-foreground">Need restocking</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
              <CheckCircle className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{stats.expiring}</div>
              <p className="text-xs text-muted-foreground">Within 30 days</p>
            </CardContent>
          </Card>
        </div>

        {/* Stock Requests */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Stock Requests</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {stockRequests.length} total requests
                </p>
              </div>
              {stockRequests.filter(r => r.status === 'PENDING').length > 0 && (
                <Button
                  onClick={async () => {
                    try {
                      const pendingRequests = stockRequests.filter(r => r.status === 'PENDING');
                      await Promise.all(
                        pendingRequests.map(request => 
                          stockService.approveRequest(request.original?.id || request.id, 'Bulk approved by storekeeper')
                        )
                      );
                      toast.success(`Approved ${pendingRequests.length} requests`);
                      loadDashboardData();
                    } catch (error) {
                      toast.error('Failed to approve all requests');
                    }
                  }}
                  className="gap-2"
                >
                  <CheckCircle className="h-4 w-4" />
                  Approve All Pending
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {stockRequests.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No stock requests found</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Medicine</TableHead>
                    <TableHead>Requested By</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Unit Price</TableHead>
                    <TableHead>Total Value</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Request Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stockRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell className="font-medium">
                        <div>
                          <div>{request.medicine}</div>
                          <div className="text-xs text-muted-foreground">
                            ID: {request.original?.medicine_id?.substring(0, 8)}...
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div>{request.requestedBy}</div>
                          <div className="text-xs text-muted-foreground">
                            {request.original?.Cashier?.email}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="font-bold">{request.quantity}</span>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">{formatCurrency(parseFloat(request.original?.unit_price || 0))}</span>
                      </TableCell>
                      <TableCell>
                        <span className="font-bold text-green-600">
                          {formatCurrency(parseFloat(request.quantity || 0) * parseFloat(request.original?.unit_price || 0))}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                          {request.status}
                        </span>
                      </TableCell>
                      <TableCell>{formatDate(request.original?.createdAt)}</TableCell>
                      <TableCell>
                        {request.status === 'PENDING' && (
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="default"
                              onClick={() => openApprovalDialog(request)}
                            >
                              Review
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Expiry Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle>Expiry Alerts</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Items expiring within the next 30 days
                </p>
              </CardHeader>
              <CardContent>
                {expiringItems.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No expiring items found</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Medicine</TableHead>
                        <TableHead>Batch Number</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Expiry Date</TableHead>
                        <TableHead>Days Left</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {expiringItems.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">{item.name}</TableCell>
                          <TableCell>{item.batchNumber}</TableCell>
                          <TableCell>
                            <span className={`font-bold ${
                              item.quantity < 10 ? 'text-destructive' : ''
                            }`}>
                              {item.quantity}
                            </span>
                          </TableCell>
                          <TableCell>{item.expiryDate}</TableCell>
                          <TableCell>
                            <span className={`font-bold ${
                              item.daysToExpiry <= 7 ? 'text-destructive' : 
                              item.daysToExpiry <= 30 ? 'text-orange-500' : ''
                            }`}>
                              {item.daysToExpiry} days
                            </span>
                          </TableCell>
                          <TableCell>
                            {item.daysToExpiry <= 0 ? (
                              <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                EXPIRED
                              </span>
                            ) : item.daysToExpiry <= 7 ? (
                              <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                URGENT
                              </span>
                            ) : item.daysToExpiry <= 30 ? (
                              <span className="px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                                WARNING
                              </span>
                            ) : (
                              <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                OK
                              </span>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Approval Dialog */}
        <ApprovalDialog
          isOpen={showApprovalDialog}
          onClose={() => setShowApprovalDialog(false)}
          onApprove={handleApproveRequest}
          onReject={handleRejectRequest}
          title="Stock Request Approval"
          description={`Review the stock request for ${selectedRequest?.medicine}`}
          item={selectedRequest}
        />
      </div>
    </DashboardLayout>
  );
};