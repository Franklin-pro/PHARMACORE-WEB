import { useEffect, useMemo, useState } from 'react';
import { RetailDashboardLayout } from '../../../components/layout/RetailDashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Badge } from '../../../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../../components/ui/dialog';
import { Label } from '../../../components/ui/label';
import { Textarea } from '../../../components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '../../../components/ui/popover';
import { RefreshCw, Upload, X } from 'lucide-react';
import { toast } from 'sonner';
import { stockService } from '../../../services/stock.service';
import { MultiMedicineSale } from '../../../components/ui/MultiMedicineSale';
import { formatAmount } from '../../../utils/currency';
import useAuthStore from '../../../store/auth.store';
import {
  getRetailRequestActions,
  getRetailRequestStatusMeta,
  normalizeRetailRequestStatus
} from '../../../utils/retailRequestWorkflow';

/**
 * Safely extract an array from any API response shape.
 * Handles: plain array, { results }, { data }, { data: { results } }, nested Axios wrapper, etc.
 */
const toArray = (payload) => {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.results)) return payload.data.results;
  if (payload?.data && typeof payload.data === 'object') return toArray(payload.data);
  return [];
};

/**
 * /cashier/medicines/ returns objects with brandName (camelCase).
 * Support all known field name variants.
 */
const getMedicineName = (medicine) =>
  medicine?.brand_name ||
  medicine?.brandName ||
  medicine?.name ||
  medicine?.medicineName ||
  `Medicine #${medicine?.id ?? '-'}`;

/**
 * /cashier/medicines/ returns totalStock (not quantity).
 * Check totalStock first.
 */
const getStockCount = (medicine) => {
  if (typeof medicine?.totalStock === 'number') return medicine.totalStock;
  if (typeof medicine?.quantity === 'number') return medicine.quantity;
  if (Array.isArray(medicine?.batches)) {
    return medicine.batches.reduce((sum, b) => sum + (Number(b?.quantity) || 0), 0);
  }
  return 0;
};

const getUnitPrice = (item) =>
  Number(item?.averagePrice || item?.selling_price || item?.sellingPrice || item?.price || 0);

const normalizeIdentifier = (value) => {
  if (value === undefined || value === null || value === '') return null;
  return value;
};

const getApiErrorMessage = (error, fallbackMessage) => {
  const errorData = error?.response?.data;

  if (typeof errorData?.error === 'string' && errorData.error.trim()) {
    return errorData.error;
  }

  if (typeof errorData?.detail === 'string' && errorData.detail.trim()) {
    return errorData.detail;
  }

  if (errorData && typeof errorData === 'object') {
    const firstFieldError = Object.values(errorData).find((value) => {
      if (Array.isArray(value)) return value.length > 0;
      return typeof value === 'string' && value.trim();
    });

    if (Array.isArray(firstFieldError)) {
      return firstFieldError[0];
    }

    if (typeof firstFieldError === 'string') {
      return firstFieldError;
    }
  }

  return fallbackMessage;
};

const getRequestItems = (request) => {
  if (Array.isArray(request?.items)) return request.items;
  if (Array.isArray(request?.medicines)) return request.medicines;
  return [];
};

const getRequestMedicineSummary = (request) => {
  const items = getRequestItems(request);

  if (items.length > 0) {
    if (items.length === 1) {
      return (
        items[0]?.medicineName ||
        items[0]?.medicine_name ||
        `Medicine #${items[0]?.medicineId || items[0]?.medicine_id || '-'}`
      );
    }

    return `${items.length} medicines`;
  }

  return (
    request.medicine?.brand_name ||
    request.medicine?.name ||
    request.medicineName ||
    request.medicine_name ||
    `Medicine #${request.medicineId || request.medicine_id || '-'}`
  );
};

const getRequestTotalQuantity = (request) => {
  if (request.quantity || request.requested_quantity) {
    return request.quantity || request.requested_quantity;
  }

  return getRequestItems(request).reduce((sum, item) => sum + (Number(item?.quantity) || 0), 0);
};

const toNumber = (value) => {
  const amount = Number(value);
  return Number.isFinite(amount) ? amount : 0;
};

const getRequestTotalAmount = (request) => {
  const explicitTotal = toNumber(request?.totalAmount ?? request?.total_amount);
  if (explicitTotal > 0) return explicitTotal;

  return getRequestItems(request).reduce((sum, item) => {
    const quantity = toNumber(item?.quantity || item?.requested_quantity);
    const unitPrice = toNumber(item?.unitPrice || item?.unit_price || item?.price || item?.selling_price);
    return sum + quantity * unitPrice;
  }, 0);
};

