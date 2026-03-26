import { useEffect, useMemo, useState } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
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

const WholesaleStockRequestsPage = () => {
  const { role } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [decisionComment, setDecisionComment] = useState({});
  const [statusFilter, setStatusFilter] = useState('ALL');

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
    try {
      const comment = decisionComment[requestId] || '';
      await stockService.approveTransferRequest(requestId, { comment });
      toast.success('Request updated successfully.');
      await loadRequests();
    } catch (error) {
      console.error('Failed to approve request:', error);
      toast.error(error?.response?.data?.error || 'Failed to approve request');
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
                      return (
                        <TableRow key={request.id}>
                          <TableCell>
                            {request.createdAt || request.created_at
                              ? new Date(request.createdAt || request.created_at).toLocaleDateString()
                              : '-'}
                          </TableCell>
                          <TableCell className="font-medium">
                            {request.medicine?.brand_name ||
                              request.medicine?.name ||
                              request.medicineName ||
                              request.medicine_name ||
                              `Medicine #${request.medicineId || request.medicine_id || '-'}`}
                          </TableCell>
                          <TableCell>{request.quantity || request.requested_quantity || 0}</TableCell>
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
                                <Label className="text-xs">Decision comment</Label>
                                <Input
                                  value={decisionComment[request.id] || ''}
                                  onChange={(event) =>
                                    setDecisionComment((prev) => ({
                                      ...prev,
                                      [request.id]: event.target.value
                                    }))
                                  }
                                  placeholder="Optional for approve, required for reject"
                                />
                              </div>
                            ) : (
                              request.comment || request.notes || '-'
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            {actionConfig ? (
                              <div className="flex justify-end gap-2">
                                <Button size="sm" onClick={() => handleApprove(request.id)}>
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
      </div>
    </DashboardLayout>
  );
};

export default WholesaleStockRequestsPage;
