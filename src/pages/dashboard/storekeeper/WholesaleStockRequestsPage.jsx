import { useEffect, useMemo, useState } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../../components/ui/dialog';
import { AlertCircle, CheckCircle, FileText, MessageCircle, Paperclip, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { stockService } from '../../../services/stock.service';
import { ownerService } from '../../../services/owner.service';
import { useAuth } from '../../../hooks/useAuth';
import {
  RETAIL_REQUEST_STATUSES,
  getRetailRequestActions,
  getRetailRequestActionPermission,
  getRetailRequestStatusMeta,
  normalizeRetailRequestStatus
} from '../../../utils/retailRequestWorkflow';
import { formatCurrency } from '../../../utils/currency';
import { hasPermission } from '../../../utils/permissions';

const toArray = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.medicineList?.results)) return payload.medicineList.results;
  if (Array.isArray(payload?.medicineList)) return payload.medicineList;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.results)) return payload.data.results;
  if (payload?.data && typeof payload.data === 'object') return toArray(payload.data);
  return [];
};

const getRequestItems = (request) => {
  if (Array.isArray(request?.offeredItems)) return request.offeredItems;
  if (Array.isArray(request?.offered_items)) return request.offered_items;
  if (Array.isArray(request?.items)) return request.items;
  if (Array.isArray(request?.medicines)) return request.medicines;
  return [];
};

const getItemMedicineId = (item) =>
  item?.medicineId ?? item?.medicine_id ?? item?.medicine?.id ?? item?.id;

const getItemUnitPrice = (item) =>
  Number(item?.unitPrice ?? item?.unit_price ?? item?.price ?? item?.selling_price ?? 0);

const getInventoryQuantity = (medicine) => {
  const explicitQuantity = medicine?.availableQuantity ?? medicine?.available_quantity ??
    medicine?.totalStock ?? medicine?.stockQuantity ?? medicine?.stock_quantity ??
    medicine?.quantity ?? medicine?.stock;
  if (explicitQuantity !== undefined && explicitQuantity !== null) {
    return Number(explicitQuantity) || 0;
  }
  if (Array.isArray(medicine?.batches)) {
    return medicine.batches.reduce((sum, batch) => sum + (Number(batch?.quantity) || 0), 0);
  }
  return null;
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
  const items = getRequestItems(request);
  if (items.length > 0) {
    return items.reduce((sum, item) => sum + (Number(item?.quantity || item?.offered_quantity) || 0), 0);
  }
  return request.quantity || request.requested_quantity || 0;
};

const getRequestPaymentProofUrl = (request) =>
  request?.proof_of_payment ||
  request?.proofOfPayment ||
  request?.proof_of_payment_url ||
  request?.proofOfPaymentUrl ||
  request?.payment_proof ||
  request?.paymentProof ||
  request?.payment_proof_url ||
  request?.paymentProofUrl ||
  request?.attachment ||
  request?.attachment_url ||
  request?.attachmentUrl ||
  null;

const getRequestPaymentProofName = (request) => {
  const proof =
    request?.proof_of_payment_name ||
    request?.proofOfPaymentName ||
    request?.payment_proof_name ||
    request?.paymentProofName ||
    request?.attachment_name ||
    request?.attachmentName;

  if (proof) return proof;

  const proofUrl = getRequestPaymentProofUrl(request);
  if (typeof proofUrl === 'string') {
    return proofUrl.split('/').pop()?.split('?')[0] || 'Proof of payment';
  }

  return 'Proof of payment';
};

const isImageProof = (proofUrl) => {
  if (typeof proofUrl !== 'string') return false;
  return /\.(png|jpe?g|gif|webp|bmp|svg)(\?.*)?$/i.test(proofUrl);
};

const formatRequestPrice = (value) => {
  const amount = Number(value || 0);
  if (!Number.isFinite(amount) || amount === 0) return '-';
  return amount.toLocaleString();
};

const getRequestTotalPrice = (request) => {
  const offeredTotal = Number(request?.offeredTotalAmount ?? request?.offered_total_amount);
  if (Number.isFinite(offeredTotal) && offeredTotal > 0) return offeredTotal;

  const items = getRequestItems(request);
  if ((request?.offeredItems || request?.offered_items) && items.length > 0) {
    return items.reduce((sum, item) => {
      const quantity = Number(item?.quantity || item?.offered_quantity || 0);
      return sum + quantity * getItemUnitPrice(item);
    }, 0);
  }

  const explicitTotal = Number(request?.totalAmount ?? request?.total_amount);
  if (Number.isFinite(explicitTotal) && explicitTotal > 0) return explicitTotal;

  if (items.length > 0) {
    return items.reduce((sum, item) => {
      const quantity = Number(item?.quantity || 0);
      const unitPrice = Number(item?.unitPrice || item?.unit_price || item?.price || 0);
      return sum + quantity * unitPrice;
    }, 0);
  }

  const quantity = Number(request?.quantity || request?.requested_quantity || 0);
  const unitPrice = Number(request?.unitPrice || request?.unit_price || request?.price || 0);
  return quantity * unitPrice;
};

