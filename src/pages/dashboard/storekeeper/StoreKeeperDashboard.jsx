import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../../components/ui/dialog';
import { storekeeperService } from '../../../services/storekeeper.service';
import { stockService } from '../../../services/stock.service';
import { Package, AlertCircle, Clock, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { formatDate } from '../../../utils/dateFormat';
import { useCurrency } from '../../../hooks/useCurrency';
import { useAuth } from '../../../hooks/useAuth';
import { ExpiryPage } from '../../../components/tables/ExpiryingTable';
import { hasPermission } from '../../../utils/permissions';
import {
  getRetailRequestActions,
  normalizeRetailRequestStatus
} from '../../../utils/retailRequestWorkflow';

const toArray = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.results)) return payload.data.results;
  return [];
};

export const StoreKeeperDashboard = () => {
  const { formatCurrency } = useCurrency();
  const { user } = useAuth();
  const canViewInventory = hasPermission(user, 'inventory.view');
  const canViewExpiry = hasPermission(user, 'reports.expiry');
  const canViewRetailRequests = hasPermission(user, 'orders.view');
  const canPrepareOrders = hasPermission(user, 'orders.prepare');
  const [stats, setStats] = useState({
    totalStock: 0,
    lowStock: 0,
    expiring: 0,
    pendingRetailRequests: 0,
    pendingPayments: 0
  });
  const [pendingRetailRequests, setPendingRetailRequests] = useState([]);
  const [confirmingRequestId, setConfirmingRequestId] = useState(null);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Load data from APIs
      const [requestRes, expiringRes, medicinesRes] = await Promise.all([
        canViewRetailRequests ? stockService.getRetailRequests() : Promise.resolve(null),
        canViewExpiry ? storekeeperService.getExpiryAlertsSummary() : Promise.resolve(null),
        canViewInventory ? storekeeperService.getInventory() : Promise.resolve(null)
      ]);

      const requestsData = canViewRetailRequests ? toArray(requestRes) : [];

      const formattedRetailRequests = requestsData.map(request => {
        const items = Array.isArray(request.items) ? request.items : [];
        const totalQuantity = items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
        const calculatedTotalValue = items.reduce((sum, item) => {
          const quantity = Number(item.quantity) || 0;
          const unitPrice = Number(item.unitPrice || item.unit_price || 0);
          return sum + quantity * unitPrice;
        }, 0);
        const totalValue = Number(request.totalAmount || request.total_amount || calculatedTotalValue);
        const paidAmount = Number(request.paidAmount || request.paid_amount || 0);
        const declaredPaidAmount = Number(
          request.declaredPaidAmount ||
          request.declared_paid_amount ||
          request.declared_paid ||
          0
        );
        const remainingAmount = Number(
          request.remainingAmount ||
          request.remaining_amount ||
          request.dueAmount ||
          request.due_amount ||
          Math.max(0, totalValue - Math.max(paidAmount, declaredPaidAmount))
        );

        return {
          id: request.id,
          requestNumber: request.id ? request.id.slice(0, 8).toUpperCase() : '-',
          tenantName: request.tenantName || request.tenant_name || '-',
          wholesaleTenantName: request.wholesaleTenantName || request.wholesale_tenant_name || '-',
          requestedByName: request.requestedByName || request.requested_by_name || request.requestedBy || 'Unknown',
          items,
          totalItems: items.length,
          totalQuantity,
          totalValue,
          status: request.status,
          paymentOption: request.paymentOption || request.payment_option,
          paymentMethod: request.paymentMethod || request.payment_method,
          paidAmount,
          declaredPaidAmount,
          remainingAmount,
          dueDate: request.dueDate || request.due_date,
          createdAt: request.createdAt || request.created_at,
          note: request.note || request.notes || request.comment,
          original: request
        };
      });

      const pending = formattedRetailRequests.filter(request => request.status === 'PENDING' || request.status === 'OWNER_APPROVED');
      setPendingRetailRequests(pending);

      // Process expiring items
      const expiring = canViewExpiry && Array.isArray(expiringRes?.data) ? expiringRes.data : [];
      const formattedExpiring = expiring.map(item => ({
        id: item.id,
        name: item.Medicine?.name || item.medicine_name || 'Unknown',
        batchNumber: item.batch_number,
        quantity: item.quantity,
        expiryDate: new Date(item.expiry_date).toLocaleDateString(),
        daysToExpiry: Math.ceil((new Date(item.expiry_date) - new Date()) / (1000 * 60 * 60 * 24))
      }));

      // Process medicines for stats
      const medicinesData = canViewInventory
        ? medicinesRes?.results || (Array.isArray(medicinesRes) ? medicinesRes : [])
        : [];

      // Filter low stock medicines (quantity < 10)
      const lowStockMedicines = medicinesData.filter(m => {
        // Check total stock from batches or direct quantity
        if (m.batches && Array.isArray(m.batches)) {
          const totalStock = m.batches.reduce((sum, batch) => sum + (batch.quantity || 0), 0);
          return totalStock < 10;
        }
        return (m.quantity || 0) < 10;
      });

      setStats({
        totalStock: medicinesData.length,
        lowStock: lowStockMedicines.length,
        expiring: formattedExpiring.length,
        pendingRetailRequests: pending.length
      });
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmStock = async (request) => {
    if (!canPrepareOrders) return;
    const actionConfig = getRetailRequestActions('STORE_KEEPER', normalizeRetailRequestStatus(request.status));

    if (!actionConfig?.approveAction) {
      toast.error('This request is not ready for stock confirmation.');
      return;
    }

    try {
      setConfirmingRequestId(request.id);
      await stockService.approveTransferRequest(request.id, {
        action: actionConfig.approveAction,
        note: actionConfig.approveDefaultNote
      });
      toast.success('Stock confirmed successfully.');
      await loadDashboardData();
    } catch (error) {
      console.error('Failed to confirm stock:', error);
      toast.error(error?.response?.data?.error || 'Failed to confirm stock');
    } finally {
      setConfirmingRequestId(null);
    }
  };

  // Status badge component
  const StatusBadge = ({ status }) => {
    const variants = {
      PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      APPROVED: 'bg-green-100 text-green-800 border-green-200',
      REJECTED: 'bg-red-100 text-red-800 border-red-200',
      COMPLETED: 'bg-blue-100 text-blue-800 border-blue-200',
      CANCELLED: 'bg-gray-100 text-gray-800 border-gray-200'
    };

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${variants[status] || variants.PENDING}`}>
        {status}
      </span>
    );
  };

  // Payment option badge
  const PaymentOptionBadge = ({ option }) => {
    const variants = {
      FULL: 'bg-green-100 text-green-800',
      PARTIAL: 'bg-amber-100 text-amber-800',
      CREDIT: 'bg-purple-100 text-purple-800'
    };

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${variants[option] || ''}`}>
        {option}
      </span>
    );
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
      <div className="space-y-6 p-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Store Keeper Dashboard</h1>
          {canViewInventory && (
            <Button onClick={() => window.location.href = '/dashboard/storekeeper/inventory'}>
              <Package className="h-4 w-4 mr-2" />
              Manage Inventory
            </Button>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {canViewInventory && (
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
          )}

          {canViewRetailRequests && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Retail Requests</CardTitle>
                <Clock className="h-4 w-4 text-yellow-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">{stats.pendingRetailRequests}</div>
                <p className="text-xs text-muted-foreground">Awaiting approval</p>
              </CardContent>
            </Card>
          )}

          {canViewInventory && (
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
          )}

          {canViewExpiry && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
                <AlertCircle className="h-4 w-4 text-orange-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">{stats.expiring}</div>
                <p className="text-xs text-muted-foreground">Within 30 days</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Retail Requests from Wholesale */}
        {canViewRetailRequests && (
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Retail Request from Wholesale</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {pendingRetailRequests.length} retail request(s) awaiting your review
                  </p>
                </div>
                {pendingRetailRequests.length > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={loadDashboardData}
                  >
                    <Clock className="h-4 w-4 mr-2" />
                    Refresh
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {pendingRetailRequests.length === 0 ? (
                <div className="text-center py-12">
                  <CheckCircle className="h-12 w-12 mx-auto text-green-500 mb-4" />
                  <h3 className="text-lg font-medium mb-2">All Caught Up!</h3>
                  <p className="text-muted-foreground">
                    No pending retail requests from wholesale at this time.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingRetailRequests.slice(0, 2).map((request) => {
                    const actionConfig = getRetailRequestActions('STORE_KEEPER', normalizeRetailRequestStatus(request.status));
                    const canConfirmStock = Boolean(actionConfig?.approveAction);
                    const isConfirming = confirmingRequestId === request.id;

                    return (
                      <Card key={request.id} className="border-l-4 border-l-yellow-400">
                        <CardContent className="p-6">
                          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h3 className="text-lg font-semibold">
                                  Request #{request.requestNumber}
                                </h3>
                                <StatusBadge status={request.status} />
                                <PaymentOptionBadge option={request.paymentOption} />
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-3">
                                <div>
                                  <p className="text-sm text-muted-foreground">Requested By</p>
                                  <p className="font-medium">{request.requestedByName}</p>
                                  <p className="text-sm text-muted-foreground">{request.tenantName}</p>
                                </div>

                                <div>
                                  <p className="text-sm text-muted-foreground">Items</p>
                                  <p className="font-medium">{request.totalItems} item(s), {request.totalQuantity} unit(s)</p>
                                  <div className="text-sm space-y-1 mt-1">
                                    {request.items?.map((item, idx) => (
                                      <div key={idx} className="flex justify-between">
                                        <span>{item.medicineName || item.medicine_name || 'Medicine'}</span>
                                        <span>{item.quantity} x {formatCurrency(Number(item.unitPrice || item.unit_price || 0))}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                <div>
                                  <p className="text-sm text-muted-foreground">Payment</p>
                                  <p className="font-medium">{request.paymentMethod || '-'}</p>
                                  <div className="text-sm mt-1">
                                    <div>Option: {request.paymentOption || '-'}</div>
                                    <div>Declared: {formatCurrency(request.declaredPaidAmount)}</div>
                                    <div>Paid: {formatCurrency(request.paidAmount)}</div>
                                    <div>Due: {formatCurrency(request.remainingAmount)}</div>
                                  </div>
                                </div>

                                <div>
                                  <p className="text-sm text-muted-foreground">Total Amount</p>
                                  <p className="text-xl font-bold text-green-600">
                                    {formatCurrency(request.totalValue)}
                                  </p>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    {formatDate(request.createdAt)}
                                  </p>
                                </div>
                              </div>

                              <div className="mt-3 p-2 bg-gray-50 rounded text-sm">
                                <span className="font-medium">Wholesale Tenant:</span> {request.wholesaleTenantName}
                              </div>

                              {request.note && (
                                <div className="mt-3 p-2 bg-gray-50 rounded text-sm">
                                  <span className="font-medium">Note:</span> {request.note}
                                </div>
                              )}
                            </div>

                            <div className="flex flex-col gap-2 min-w-[140px]">
                              {canPrepareOrders && (
                                <Button
                                  onClick={() => handleConfirmStock(request)}
                                  className="w-full"
                                  disabled={!canConfirmStock || isConfirming}
                                >
                                  {isConfirming ? 'Confirming...' : 'Confirm Stock'}
                                </Button>
                              )}
                              {canPrepareOrders && !canConfirmStock && (
                                <p className="text-xs text-muted-foreground text-center">
                                  Waiting for owner approval
                                </p>
                              )}
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setSelectedRequest(request)}
                              >
                                View Details
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <Dialog open={Boolean(selectedRequest)} onOpenChange={(open) => !open && setSelectedRequest(null)}>
          <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                Retail Request #{selectedRequest?.requestNumber}
              </DialogTitle>
            </DialogHeader>

            {selectedRequest && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={selectedRequest.status} />
                  <PaymentOptionBadge option={selectedRequest.paymentOption} />
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-md border p-4">
                    <h3 className="font-medium mb-3">Request Details</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-foreground">Request ID</span>
                        <span className="text-right break-all">{selectedRequest.id}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-foreground">Created At</span>
                        <span className="text-right">{formatDate(selectedRequest.createdAt)}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-foreground">Requested By</span>
                        <span className="text-right">{selectedRequest.requestedByName}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-foreground">Retail Name</span>
                        <span className="text-right">{selectedRequest.requestedByName}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-foreground">Wholesale Tenant</span>
                        <span className="text-right">{selectedRequest.wholesaleTenantName}</span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-md border p-4">
                    <h3 className="font-medium mb-3">Payment Summary</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-foreground">Payment Option</span>
                        <span className="text-right">{selectedRequest.paymentOption || '-'}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-foreground">Payment Method</span>
                        <span className="text-right">{selectedRequest.paymentMethod || '-'}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-foreground">Paid Amount</span>
                        <span className="text-right">{formatCurrency(selectedRequest.paidAmount)}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-foreground">Declared Paid Amount</span>
                        <span className="text-right">{formatCurrency(selectedRequest.declaredPaidAmount)}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-foreground">Remaining Amount</span>
                        <span className="text-right">{formatCurrency(selectedRequest.remainingAmount)}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-foreground">Total Quantity</span>
                        <span className="text-right">{selectedRequest.totalQuantity} unit(s)</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-foreground">Total Value</span>
                        <span className="text-right font-semibold text-green-600">
                          {formatCurrency(selectedRequest.totalValue)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {selectedRequest.note && (
                  <div className="rounded-md border bg-gray-50 p-4 text-sm">
                    <span className="font-medium">Note:</span> {selectedRequest.note}
                  </div>
                )}

                <div className="rounded-md border">
                  <div className="border-b p-4">
                    <h3 className="font-medium">Requested Items</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-muted/50">
                        <tr className="text-left">
                          <th className="p-3 font-medium">Medicine</th>
                          <th className="p-3 font-medium">Generic</th>
                          <th className="p-3 font-medium">Unit</th>
                          <th className="p-3 font-medium">Batch</th>
                          <th className="p-3 font-medium">Expiry</th>
                          <th className="p-3 font-medium text-right">Qty</th>
                          <th className="p-3 font-medium text-right">Unit Price</th>
                          <th className="p-3 font-medium text-right">Line Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedRequest.items.length === 0 ? (
                          <tr>
                            <td className="p-3 text-center text-muted-foreground" colSpan={8}>
                              No items found
                            </td>
                          </tr>
                        ) : (
                          selectedRequest.items.map((item, index) => {
                            const quantity = Number(item.quantity) || 0;
                            const unitPrice = Number(item.unitPrice || item.unit_price || 0);

                            return (
                              <tr key={item.id || index} className="border-t">
                                <td className="p-3 font-medium">{item.medicineName || item.medicine_name || 'Medicine'}</td>
                                <td className="p-3">{item.genericName || item.generic_name || '-'}</td>
                                <td className="p-3">{item.unit || '-'}</td>
                                <td className="p-3">{item.batchNumber || item.batch_number || '-'}</td>
                                <td className="p-3">{item.expiryDate || item.expiry_date || '-'}</td>
                                <td className="p-3 text-right">{quantity}</td>
                                <td className="p-3 text-right">{formatCurrency(unitPrice)}</td>
                                <td className="p-3 text-right font-medium">{formatCurrency(quantity * unitPrice)}</td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        <ExpiryPage />
      </div>
    </DashboardLayout>
  );
};