const getRequestPaidAmount = (request) =>
  toNumber(request?.paidAmount ?? request?.paid_amount ?? request?.amountPaid ?? request?.amount_paid);

const getRequestDeclaredPaidAmount = (request) =>
  toNumber(request?.declaredPaidAmount ?? request?.declared_paid_amount ?? request?.declared_paid);

const getRequestBalancePaymentAmount = (request) =>
  Math.max(getRequestPaidAmount(request), getRequestDeclaredPaidAmount(request));

const getRequestDueAmount = (request) => {
  const explicitDue = request?.dueAmount ?? request?.due_amount ?? request?.remainingAmount ?? request?.remaining_amount;
  const balancePaymentAmount = getRequestBalancePaymentAmount(request);
  const computedDue = Math.max(0, getRequestTotalAmount(request) - balancePaymentAmount);
  if (explicitDue !== undefined && explicitDue !== null && explicitDue !== '') {
    const normalizedDue = toNumber(explicitDue);
    return balancePaymentAmount > 0 ? Math.min(normalizedDue, computedDue) : normalizedDue;
  }

  return computedDue;
};

const RetailStockRequestsPage = () => {
  const tenantId = useAuthStore((state) => state.tenantId);
  const [wholesaleInventory, setWholesaleInventory] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [requestsUnavailable, setRequestsUnavailable] = useState(false);
  const [requestComments, setRequestComments] = useState({});
  const [paymentProofFiles, setPaymentProofFiles] = useState({});
  const [paymentPopoverOpen, setPaymentPopoverOpen] = useState({});

  // Normalize medicines for MultiMedicineSale
  const normalizedAvailableMedicines = useMemo(
    () =>
      wholesaleInventory.map((item) => ({
        id: item.id,
        name: getMedicineName(item),
        generic_name: item.generic_name || item.genericName || item.name || '',
        quantity: getStockCount(item),
        totalStock: getStockCount(item),
        selling_price: getUnitPrice(item),
        averagePrice: getUnitPrice(item),
        unit: item.unit || 'piece',
        category: item.category || '',
        manufacturer: item.manufacturer || '',
        batches: Array.isArray(item.batches) ? item.batches : []
      })),
    [wholesaleInventory]
  );

  // Normalize batches — /cashier/medicines/ batches use camelCase: expiryDate, manufactureDate
  const normalizedBatches = useMemo(
    () =>
      wholesaleInventory.flatMap((item) => {
        if (!Array.isArray(item.batches)) return [];
        return item.batches.map((batch) => ({
          id: batch.id,
          batch_number: batch.batch_number || batch.batchNumber || 'N/A',
          medicine_id: item.id,
          medicine_name: getMedicineName(item),
          quantity: Number(batch.quantity || 0),
          selling_price: Number(batch.selling_price || batch.sellingPrice || item.averagePrice || 0),
          price: Number(batch.selling_price || batch.sellingPrice || item.averagePrice || 0),
          expiry_date: batch.expiryDate || batch.expiry_date || null,
          manufactured_date: batch.manufactureDate || batch.manufactured_date || null
        }));
      }),
    [wholesaleInventory]
  );

  const loadData = async () => {
    setLoading(true);

    // Load inventory — uses /cashier/medicines/ (with /cashier/inventory/ fallback in service)
    try {
      const inventoryRes = await stockService.getWholesaleInventory();
      setWholesaleInventory(toArray(inventoryRes));
    } catch (error) {
      console.error('Failed to load wholesale inventory:', error);
      toast.error('Failed to load wholesale inventory');
    }

    // Load requests separately so a 404 here doesn't break the whole page
    try {
      const requestsRes = await stockService.getRetailRequests();
      setRequests(toArray(requestsRes));
      setRequestsUnavailable(false);
    } catch (error) {
      const status = error?.response?.status || error?.status;
      if (status === 404) {
        // Backend endpoint not ready yet — show empty state silently
        setRequests([]);
        setRequestsUnavailable(true);
      } else {
        console.error('Failed to load requests:', error);
        toast.error('Failed to load stock requests');
      }
    }

    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (saleData) => {
    const items = Array.isArray(saleData?.items) ? saleData.items : [];
    if (items.length === 0) {
      toast.error('Select at least one medicine');
      return;
    }
    if (!tenantId) {
      toast.error('Unable to submit request without a tenant ID');
      return;
    }

    setSubmitting(true);
    try {
      const requestItems = items.map((item) => ({
        medicineId: normalizeIdentifier(item.medicine_id),
        medicine_id: normalizeIdentifier(item.medicine_id),
        batchId: normalizeIdentifier(item.batch_id),
        batch_id: normalizeIdentifier(item.batch_id),
        quantity: Number(item.quantity || 0),
        unitPrice: Number(item.unit_price || 0),
        unit_price: Number(item.unit_price || 0),
        subtotal: Number(item.subtotal || 0),
        discount: Number(item.discount || 0)
      }));
      const totalAmount = toNumber(
        saleData?.totalAmount ??
        requestItems.reduce((sum, item) => sum + toNumber(item.subtotal || item.quantity * item.unitPrice), 0)
      );
      const paymentOption = saleData?.payment_option || 'FULL';
      const paidAmount = paymentOption === 'FULL'
        ? totalAmount
        : Math.min(toNumber(saleData?.paidAmount ?? saleData?.paid_amount), totalAmount);
      const dueAmount = Math.max(0, toNumber(saleData?.dueAmount ?? saleData?.due_amount ?? totalAmount - paidAmount));

      const requestPayload = {
        tenantId,
        tenant_id: tenantId,
        items: requestItems,
        medicines: requestItems,
        priority: 'MEDIUM',
        note: saleData?.notes?.trim() || `Invoice: ${saleData?.invoice_number || ''}`.trim(),
        notes: saleData?.notes?.trim() || `Invoice: ${saleData?.invoice_number || ''}`.trim(),
        totalAmount,
        // total_amount: totalAmount,
        declaredPaidAmount: paidAmount,
        declared_paid_amount: paidAmount,
        paidAmount,
        // paid_amount: paidAmount,
        dueAmount,
        due_amount: dueAmount,
        remainingAmount: dueAmount,
        // remaining_amount: dueAmount,
        dueDate: saleData?.due_date || null,
        due_date: saleData?.due_date || null,
        paymentOption,
        payment_option: paymentOption,
        paymentMethod: saleData?.payment_method || 'CASH',
        payment_method: saleData?.payment_method || 'CASH',
        sourceDepartment: 'RETAIL',
        source_department: 'RETAIL',
        targetDepartment: 'WHOLESALE',
        target_department: 'WHOLESALE',
        requestType: 'RETAIL_TO_WHOLESALE',
        request_type: 'RETAIL_TO_WHOLESALE',
        status: 'PENDING'
      };
      await stockService.createTransferRequest(requestPayload);
      toast.success('Stock request submitted successfully');
      setShowRequestForm(false);
      await loadData();
    } catch (error) {
      console.error('Failed to create stock request:', error);
      toast.error(getApiErrorMessage(error, 'Failed to create stock request'));
    } finally {
      setSubmitting(false);
    }
  };

const handleAdvanceRequest = async (requestId, status) => {
  const currentStatus = normalizeRetailRequestStatus(status);
  const actionConfig = getRetailRequestActions('RETAIL', currentStatus);

  if (!actionConfig) return;

  const paymentProofFile = paymentProofFiles[requestId];

  if (currentStatus === 'AWAITING_PAYMENT' && !paymentProofFile) {
    toast.error('Upload proof of payment before submitting this order payment.');
    return;
  }

  setSubmitting(true);
  try {
    const note = (requestComments[requestId] || '').trim() || actionConfig.approveDefaultNote;
    let payload;

    if (currentStatus === 'AWAITING_PAYMENT') {
      // Find the specific request to get the total amount
      const request = requests.find((r) => r.id === requestId);
      const paidAmount = getRequestDueAmount(request) || getRequestTotalAmount(request);
      
      if (!paidAmount || paidAmount <= 0) {
        toast.error('Unable to determine payment amount for this request');
        setSubmitting(false);
        return;
      }
      
      payload = new FormData();
      payload.append('action', actionConfig.approveAction);
      payload.append('note', note);
      payload.append('paidAmount', paidAmount);
      payload.append('paid_amount', paidAmount);
      payload.append('proof_of_payment', paymentProofFile);
    } else {
      payload = {
        action: actionConfig.approveAction,
        note
      };
    }

    await stockService.approveTransferRequest(requestId, payload);
    toast.success(
      currentStatus === 'AWAITING_PAYMENT'
        ? 'Payment submitted and sent for accountant confirmation.'
        : 'Order receipt confirmed successfully.'
    );
    setPaymentProofFiles((prev) => {
      const next = { ...prev };
      delete next[requestId];
      return next;
    });
    setPaymentPopoverOpen((prev) => ({
      ...prev,
      [requestId]: false
    }));
    await loadData();
  } catch (error) {
    console.error('Failed to update request:', error);
    toast.error(getApiErrorMessage(error, 'Failed to update request'));
  } finally {
    setSubmitting(false);
  }
};

  const handlePaymentProofChange = (requestId, file) => {
    setPaymentProofFiles((prev) => ({
      ...prev,
      [requestId]: file || null
    }));
  };


    const formatDateAndHour = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '-';
    return date.toLocaleString();
  };

  const clearPaymentProof = (requestId) => {
    setPaymentProofFiles((prev) => {
      const next = { ...prev };
      delete next[requestId];
      return next;
    });
  };

  return (
    <RetailDashboardLayout>
      <div className="p-6 space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Retail Stock Requests</h1>
            <p className="text-muted-foreground">
              View wholesale inventory and request stock transfer to retail.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={() => setShowRequestForm(true)} disabled={loading || submitting}>
              New Request
            </Button>
            <Button variant="outline" onClick={loadData} disabled={loading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>

        {/* New Request Dialog */}
        <Dialog open={showRequestForm} onOpenChange={setShowRequestForm}>
          <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>New Stock Request</DialogTitle>
            </DialogHeader>
            <MultiMedicineSale
              availableMedicines={normalizedAvailableMedicines}
              batches={normalizedBatches}
              onSubmit={handleSubmit}
              onCancel={() => setShowRequestForm(false)}
            />
          </DialogContent>
        </Dialog>

        {/* Wholesale Inventory Table */}
        <Card>
          <CardHeader>
            <CardTitle>Wholesale Inventory (Read-Only)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Medicine</TableHead>
                    <TableHead>Generic Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Manufacturer</TableHead>
                    <TableHead>Available Qty</TableHead>
                    <TableHead>Unit Price</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                        Loading inventory...
                      </TableCell>
                    </TableRow>
                  ) : wholesaleInventory.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                        No wholesale inventory available
                      </TableCell>
                    </TableRow>
                  ) : (
                    wholesaleInventory.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{getMedicineName(item)}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {item.genericName || item.generic_name || '-'}
                        </TableCell>
                        <TableCell>{item.category || '-'}</TableCell>
                        <TableCell>{item.manufacturer || '-'}</TableCell>
                        <TableCell>
                          <span className={getStockCount(item) === 0 ? 'text-destructive font-semibold' : ''}>
                            {getStockCount(item)} {item.unit || ''}
                          </span>
                        </TableCell>
                        <TableCell>
                          {formatAmount(getUnitPrice(item))}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* My Requests Table */}
        <Card>
          <CardHeader>
            <CardTitle>My Requests</CardTitle>
          </CardHeader>
          <CardContent>
            {requestsUnavailable && (
              <div className="mb-3 text-sm text-muted-foreground bg-muted px-4 py-2 rounded-md">
                Request history is not yet available — the backend endpoint is under development.
              </div>
            )}
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Request Date</TableHead>
                    <TableHead>Medicine(s)</TableHead>
                    <TableHead>Total Qty</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead>Approved Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Notes</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                        Loading requests...
                      </TableCell>
                    </TableRow>
                  ) : requests.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                        No requests yet
                      </TableCell>
                    </TableRow>
                  ) : (
                    requests.map((request) => {
                      const status = normalizeRetailRequestStatus(request.status);
                      const statusMeta = getRetailRequestStatusMeta(status);
                      const actionConfig = getRetailRequestActions('RETAIL', status);
                      const items = getRequestItems(request);

                      return (
                        <TableRow key={request.id}>
                          <TableCell>
                            {request.createdAt || request.created_at
                              ? formatDateAndHour(request.createdAt || request.created_at)
                              : '-'}
                          </TableCell>
                          <TableCell className="font-medium">
                            <div className="space-y-1">
                              <div>{getRequestMedicineSummary(request)}</div>
                              {items.length > 1 && (
                                <div className="text-xs text-muted-foreground">
                                  {items
                                    .map((item) => item?.medicineName || item?.medicine_name)
                                    .filter(Boolean)
                                    .join(', ')}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {getRequestTotalQuantity(request)}
                          </TableCell>
                          <TableCell>
                            <div className="text-sm leading-5">
                              <div>Total: {formatAmount(getRequestTotalAmount(request))}</div>
                              <div className="text-blue-600">Declared: {formatAmount(getRequestDeclaredPaidAmount(request))}</div>
                              <div className="text-green-600">Paid: {formatAmount(getRequestPaidAmount(request))}</div>
                              <div className="text-amber-600">Due: {formatAmount(getRequestDueAmount(request))}</div>
                            </div>
                          </TableCell>
                          <TableCell>{formatDateAndHour(request.decidedAt)}</TableCell>
                          <TableCell>
                            <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                          </TableCell>
                          <TableCell className="max-w-[200px] truncate">
                            {request.note || request.notes || request.decisionNote || '-'}
                          </TableCell>
                          <TableCell className="min-w-[220px]">
                            {actionConfig ? (
                              <div className="space-y-2">
                                <Input
                                  placeholder={actionConfig.notePlaceholder || 'Add note'}
                                  value={requestComments[request.id] || ''}
                                  onChange={(event) =>
                                    setRequestComments((prev) => ({
                                      ...prev,
                                      [request.id]: event.target.value
                                    }))
                                  }
                                />
                                {status === 'AWAITING_PAYMENT' ? (
                                  <Popover
                                    open={Boolean(paymentPopoverOpen[request.id])}
                                    onOpenChange={(open) =>
                                      setPaymentPopoverOpen((prev) => ({
                                        ...prev,
                                        [request.id]: open
                                      }))
                                    }
                                  >
                                    <PopoverTrigger asChild>
                                      <Button size="sm" disabled={submitting}>
                                        {actionConfig.approveLabel}
                                      </Button>
                                    </PopoverTrigger>
                                    <PopoverContent align="start" className="w-80 space-y-4">
                                      <div className="space-y-1">
                                        <div className="text-sm font-semibold">Upload proof of payment</div>
                                        <p className="text-xs text-muted-foreground">
                                          Attach the receipt or transfer screenshot before sending this order for payment confirmation.
                                        </p>
                                      </div>

                                      <div className="space-y-2">
                                        <Label htmlFor={`payment-proof-${request.id}`}>Proof of payment</Label>
                                        <Input
                                          id={`payment-proof-${request.id}`}
                                          type="file"
                                          accept=".jpg,.jpeg,.png,.pdf"
                                          onChange={(event) =>
                                            handlePaymentProofChange(request.id, event.target.files?.[0] || null)
                                          }
                                        />
                                        {paymentProofFiles[request.id] ? (
                                          <div className="flex items-center justify-between rounded-md border bg-muted/40 px-3 py-2 text-xs">
                                            <div className="flex items-center gap-2 overflow-hidden">
                                              <Upload className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                                              <span className="truncate">{paymentProofFiles[request.id].name}</span>
                                            </div>
                                            <Button
                                              type="button"
                                              variant="ghost"
                                              size="icon"
                                              className="h-6 w-6 shrink-0"
                                              onClick={() => clearPaymentProof(request.id)}
                                            >
                                              <X className="h-3.5 w-3.5" />
                                            </Button>
                                          </div>
                                        ) : (
                                          <p className="text-xs text-muted-foreground">
                                            Accepted: PDF, JPG, JPEG, PNG
                                          </p>
                                        )}
                                      </div>

                                      <div className="space-y-2">
                                        <Label htmlFor={`payment-note-${request.id}`}>Payment note</Label>
                                        <Textarea
                                          id={`payment-note-${request.id}`}
                                          rows={3}
                                          placeholder={actionConfig.notePlaceholder || 'Add note'}
                                          value={requestComments[request.id] || ''}
                                          onChange={(event) =>
                                            setRequestComments((prev) => ({
                                              ...prev,
                                              [request.id]: event.target.value
                                            }))
                                          }
                                        />
                                      </div>

                                      <div className="flex justify-end">
                                        <Button
                                          size="sm"
                                          disabled={submitting || !paymentProofFiles[request.id]}
                                          onClick={() => handleAdvanceRequest(request.id, status)}
                                        >
                                          Submit Payment
                                        </Button>
                                      </div>
                                    </PopoverContent>
                                  </Popover>
                                ) : (
                                  <Button
                                    size="sm"
                                    disabled={submitting}
                                    onClick={() => handleAdvanceRequest(request.id, status)}
                                  >
                                    {actionConfig.approveLabel}
                                  </Button>
                                )}
                              </div>
                            ) : (
                              <span className="text-sm text-muted-foreground">No action</span>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
            {/* <div className="mt-4 rounded-md border bg-muted/30 p-4">
              <h3 className="text-sm font-semibold mb-2">Workflow Statuses</h3>
              <div className="flex flex-wrap gap-2">
                {RETAIL_REQUEST_STATUSES.map((status) => {
                  const meta = getRetailRequestStatusMeta(status);
                  return (
                    <Badge key={status} variant={meta.variant}>
                      {meta.label}
                    </Badge>
                  );
                })}
              </div>
            </div> */}
          </CardContent>
        </Card>

      </div>
    </RetailDashboardLayout>
  );
};

export default RetailStockRequestsPage;
