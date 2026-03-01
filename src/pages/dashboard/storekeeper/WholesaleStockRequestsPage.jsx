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

const toArray = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.results)) return payload.data.results;
  return [];
};

const getStatusVariant = (status) => {
  const normalized = String(status || '').toUpperCase();
  if (normalized === 'APPROVED') return 'default';
  if (normalized === 'REJECTED') return 'destructive';
  return 'secondary';
};

const WholesaleStockRequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [decisionComment, setDecisionComment] = useState({});
  const [statusFilter, setStatusFilter] = useState('PENDING');

  const filteredRequests = useMemo(() => {
    if (statusFilter === 'ALL') return requests;
    return requests.filter(
      (item) => String(item.status || 'PENDING').toUpperCase() === statusFilter
    );
  }, [requests, statusFilter]);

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
      toast.success('Request approved. Stock moved from wholesale to retail.');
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
            <h1 className="text-3xl font-bold">Wholesale Stock Requests</h1>
            <p className="text-muted-foreground">
              Approving a request deducts wholesale stock and adds it to retail automatically.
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
            <CardDescription>View all requests or focus on pending approvals.</CardDescription>
          </CardHeader>
          <CardContent className="flex gap-2">
            <Button
              variant={statusFilter === 'PENDING' ? 'default' : 'outline'}
              onClick={() => setStatusFilter('PENDING')}
            >
              Pending
            </Button>
            <Button
              variant={statusFilter === 'APPROVED' ? 'default' : 'outline'}
              onClick={() => setStatusFilter('APPROVED')}
            >
              Approved
            </Button>
            <Button
              variant={statusFilter === 'REJECTED' ? 'default' : 'outline'}
              onClick={() => setStatusFilter('REJECTED')}
            >
              Rejected
            </Button>
            <Button
              variant={statusFilter === 'ALL' ? 'default' : 'outline'}
              onClick={() => setStatusFilter('ALL')}
            >
              All
            </Button>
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
                    <TableHead>Source</TableHead>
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
                      const requestStatus = String(request.status || 'PENDING').toUpperCase();
                      const isPending = requestStatus === 'PENDING';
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
                            <Badge variant={getStatusVariant(requestStatus)}>{requestStatus}</Badge>
                          </TableCell>
                          <TableCell className="max-w-[260px]">
                            {isPending ? (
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
                            {isPending ? (
                              <div className="flex justify-end gap-2">
                                <Button size="sm" onClick={() => handleApprove(request.id)}>
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handleReject(request.id)}
                                >
                                  Reject
                                </Button>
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