const getRequestPaidAmount = (request) => {
  const confirmedAmount = Number(request?.paidAmount ?? request?.paid_amount ?? request?.amountPaid ?? request?.amount_paid);
  return Number.isFinite(confirmedAmount) ? confirmedAmount : 0;
};

const getRequestDeclaredPaidAmount = (request) => {
  const declaredAmount = Number(request?.declaredPaidAmount ?? request?.declared_paid_amount ?? request?.declared_paid);
  return Number.isFinite(declaredAmount) ? declaredAmount : 0;
};

const getRequestBalancePaymentAmount = (request) =>
  Math.max(getRequestPaidAmount(request), getRequestDeclaredPaidAmount(request));

const getRequestDueAmount = (request) => {
  const explicitDue = request?.dueAmount ?? request?.due_amount ?? request?.remainingAmount ?? request?.remaining_amount;
  const balancePaymentAmount = getRequestBalancePaymentAmount(request);
  const computedDue = Math.max(0, getRequestTotalPrice(request) - balancePaymentAmount);
  if (explicitDue !== undefined && explicitDue !== null && explicitDue !== '') {
    const amount = Number(explicitDue);
    const normalizedDue = Number.isFinite(amount) ? amount : 0;
    return balancePaymentAmount > 0 ? Math.min(normalizedDue, computedDue) : normalizedDue;
  }

  return computedDue;
};

const getRequestDisplayValue = (...values) => {
  const value = values.find((item) => item !== undefined && item !== null && item !== '');
  return value || '-';
};

const formatRequestDateTime = (value) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleString();
};

