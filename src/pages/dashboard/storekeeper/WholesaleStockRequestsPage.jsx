import { useEffect, useMemo, useState } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../../components/ui/dialog';
import { RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { stockService } from '../../../services/stock.service';
import { useAuth } from '../../../hooks/useAuth';
import {
  RETAIL_REQUEST_STATUSES,
  getRetailRequestActions,
  getRetailRequestStatusMeta,
  normalizeRetailRequestStatus
} from '../../../utils/retailRequestWorkflow';

const toArray = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.results)) return payload.data.results;
  return [];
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

const WholesaleStockRequestsPage = () => {
  const { role } = useAuth();
  const [requests, setRequests] = useState([]);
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

  const roleTitleMap = {
    OWNER: 'Owner Retail Requests',
    STORE_KEEPER: 'Storekeeper Retail Requests',
    PHARMACIST: 'Pharmacist Retail Requests',
    ACCOUNTANT: 'Accountant Retail Requests'
  };

  const roleDescriptionMap = {
    OWNER: 'Approve or reject new retail medicine orders before stock handling begins.',
    STORE_KEEPER: 'Confirm stock after owner approval and prepare paid orders for delivery.',
    PHARMACIST: 'Approve medicine safety after stock has been confirmed.',
    ACCOUNTANT: 'Confirm payment after retail has paid for an approved order.'
  };

  const loadRequests = async () => {
    setLoading(true);
    try {
      const response = await stockService.getAllTransferRequests();
      setRequests(toArray(response));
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
      const comment = decisionComment[requestId] || '';
      await stockService.approveTransferRequest(requestId, { comment });
      toast.success('Request updated successfully.');
      setApproveDialogRequest(null);
      await loadRequests();
    } catch (error) {
      console.error('Failed to approve request:', error);
      toast.error(error?.response?.data?.error || 'Failed to approve request');
    } finally {
      setApprovingRequestId(null);
    }
  };

  const handleReject = async (requestId) => {
    try {
      const comment = decisionComment[requestId] || '';
      if (!comment.trim()) {
        toast.error('Add a rejection reason');
        return;
      }
      await stockService.rejectTransferRequest(requestId, { comment });
      toast.success('Request rejected');
      await loadRequests();
    } catch (error) {
      console.error('Failed to reject request:', error);
      toast.error(error?.response?.data?.error || 'Failed to reject request');
    }
  };

  const openApproveDialog = (request) => {
    setApproveDialogRequest(request);
  };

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
                    <TableHead>Date</TableHead>
                    <TableHead>Medicine</TableHead>
                    <TableHead>Qty</TableHead>
                    <TableHead>Requested By</TableHead>
                    <TableHead>Source Department</TableHead>
                    <TableHead>Target</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Comment</TableHead>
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
                      const items = getRequestItems(request);
                      return (
                        <TableRow key={request.id}>
                          <TableCell>
                            {request.createdAt || request.created_at
                              ? new Date(request.createdAt || request.created_at).toLocaleDateString()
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
                          <TableCell className="max-w-[260px]">
                            {actionConfig ? (
                              <div className="space-y-2">
                             <span className=''>No Comment found</span>
                              </div>
                            ) : (
                              request.decisionNote || request.decision_note || request.note || request.notes || request.comment || '-'
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            {actionConfig ? (
                              <div className="flex justify-end gap-2">
                                <Button size="sm" onClick={() => openApproveDialog(request)}>
                                  {actionConfig.approveLabel}
                                </Button>
                                {actionConfig.rejectLabel && (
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
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Confirm Approval</DialogTitle>
            </DialogHeader>
            {approveDialogRequest && (
              <div className="space-y-4">
                <div className="rounded-lg border bg-muted/30 p-4 space-y-2">
                  <div className="flex justify-between gap-4 text-sm">
                    <span className="text-muted-foreground">Medicine</span>
                    <span className="font-medium text-right">
                      {getRequestMedicineSummary(approveDialogRequest)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 text-sm">
                    <span className="text-muted-foreground">Quantity</span>
                    <span className="font-medium">
                      {getRequestTotalQuantity(approveDialogRequest)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 text-sm">
                    <span className="text-muted-foreground">Requested By</span>
                    <span className="font-medium text-right">
                      {approveDialogRequest.requestedByName ||
                        approveDialogRequest.requested_by_name ||
                        approveDialogRequest.requestedBy ||
                        approveDialogRequest.requested_by ||
                        '-'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 text-sm">
                    <span className="text-muted-foreground">Status</span>
                    <Badge variant={getRetailRequestStatusMeta(normalizeRetailRequestStatus(approveDialogRequest.status)).variant}>
                      {getRetailRequestStatusMeta(normalizeRetailRequestStatus(approveDialogRequest.status)).label}
                    </Badge>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground">
                  This will move the request to the next workflow step. Please confirm you want to approve it.
                </p>

                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    disabled={Boolean(approvingRequestId)}
                    onClick={() => setApproveDialogRequest(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    disabled={Boolean(approvingRequestId)}
                    onClick={() => handleApprove(approveDialogRequest.id)}
                  >
                    {approvingRequestId === approveDialogRequest.id ? 'Confirming...' : 'Confirm Approval'}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default WholesaleStockRequestsPage;