const WholesaleStockRequestsPage = () => {
  const { role, user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [wholesaleInventory, setWholesaleInventory] = useState([]);
  const [inventoryError, setInventoryError] = useState('');
  const [refreshingInventory, setRefreshingInventory] = useState(false);
  const [offerItems, setOfferItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [decisionComment, setDecisionComment] = useState({});
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [approveDialogRequest, setApproveDialogRequest] = useState(null);
  const [approvingRequestId, setApprovingRequestId] = useState(null);

  const filteredRequests = useMemo(() => {
    if (statusFilter === 'ALL') return requests;
    return requests.filter(
      (item) => normalizeRetailRequestStatus(item.status) === statusFilter
    );
  }, [requests, statusFilter]);

  const formatDateAndHour = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '-';
    return date.toLocaleString();
  };

  const roleTitleMap = {
    OWNER: 'Owner Retail Requests',
    STORE_KEEPER: 'Storekeeper Retail Requests',
    PHARMACIST: 'Pharmacist Retail Requests',
    ACCOUNTANT: 'Accountant Retail Requests'
  };

  const roleDescriptionMap = {
    OWNER: 'Review wholesale stock, approve or reject retail requests, make offers, and prepare paid orders.',
    STORE_KEEPER: 'Confirm stock after owner approval and prepare paid orders for delivery.',
    PHARMACIST: 'Approve medicine safety after stock has been confirmed.',
    ACCOUNTANT: 'Confirm payment after retail has paid for an approved order.'
  };

  const loadRequests = async () => {
    setLoading(true);
    setInventoryError('');
    try {
      const [requestsResult, inventoryResult] = await Promise.allSettled([
        stockService.getAllTransferRequests(),
        ownerService.getInventory()
      ]);

      if (requestsResult.status === 'fulfilled') {
        setRequests(toArray(requestsResult.value));
      } else {
        throw requestsResult.reason;
      }

      if (inventoryResult.status === 'fulfilled') {
        setWholesaleInventory(toArray(inventoryResult.value));
      } else {
        console.error('Failed to load wholesale stock levels:', inventoryResult.reason);
        setWholesaleInventory([]);
        setInventoryError('Current wholesale stock could not be loaded. Refresh before approving or making an offer.');
      }
    } catch (error) {
      console.error('Failed to load transfer requests:', error);
      toast.error('Failed to load stock requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleApprove = async (requestId) => {
    setApprovingRequestId(requestId);
    try {
      const request = requests.find((item) => item.id === requestId);
      const actionConfig = getRetailRequestActions(role, normalizeRetailRequestStatus(request?.status));

      if (!actionConfig?.approveAction) {
        toast.error('No approval action is available for this request status.');
        return;
      }
      if (!hasPermission(user, getRetailRequestActionPermission(actionConfig.approveAction))) return;

      const enteredNote = (decisionComment[requestId] || '').trim();
      let action = actionConfig.approveAction;
      let defaultActionNote = actionConfig.approveDefaultNote;
      let offerPayload = {};

      if (role === 'OWNER' && normalizeRetailRequestStatus(request?.status) === 'PENDING') {
        if (inventoryError) {
          toast.error(inventoryError);
          return;
        }
        const requestedItems = getRequestItems(request);
        if (requestedItems.length === 0) {
          throw new Error('This request has no medicine items to approve.');
        }
        const normalizedOffer = offerItems.map((offer, index) => {
          const requestItem = requestedItems[index];
          const quantity = Number(offer.quantity);
          const unitPrice = Number(offer.unitPrice);
          const requestedQuantity = Number(requestItem?.quantity || requestItem?.requested_quantity || 0);
          const requestedPrice = getItemUnitPrice(requestItem);
          const medicineId = getItemMedicineId(requestItem);

          if (!Number.isFinite(quantity) || quantity < 1 || quantity > requestedQuantity) {
            throw new Error(`Offer quantity for ${requestItem?.medicineName || requestItem?.medicine_name || 'a medicine'} must be between 1 and ${requestedQuantity}.`);
          }
          if (!Number.isFinite(unitPrice) || unitPrice < 0 || unitPrice > requestedPrice) {
            throw new Error(`Offer price cannot exceed the requested unit price.`);
          }

          const inventoryItem = wholesaleInventory.find(
            (medicine) => String(medicine.id ?? medicine.medicineId ?? medicine.medicine_id) === String(medicineId)
          );
          const availableQuantity = inventoryItem ? getInventoryQuantity(inventoryItem) : null;
          if (availableQuantity === null) {
            throw new Error(`Current stock is unavailable for ${requestItem?.medicineName || requestItem?.medicine_name || 'a requested medicine'}.`);
          }
          if (quantity > availableQuantity) {
            throw new Error(`Offer quantity for ${requestItem?.medicineName || requestItem?.medicine_name || 'a medicine'} exceeds available stock (${availableQuantity}).`);
          }

          return {
            ...requestItem,
            medicineId,
            medicine_id: medicineId,
            requestedQuantity,
            requested_quantity: requestedQuantity,
            quantity,
            unitPrice,
            unit_price: unitPrice,
            subtotal: quantity * unitPrice,
          };
        });

        const hasChangedTerms = normalizedOffer.some((item, index) => {
          const original = requestedItems[index];
          return item.quantity !== Number(original?.quantity || original?.requested_quantity || 0) ||
            item.unitPrice !== getItemUnitPrice(original);
        });

        if (hasChangedTerms) {
          action = 'OWNER_COUNTER_OFFER';
          defaultActionNote = 'Owner proposed adjusted quantity and/or price.';
        }
        const offeredTotalAmount = normalizedOffer.reduce((sum, item) => sum + item.subtotal, 0);
        offerPayload = {
          items: normalizedOffer,
          offeredItems: normalizedOffer,
          offered_items: normalizedOffer,
          offeredTotalAmount,
          offered_total_amount: offeredTotalAmount,
          totalAmount: offeredTotalAmount,
          total_amount: offeredTotalAmount,
        };
      }

      const note = enteredNote || defaultActionNote;
      await stockService.approveTransferRequest(requestId, {
        action,
        note,
        ...offerPayload
      });
      toast.success(action === 'OWNER_COUNTER_OFFER' ? 'Offer sent to retail for confirmation.' : 'Request updated successfully.');
      setApproveDialogRequest(null);
      await loadRequests();
    } catch (error) {
      console.error('Failed to approve request:', error);
      toast.error(error?.response?.data?.error || error.message || 'Failed to approve request');
    } finally {
      setApprovingRequestId(null);
    }
  };

  const handleReject = async (requestId) => {
    try {
      const request = requests.find((item) => item.id === requestId);
      const actionConfig = getRetailRequestActions(role, normalizeRetailRequestStatus(request?.status));

      if (!actionConfig?.rejectAction) {
        toast.error('No rejection action is available for this request status.');
        return;
      }
      if (!hasPermission(user, getRetailRequestActionPermission(actionConfig.rejectAction))) return;

      const note = (decisionComment[requestId] || '').trim() || actionConfig.rejectDefaultNote;
      if (!note.trim()) {
        toast.error('Add a rejection reason');
        return;
      }
      await stockService.rejectTransferRequest(requestId, {
        action: actionConfig.rejectAction,
        note
      });
      toast.success('Request rejected');
      await loadRequests();
    } catch (error) {
      console.error('Failed to reject request:', error);
      toast.error(error?.response?.data?.error || 'Failed to reject request');
    }
  };

  const openApproveDialog = async (request) => {
    const actionConfig = getRetailRequestActions(role, normalizeRetailRequestStatus(request.status));
    if (!hasPermission(user, getRetailRequestActionPermission(actionConfig?.approveAction))) return;

    setApproveDialogRequest(request);
    setOfferItems(getRequestItems(request).map((item) => ({
      quantity: Number(item?.quantity || item?.requested_quantity || 0),
      unitPrice: getItemUnitPrice(item),
    })));
    if (role === 'OWNER' && normalizeRetailRequestStatus(request.status) === 'PENDING') {
      setRefreshingInventory(true);
      setInventoryError('');
      try {
        const inventory = await ownerService.getInventory();
        setWholesaleInventory(toArray(inventory));
      } catch (error) {
        console.error('Failed to refresh wholesale stock before review:', error);
        setWholesaleInventory([]);
        setInventoryError('Current wholesale stock could not be loaded. Refresh before approving or making an offer.');
      } finally {
        setRefreshingInventory(false);
      }
    }
  };

  const updateOfferItem = (index, field, value) => {
    setOfferItems((current) => current.map((item, itemIndex) =>
      itemIndex === index ? { ...item, [field]: value } : item
    ));
  };

  const getAvailableStock = (item) => {
    const medicineId = getItemMedicineId(item);
    const inventoryItem = wholesaleInventory.find(
      (medicine) => String(medicine.id ?? medicine.medicineId ?? medicine.medicine_id) === String(medicineId)
    );
    return inventoryItem ? getInventoryQuantity(inventoryItem) : null;
  };

  const ownerOfferReview = role === 'OWNER' &&
    normalizeRetailRequestStatus(approveDialogRequest?.status) === 'PENDING';
  const hasUnavailableStock = ownerOfferReview &&
    getRequestItems(approveDialogRequest).some((item) => getAvailableStock(item) === null);
  const ownerAction = approveDialogRequest
    ? getRetailRequestActions(role, normalizeRetailRequestStatus(approveDialogRequest.status))
    : null;
  const offerHasChanged = getRequestItems(approveDialogRequest || {}).some((item, index) =>
    Number(offerItems[index]?.quantity) !== Number(item?.quantity || item?.requested_quantity || 0) ||
    Number(offerItems[index]?.unitPrice) !== getItemUnitPrice(item)
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">{roleTitleMap[role] || 'Retail Requests'}</h1>
            <p className="text-muted-foreground">
              {roleDescriptionMap[role] || 'Review and process retail medicine orders through the wholesale workflow.'}
            </p>
          </div>
          <Button variant="outline" onClick={loadRequests} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
            <CardDescription>Filter requests by workflow status.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button
              variant={statusFilter === 'ALL' ? 'default' : 'outline'}
              onClick={() => setStatusFilter('ALL')}
            >
              All
            </Button>
            {RETAIL_REQUEST_STATUSES.map((status) => {
              const meta = getRetailRequestStatusMeta(status);
              return (
                <Button
                  key={status}
                  variant={statusFilter === status ? 'default' : 'outline'}
                  onClick={() => setStatusFilter(status)}
                >
                  {meta.label}
                </Button>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Stock Transfer Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Request Date</TableHead>
                    <TableHead>Medicine</TableHead>
                    <TableHead>Qty</TableHead>
                    <TableHead>Requested By</TableHead>
                    <TableHead>Source Department</TableHead>
                    <TableHead>Target</TableHead>
                    <TableHead>Status</TableHead>
                     <TableHead>Approved Date</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequests.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center text-muted-foreground">
                        No requests found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredRequests.map((request) => {
                      const requestStatus = normalizeRetailRequestStatus(request.status);
                      const statusMeta = getRetailRequestStatusMeta(requestStatus);
                      const actionConfig = getRetailRequestActions(role, requestStatus);
                      const canApprove = hasPermission(user, getRetailRequestActionPermission(actionConfig?.approveAction));
                      const canReject = hasPermission(user, getRetailRequestActionPermission(actionConfig?.rejectAction));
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
                          <TableCell>{getRequestTotalQuantity(request)}</TableCell>
                          <TableCell>
                            {request.requestedByName ||
                              request.requested_by_name ||
                              request.requestedBy ||
                              request.requested_by ||
                              '-'}
                          </TableCell>
                          <TableCell>{request.sourceDepartment || request.source_department || 'RETAIL'}</TableCell>
                          <TableCell>{request.targetDepartment || request.target_department || 'WHOLESALE'}</TableCell>
                          <TableCell>
                            <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                          </TableCell>
                                 <TableCell>
                            {request.decidedAt 
                              ? formatDateAndHour(request.decidedAt)
                              : '-'}
                          </TableCell>
                   
                          <TableCell className="text-right">
                            {actionConfig && (canApprove || canReject) ? (
                              <div className="flex justify-end gap-2">
                                {canApprove && (
                                  <Button size="sm" onClick={() => openApproveDialog(request)}>
                                    {actionConfig.approveLabel}
                                  </Button>
                                )}
                                {canReject && actionConfig.rejectLabel && (
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => handleReject(request.id)}
                                  >
                                    {actionConfig.rejectLabel}
                                  </Button>
                                )}
                              </div>
                            ) : (
                              '-'
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

<Dialog
  open={Boolean(approveDialogRequest)}
  onOpenChange={(open) => {
    if (!open && !approvingRequestId) {
      setApproveDialogRequest(null);
    }
  }}
>
  <DialogContent className="sm:max-w-7xl max-h-[90vh] flex flex-col p-0">
    <DialogHeader className="px-6 pt-6 pb-4 border-b flex-shrink-0">
      <DialogTitle>
        {ownerOfferReview
          ? 'Review Retail Request'
          : normalizeRetailRequestStatus(approveDialogRequest?.status) === 'PAYMENT_CONFIRMED' && role === 'OWNER'
            ? 'Prepare Paid Order'
            : 'Confirm Request Action'}
      </DialogTitle>
    </DialogHeader>
    
    <div className="flex-1 overflow-y-auto px-6 py-4">
      {approveDialogRequest && ownerAction && hasPermission(user, getRetailRequestActionPermission(ownerAction.approveAction)) && (
        <div className="space-y-4">
          <div className="rounded-lg border bg-muted/30 p-4 space-y-2">
            <div className="flex justify-between gap-4 text-sm flex-wrap">
              <span className="text-muted-foreground">Request ID</span>
              <span className="font-medium text-right">
                {approveDialogRequest.id?.slice(0, 8) || '-'}
              </span>
            </div>
            <div className="flex justify-between gap-4 text-sm flex-wrap">
              <span className="text-muted-foreground">Requested By</span>
              <span className="font-medium text-right">
                {getRequestDisplayValue(
                  approveDialogRequest.requestedByName,
                  approveDialogRequest.requested_by_name,
                  approveDialogRequest.requestedBy,
                  approveDialogRequest.requested_by
                )}
              </span>
            </div>
            <div className="flex justify-between gap-4 text-sm flex-wrap">
              <span className="text-muted-foreground">Total Quantity</span>
              <span className="font-medium">
                {getRequestTotalQuantity(approveDialogRequest)} units
              </span>
            </div>
            <div className="flex justify-between gap-4 text-sm flex-wrap">
              <span className="text-muted-foreground">Total Price</span>
              <span className="font-medium text-right">
                {formatCurrency(getRequestTotalPrice(approveDialogRequest))}
              </span>
            </div>
            <div className="flex justify-between gap-4 text-sm flex-wrap">
              <span className="text-muted-foreground">Declared amount</span>
              <span className="font-medium text-right text-blue-600">
                {formatCurrency(getRequestDeclaredPaidAmount(approveDialogRequest))}
              </span>
            </div>
            <div className="flex justify-between gap-4 text-sm flex-wrap">
              <span className="text-muted-foreground">Paid amount</span>
              <span className="font-medium text-right text-green-600">
                {formatCurrency(getRequestPaidAmount(approveDialogRequest))}
              </span>
            </div>
            <div className="flex justify-between gap-4 text-sm flex-wrap">
              <span className="text-muted-foreground">Due amount</span>
              <span className="font-medium text-right text-amber-600">
                {formatCurrency(getRequestDueAmount(approveDialogRequest))}
              </span>
            </div>
              <div className="flex justify-between gap-4 text-sm flex-wrap">
              <span className="text-muted-foreground">Last ApprovedBy</span>
              <span className="font-medium text-right text-amber-600">
                {getRequestDisplayValue(
                  approveDialogRequest.decidedByName,
                  approveDialogRequest.decided_by_name,
                  approveDialogRequest.decidedBy,
                  approveDialogRequest.decided_by
                )}
              </span>
            </div>
                  <div className="flex justify-between gap-4 text-sm flex-wrap">
              <span className="text-muted-foreground">Total Stock </span>
              <span className="font-bold text-right text-green-600">
                {getRequestItems(approveDialogRequest).reduce((sum, item) => {
                  const availableStock = getAvailableStock(item);
                  return sum + (availableStock !== null ? availableStock : 0);
                }, 0)}
              </span>
            </div>
                 <div className="flex justify-between gap-4 text-sm flex-wrap">
              <span className="text-muted-foreground">Approved At</span>
              <span className="font-medium text-right text-amber-600">
                {
                 new Date(approveDialogRequest.decidedAt).toLocaleDateString()
                }
              </span>
            </div>
            <div className="flex justify-between gap-4 text-sm flex-wrap">
              <span className="text-muted-foreground">Status</span>
              <Badge variant={getRetailRequestStatusMeta(normalizeRetailRequestStatus(approveDialogRequest.status)).variant}>
                {getRetailRequestStatusMeta(normalizeRetailRequestStatus(approveDialogRequest.status)).label}
              </Badge>
            </div>
          </div>

          {ownerOfferReview && inventoryError && (
            <div role="alert" className="rounded-md border border-destructive/50 bg-destructive/5 p-3 text-sm text-destructive">
              {inventoryError}
            </div>
          )}
          {ownerOfferReview && !refreshingInventory && !inventoryError && hasUnavailableStock && (
            <div role="alert" className="rounded-md border border-destructive/50 bg-destructive/5 p-3 text-sm text-destructive">
              Stock information is unavailable for one or more requested medicines. Do not approve until the inventory is refreshed.
            </div>
          )}
          {ownerOfferReview && refreshingInventory && (
            <p className="text-sm text-muted-foreground">Refreshing current wholesale stock levels…</p>
          )}

          {/* Medicines Table - Always visible for all statuses */}
          <div className="space-y-3 rounded-lg border p-4">
            <div>
              <h3 className="text-sm font-semibold">Requested Medicines</h3>
              <p className="text-xs text-muted-foreground">
                Review all medicines and their quantities before approval
              </p>
            </div>

            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>#</TableHead>
                    <TableHead>Medicine Name</TableHead>
                    <TableHead>Generic Name</TableHead>
                    <TableHead>Batch Number</TableHead>
                    <TableHead className="text-center">Requested Qty</TableHead>
                    {ownerOfferReview ? (
                      <>
                        <TableHead className="text-center">In Stock</TableHead>
                        <TableHead className="text-center">Offer Qty</TableHead>
                        <TableHead className="text-right">Requested Unit Price</TableHead>
                        <TableHead className="text-right">Offer Unit Price</TableHead>
                        <TableHead className="text-right">Offer Total</TableHead>
                      </>
                    ) : (
                      <>
                        <TableHead>Unit</TableHead>
                        <TableHead className="text-right">Unit Price</TableHead>
                        <TableHead className="text-right">Total Price</TableHead>
                      </>
                    )}
                    <TableHead>Expiry Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {getRequestItems(approveDialogRequest).length > 0 ? (
                    getRequestItems(approveDialogRequest).map((item, index) => {
                      const quantity = Number(item?.quantity || 0);
                      const unitPrice = Number(item?.unitPrice || item?.unit_price || item?.price || 0);
                      const totalPrice = quantity * unitPrice;
                      
                      return (
                        <TableRow key={item?.id || item?.medicineId || item?.medicine_id || index}>
                          <TableCell className="font-medium">{index + 1}</TableCell>
                          <TableCell className="font-medium">
                            {getRequestDisplayValue(
                              item?.medicineName,
                              item?.medicine_name,
                              item?.brand_name,
                              item?.brandName
                            )}
                          </TableCell>
                          <TableCell>
                            {getRequestDisplayValue(item?.genericName, item?.generic_name)}
                          </TableCell>
                          <TableCell>
                            {getRequestDisplayValue(item?.batchNumber, item?.batch_number)}
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant="secondary" className="font-mono">
                              {quantity}
                            </Badge>
                          </TableCell>
                          {ownerOfferReview ? (
                            <>
                              <TableCell className="text-center font-medium">
                                {getAvailableStock(item) === null ? 'Unavailable' : getAvailableStock(item)}
                              </TableCell>
                              <TableCell>
                                <Input
                                  aria-label={`Offer quantity for ${item?.medicineName || item?.medicine_name || 'medicine'}`}
                                  type="number"
                                  min="1"
                                  max={Math.min(quantity, getAvailableStock(item) ?? quantity)}
                                  value={offerItems[index]?.quantity ?? quantity}
                                  onChange={(event) => updateOfferItem(index, 'quantity', event.target.value)}
                                  className="w-24"
                                />
                              </TableCell>
                              <TableCell className="text-right">{formatCurrency(unitPrice)}</TableCell>
                              <TableCell>
                                <Input
                                  aria-label={`Offer unit price for ${item?.medicineName || item?.medicine_name || 'medicine'}`}
                                  type="number"
                                  min="0"
                                  max={unitPrice}
                                  step="0.01"
                                  value={offerItems[index]?.unitPrice ?? unitPrice}
                                  onChange={(event) => updateOfferItem(index, 'unitPrice', event.target.value)}
                                  className="w-28 text-right"
                                />
                              </TableCell>
                              <TableCell className="text-right font-medium">
                                {formatCurrency(
                                  Number(offerItems[index]?.quantity ?? quantity) *
                                  Number(offerItems[index]?.unitPrice ?? unitPrice)
                                )}
                              </TableCell>
                            </>
                          ) : (
                            <>
                              <TableCell>{getRequestDisplayValue(item?.unit)}</TableCell>
                              <TableCell className="text-right">{formatCurrency(unitPrice)}</TableCell>
                              <TableCell className="text-right font-medium">{formatCurrency(totalPrice)}</TableCell>
                            </>
                          )}
                          <TableCell>
                            {item?.expiryDate || item?.expiry_date
                              ? new Date(item?.expiryDate || item?.expiry_date).toLocaleDateString()
                              : '-'}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell colSpan={ownerOfferReview ? 11 : 9} className="text-center text-muted-foreground py-8">
                        No medicine items were attached to this request.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
                {getRequestItems(approveDialogRequest).length > 0 && (
                  <tfoot className="bg-muted/50">
                    <TableRow>
                      <TableCell colSpan={4} className="text-right font-semibold">
                        Total
                      </TableCell>
                      <TableCell className="text-center font-semibold">
                        <Badge variant="default" className="font-mono">
                          {getRequestTotalQuantity(approveDialogRequest)}
                        </Badge>
                      </TableCell>
                      {ownerOfferReview ? (
                        <>
                          <TableCell></TableCell>
                          <TableCell className="text-center font-semibold">
                            {offerItems.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)}
                          </TableCell>
                          <TableCell></TableCell>
                          <TableCell></TableCell>
                          <TableCell className="text-right font-semibold">
                            {formatCurrency(offerItems.reduce(
                              (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
                              0
                            ))}
                          </TableCell>
                        </>
                      ) : (
                        <>
                          <TableCell></TableCell>
                          <TableCell></TableCell>
                          <TableCell className="text-right font-semibold">
                            {formatCurrency(getRequestTotalPrice(approveDialogRequest))}
                          </TableCell>
                        </>
                      )}
                      <TableCell></TableCell>
                    </TableRow>
                  </tfoot>
                )}
              </Table>
            </div>
          </div>

          {normalizeRetailRequestStatus(approveDialogRequest.status) === 'PENDING' && role === 'OWNER' && (
            <div className="space-y-3 rounded-lg border p-4">
              <div>
                <h3 className="text-sm font-semibold">Owner Review</h3>
                <p className="text-xs text-muted-foreground">
                  Review requested quantities against available stock. Reduce quantity or unit price to send an offer; retail must accept it before payment.
                </p>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-md border bg-muted/20 p-3 space-y-2 text-sm">
                  <div className="flex justify-between gap-3 flex-wrap">
                    <span className="text-muted-foreground">Retail Name</span>
                    <span className="font-medium text-right">
                      {getRequestDisplayValue(approveDialogRequest.requestedByName)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3 flex-wrap">
                    <span className="text-muted-foreground">Wholesale Tenant</span>
                    <span className="font-medium text-right">
                      {getRequestDisplayValue(
                        approveDialogRequest.wholesaleTenantName,
                        approveDialogRequest.wholesale_tenant_name
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3 flex-wrap">
                    <span className="text-muted-foreground">Created At</span>
                    <span className="font-medium text-right">
                      {formatRequestDateTime(
                        approveDialogRequest.createdAt || approveDialogRequest.created_at
                      )}
                    </span>
                  </div>
                </div>

                <div className="rounded-md border bg-muted/20 p-3 space-y-2 text-sm">
                  <div className="flex justify-between gap-3 flex-wrap">
                    <span className="text-muted-foreground">Decision By</span>
                    <span className="font-medium text-right">
                      {getRequestDisplayValue(
                        approveDialogRequest.decidedByName,
                        approveDialogRequest.decided_by_name,
                        approveDialogRequest.decidedBy,
                        approveDialogRequest.decided_by
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3 flex-wrap">
                    <span className="text-muted-foreground">Decision Time</span>
                    <span className="font-medium text-right">
                      {formatRequestDateTime(
                        approveDialogRequest.decidedAt || approveDialogRequest.decided_at
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3 flex-wrap">
                    <span className="text-muted-foreground">Owner Note</span>
                    <span className="font-medium text-right">
                      {getRequestDisplayValue(
                        approveDialogRequest.decisionNote,
                        approveDialogRequest.decision_note
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {normalizeRetailRequestStatus(approveDialogRequest.status) === 'PAID_PENDING_CONFIRMATION' && (
            <div className="space-y-4 rounded-xl border bg-white p-5 shadow-sm">
              <div className="flex items-start gap-3 pb-2 border-b flex-wrap">
                <div className="rounded-full bg-amber-50 p-2">
                  <MessageCircle className="h-4 w-4 text-amber-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-gray-900">Payment Confirmation Required</h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Review the payment details and proof before confirming this request
                  </p>
                </div>
              </div>

              <div className="space-y-1.5 bg-gray-50 rounded-lg p-3">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-medium text-gray-700 uppercase tracking-wide">Payment Message</span>
                  <span className="inline-flex items-center rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-medium text-blue-700">
                    From Customer
                  </span>
                </div>
                <p className="text-sm text-gray-900 leading-relaxed break-words">
                  {getRequestDisplayValue(approveDialogRequest.note, approveDialogRequest.decisionNote, approveDialogRequest.comment) || "No payment message provided"}
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-baseline justify-between flex-wrap gap-2">
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900">Payment Proof</h4>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Verify the uploaded proof matches the transaction
                    </p>
                  </div>
                  {getRequestPaymentProofUrl(approveDialogRequest) && (
                    <Badge variant="secondary" className="text-[10px]">
                      Attachment
                    </Badge>
                  )}
                </div>

                {getRequestPaymentProofUrl(approveDialogRequest) ? (
                  <div className="space-y-3">
                    <div className="overflow-hidden rounded-lg border bg-gray-50">
                      {isImageProof(getRequestPaymentProofUrl(approveDialogRequest)) ? (
                        <button
                          type="button"
                          className="relative group w-full cursor-pointer"
                          onClick={() => window.open(getRequestPaymentProofUrl(approveDialogRequest), '_blank', 'noopener,noreferrer')}
                        >
                          <img
                            src={getRequestPaymentProofUrl(approveDialogRequest)}
                            alt="Payment proof preview"
                            className="max-h-[320px] w-full object-contain bg-gray-100"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <span className="text-white text-sm font-medium bg-black/60 px-3 py-1.5 rounded-md">
                              Click to enlarge
                            </span>
                          </div>
                        </button>
                      ) : (
                        <div className="flex flex-col items-center justify-center gap-2 py-12 px-4">
                          <FileText className="h-10 w-10 text-gray-400" />
                          <p className="text-sm text-gray-500">Preview not available for this file type</p>
                          <Button
                            type="button"
                            variant="link"
                            size="sm"
                            onClick={() => window.open(getRequestPaymentProofUrl(approveDialogRequest), '_blank', 'noopener,noreferrer')}
                          >
                            Open in new tab →
                          </Button>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between rounded-lg border bg-white p-3 flex-wrap gap-3">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="rounded-md bg-gray-100 p-2 flex-shrink-0">
                          <Paperclip className="h-4 w-4 text-gray-500" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {getRequestPaymentProofName(approveDialogRequest)}
                          </p>
                          <p className="text-xs text-gray-500">
                            Click to review the original file
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(getRequestPaymentProofUrl(approveDialogRequest), '_blank', 'noopener,noreferrer')}
                        className="flex-shrink-0"
                      >
                        Open File
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-gray-50 py-8 px-4">
                    <AlertCircle className="h-8 w-8 text-gray-400" />
                    <div className="text-center">
                      <p className="text-sm font-medium text-gray-700">No proof of payment uploaded</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        The customer hasn't provided any proof for this transaction
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-md bg-blue-50 p-3">
                <div className="flex gap-2 text-xs text-blue-800">
                  <CheckCircle className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                  <span>After reviewing, confirm the payment has been received to proceed with the request.</span>
                </div>
              </div>
            </div>
          )}

          <p className="text-sm text-muted-foreground">
            This will submit the configured workflow action for this role and move the request to the next backend-managed step.
          </p>
        </div>
      )}
    </div>

    <div className="px-6 py-4 border-t flex justify-end gap-2 flex-shrink-0 bg-background">
      <Button
        variant="outline"
        disabled={Boolean(approvingRequestId)}
        onClick={() => setApproveDialogRequest(null)}
      >
        Cancel
      </Button>
      {approveDialogRequest && (
        <Button
          disabled={Boolean(approvingRequestId) || refreshingInventory || Boolean(ownerOfferReview && (inventoryError || hasUnavailableStock))}
          onClick={() => handleApprove(approveDialogRequest.id)}
        >
          {refreshingInventory
            ? 'Checking Stock...'
            : approvingRequestId === approveDialogRequest.id
            ? 'Submitting...'
            : ownerOfferReview
              ? (offerHasChanged ? 'Send Offer' : 'Approve Request')
              : ownerAction?.approveLabel || 'Submit Action'}
        </Button>
      )}
    </div>
  </DialogContent>
</Dialog>
      </div>
    </DashboardLayout>
  );
};

export default WholesaleStockRequestsPage;
