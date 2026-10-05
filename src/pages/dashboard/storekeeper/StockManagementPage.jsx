import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowRightLeft, Boxes, ClipboardList, PackagePlus, RefreshCw, SlidersHorizontal } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { useAuth } from '../../../hooks/useAuth';
import { stockService } from '../../../services/stock.service';
import { storekeeperService } from '../../../services/storekeeper.service';
import { formatCurrency } from '../../../utils/currency';
import { getBatchExpiryStatus, getBatchQuantity, getMedicineBatches, sortBatchesByFefo } from '../../../utils/inventoryBatches';
import { hasPermission } from '../../../utils/permissions';

const unwrapList = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.data?.results)) return payload.data.results;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
};

const batchName = (batch) => batch?.batch_number || batch?.batchNumber || 'Batch';
const dateValue = (batch) => batch?.expiry_date || batch?.expiryDate || '';
const medicineName = (medicine) => medicine?.brand_name || medicine?.brandName || medicine?.name || 'Medicine';

const initialReceive = {
  batchNumber: '',
  quantity: '',
  purchasePrice: '',
  sellingPrice: '',
  manufactureDate: '',
  expiryDate: '',
  supplierName: '',
};

export const StockManagementPage = () => {
  const { user, tenantId } = useAuth();
  const [searchParams] = useSearchParams();
  const [medicines, setMedicines] = useState([]);
  const [selectedMedicineId, setSelectedMedicineId] = useState(searchParams.get('medicine') || '');
  const [selectedBatchId, setSelectedBatchId] = useState(searchParams.get('batch') || '');
  const [activeAction, setActiveAction] = useState('receive');
  const [receiveForm, setReceiveForm] = useState(initialReceive);
  const [adjustment, setAdjustment] = useState({ quantity: '', reason: '' });
  const [transfer, setTransfer] = useState({ quantity: '', destination: '', reference: '' });
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [movementLoading, setMovementLoading] = useState(false);

  const selectedMedicine = useMemo(
    () => medicines.find((medicine) => String(medicine.id) === String(selectedMedicineId)),
    [medicines, selectedMedicineId]
  );
  const batches = useMemo(() => getMedicineBatches(selectedMedicine), [selectedMedicine]);
  const selectedBatch = batches.find((batch) => String(batch.id) === String(selectedBatchId));
  const orderedBatches = useMemo(() => sortBatchesByFefo(batches), [batches]);
  const recommendedBatch = orderedBatches.find(
    (batch) => getBatchQuantity(batch) > 0 && getBatchExpiryStatus(batch) !== 'Expired'
  );

  const canReceive = hasPermission(user, 'inventory.receive');
  const canAdjust = hasPermission(user, 'inventory.adjust');
  const canTransfer = hasPermission(user, 'inventory.transfer');
  const canViewMovements = hasPermission(user, 'inventory.view_movements');

  const loadInventory = async () => {
    setLoading(true);
    try {
      const result = await storekeeperService.getInventory();
      const list = unwrapList(result);
      setMedicines(list);
      if (!selectedMedicineId && list.length) setSelectedMedicineId(String(list[0].id));
    } catch (error) {
      console.error('Failed to load inventory for stock management:', error);
      toast.error(error.response?.data?.detail || error.response?.data?.error || 'Failed to load inventory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  useEffect(() => {
    if (!selectedMedicine) return;
    if (batches.length === 0) {
      setSelectedBatchId('');
      return;
    }
    if (!batches.some((batch) => String(batch.id) === String(selectedBatchId))) {
      setSelectedBatchId(String(recommendedBatch?.id || batches[0].id));
    }
  }, [batches, recommendedBatch, selectedBatchId, selectedMedicine]);

  const loadMovements = async (batchId = selectedBatchId) => {
    if (!batchId || !canViewMovements) return;
    setMovementLoading(true);
    try {
      setMovements(unwrapList(await storekeeperService.getBatchMovements(batchId)));
    } catch (error) {
      console.error('Failed to load batch movement history:', error);
      toast.error(error.response?.data?.detail || error.response?.data?.error || 'Failed to load movement history.');
    } finally {
      setMovementLoading(false);
    }
  };

  const handleReceive = async (event) => {
    event.preventDefault();
    if (!canReceive || !selectedMedicine) return;
    setSubmitting(true);
    try {
      await stockService.addStock({
        tenantId,
        tenant_id: tenantId,
        medicineId: selectedMedicine.id,
        medicine_id: selectedMedicine.id,
        batchNumber: receiveForm.batchNumber,
        batch_number: receiveForm.batchNumber,
        quantity: Number(receiveForm.quantity),
        purchasePrice: Number(receiveForm.purchasePrice),
        purchase_price: Number(receiveForm.purchasePrice),
        sellingPrice: Number(receiveForm.sellingPrice),
        selling_price: Number(receiveForm.sellingPrice),
        manufactureDate: receiveForm.manufactureDate,
        manufacture_date: receiveForm.manufactureDate,
        expiryDate: receiveForm.expiryDate,
        expiry_date: receiveForm.expiryDate,
        supplierName: receiveForm.supplierName,
        supplier_name: receiveForm.supplierName,
      });
      toast.success('New batch received.');
      setReceiveForm(initialReceive);
      await loadInventory();
    } catch (error) {
      console.error('Failed to receive stock:', error);
      toast.error(error.response?.data?.detail || error.response?.data?.error || error.message || 'Failed to receive stock.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdjust = async (event) => {
    event.preventDefault();
    if (!canAdjust || !selectedBatch) return;
    setSubmitting(true);
    try {
      await storekeeperService.adjustBatchStock(selectedBatch.id, {
        quantity: Number(adjustment.quantity),
        reason: adjustment.reason.trim(),
      });
      toast.success('Batch stock adjusted.');
      setAdjustment({ quantity: '', reason: '' });
      await loadInventory();
      await loadMovements(selectedBatch.id);
    } catch (error) {
      console.error('Failed to adjust batch stock:', error);
      toast.error(error.response?.data?.detail || error.response?.data?.error || error.message || 'Failed to adjust stock.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTransfer = async (event) => {
    event.preventDefault();
    if (!canTransfer || !selectedBatch) return;
    setSubmitting(true);
    try {
      await storekeeperService.transferBatchStock(selectedBatch.id, {
        quantity: Number(transfer.quantity),
        destination: transfer.destination.trim(),
        reference: transfer.reference.trim(),
      });
      toast.success('Stock transfer recorded.');
      setTransfer({ quantity: '', destination: '', reference: '' });
      await loadInventory();
      await loadMovements(selectedBatch.id);
    } catch (error) {
      console.error('Failed to transfer batch stock:', error);
      toast.error(error.response?.data?.detail || error.response?.data?.error || error.message || 'Failed to transfer stock.');
    } finally {
      setSubmitting(false);
    }
  };

  const actions = [
    { id: 'receive', label: 'Receive Stock', permission: canReceive, icon: PackagePlus },
    { id: 'adjust', label: 'Adjust Stock', permission: canAdjust, icon: SlidersHorizontal },
    { id: 'transfer', label: 'Transfer Stock', permission: canTransfer, icon: ArrowRightLeft },
    { id: 'movements', label: 'Movement History', permission: canViewMovements, icon: ClipboardList },
  ].filter((action) => action.permission);

  useEffect(() => {
    if (actions.length > 0 && !actions.some((action) => action.id === activeAction)) {
      setActiveAction(actions[0].id);
    }
  }, [canReceive, canAdjust, canTransfer, canViewMovements, activeAction]);

  return (
    <DashboardLayout>
      <div className="space-y-6 p-4 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold md:text-3xl">Stock Management</h1>
            <p className="text-muted-foreground">Receive stock into batches and manage batch-level movements.</p>
          </div>
          <Button variant="outline" onClick={loadInventory} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />Refresh
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Boxes className="h-5 w-5" />Choose an existing medicine</CardTitle>
            <CardDescription>Receiving stock creates another batch under this medicine; it does not create a duplicate medicine.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Medicine</Label>
              <Select value={selectedMedicineId} onValueChange={setSelectedMedicineId} disabled={loading}>
                <SelectTrigger><SelectValue placeholder="Select a medicine" /></SelectTrigger>
                <SelectContent>
                  {medicines.map((medicine) => (
                    <SelectItem key={medicine.id} value={String(medicine.id)}>
                      {medicineName(medicine)} · {medicine.generic_name || medicine.genericName || '—'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {activeAction !== 'receive' && (
              <div className="space-y-2">
                <Label>Batch</Label>
                <Select value={selectedBatchId} onValueChange={setSelectedBatchId}>
                  <SelectTrigger><SelectValue placeholder="Select a batch" /></SelectTrigger>
                  <SelectContent>
                    {orderedBatches.map((batch) => (
                      <SelectItem key={batch.id} value={String(batch.id)}>
                        {batchName(batch)} · {getBatchQuantity(batch)} units · Expires {dateValue(batch) || '—'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </CardContent>
        </Card>

        {recommendedBatch && (
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="flex flex-wrap items-center justify-between gap-3 pt-6">
              <div>
                <p className="text-sm font-semibold">Recommended batch (FEFO)</p>
                <p className="text-sm text-muted-foreground">
                  {batchName(recommendedBatch)} · Expires {dateValue(recommendedBatch) || '—'} · Available {getBatchQuantity(recommendedBatch)}
                </p>
              </div>
              <Badge variant="secondary">Earliest valid expiry</Badge>
            </CardContent>
          </Card>
        )}

        {actions.length === 0 ? (
          <Card><CardContent className="pt-6 text-sm text-muted-foreground">You do not have permission to perform stock management actions.</CardContent></Card>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {actions.map(({ id, label, icon: Icon }) => (
                <Button key={id} variant={activeAction === id ? 'default' : 'outline'} onClick={() => setActiveAction(id)}>
                  <Icon className="mr-2 h-4 w-4" />{label}
                </Button>
              ))}
            </div>

            {activeAction === 'receive' && canReceive && (
              <Card>
                <CardHeader><CardTitle>Receive a New Batch</CardTitle><CardDescription>This adds batch stock to the selected medicine.</CardDescription></CardHeader>
                <CardContent>
                  <form onSubmit={handleReceive} className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    <div className="space-y-2"><Label>Batch Number</Label><Input value={receiveForm.batchNumber} onChange={(event) => setReceiveForm({ ...receiveForm, batchNumber: event.target.value })} required /></div>
                    <div className="space-y-2"><Label>Quantity</Label><Input type="number" min="1" step="1" value={receiveForm.quantity} onChange={(event) => setReceiveForm({ ...receiveForm, quantity: event.target.value })} required /></div>
                    <div className="space-y-2"><Label>Cost Price</Label><Input type="number" min="0" step="0.01" value={receiveForm.purchasePrice} onChange={(event) => setReceiveForm({ ...receiveForm, purchasePrice: event.target.value })} required /></div>
                    <div className="space-y-2"><Label>Selling Price</Label><Input type="number" min="0" step="0.01" value={receiveForm.sellingPrice} onChange={(event) => setReceiveForm({ ...receiveForm, sellingPrice: event.target.value })} required /></div>
                    <div className="space-y-2"><Label>Manufacturing Date</Label><Input type="date" value={receiveForm.manufactureDate} onChange={(event) => setReceiveForm({ ...receiveForm, manufactureDate: event.target.value })} required /></div>
                    <div className="space-y-2"><Label>Expiry Date</Label><Input type="date" value={receiveForm.expiryDate} onChange={(event) => setReceiveForm({ ...receiveForm, expiryDate: event.target.value })} required /></div>
                    <div className="space-y-2 md:col-span-2 xl:col-span-3"><Label>Supplier</Label><Input value={receiveForm.supplierName} onChange={(event) => setReceiveForm({ ...receiveForm, supplierName: event.target.value })} /></div>
                    <div className="md:col-span-2 xl:col-span-3"><Button type="submit" disabled={submitting || !selectedMedicine}>{submitting ? 'Receiving…' : 'Receive Stock'}</Button></div>
                  </form>
                </CardContent>
              </Card>
            )}

            {activeAction === 'adjust' && canAdjust && (
              <Card>
                <CardHeader><CardTitle>Adjust Batch Stock</CardTitle><CardDescription>Enter a positive or negative adjustment and record a reason.</CardDescription></CardHeader>
                <CardContent>
                  <form onSubmit={handleAdjust} className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2"><Label>Quantity adjustment (+/-)</Label><Input type="number" step="1" value={adjustment.quantity} onChange={(event) => setAdjustment({ ...adjustment, quantity: event.target.value })} required /></div>
                    <div className="space-y-2"><Label>Reason</Label><Input value={adjustment.reason} onChange={(event) => setAdjustment({ ...adjustment, reason: event.target.value })} required /></div>
                    <Button type="submit" disabled={submitting || !selectedBatch}>{submitting ? 'Saving…' : 'Save Adjustment'}</Button>
                  </form>
                </CardContent>
              </Card>
            )}

            {activeAction === 'transfer' && canTransfer && (
              <Card>
                <CardHeader><CardTitle>Transfer Batch Stock</CardTitle><CardDescription>Transfer a quantity from the selected batch to another location.</CardDescription></CardHeader>
                <CardContent>
                  <form onSubmit={handleTransfer} className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2"><Label>Quantity</Label><Input type="number" min="1" max={getBatchQuantity(selectedBatch)} step="1" value={transfer.quantity} onChange={(event) => setTransfer({ ...transfer, quantity: event.target.value })} required /></div>
                    <div className="space-y-2"><Label>Destination</Label><Input value={transfer.destination} onChange={(event) => setTransfer({ ...transfer, destination: event.target.value })} required /></div>
                    <div className="space-y-2"><Label>Reference</Label><Input value={transfer.reference} onChange={(event) => setTransfer({ ...transfer, reference: event.target.value })} /></div>
                    <Button type="submit" disabled={submitting || !selectedBatch}>{submitting ? 'Transferring…' : 'Transfer Stock'}</Button>
                  </form>
                </CardContent>
              </Card>
            )}

            {activeAction === 'movements' && canViewMovements && (
              <Card>
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
                  <div><CardTitle>Stock Movement History</CardTitle><CardDescription>Movement records for the selected batch.</CardDescription></div>
                  <Button variant="outline" onClick={() => loadMovements()} disabled={movementLoading || !selectedBatch}>
                    <RefreshCw className={`mr-2 h-4 w-4 ${movementLoading ? 'animate-spin' : ''}`} />Load History
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto rounded-md border">
                    <Table>
                      <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Type</TableHead><TableHead>Quantity</TableHead><TableHead>Reference</TableHead><TableHead>User</TableHead></TableRow></TableHeader>
                      <TableBody>
                        {movements.length === 0 ? <TableRow><TableCell colSpan={5} className="py-8 text-center text-muted-foreground">{movementLoading ? 'Loading movement history…' : 'Select a batch and load its history.'}</TableCell></TableRow> : movements.map((movement, index) => (
                          <TableRow key={movement.id || index}>
                            <TableCell>{movement.createdAt || movement.created_at ? new Date(movement.createdAt || movement.created_at).toLocaleString() : '—'}</TableCell>
                            <TableCell>{movement.type || movement.movement_type || movement.action || '—'}</TableCell>
                            <TableCell>{movement.quantity ?? movement.quantity_changed ?? '—'}</TableCell>
                            <TableCell>{movement.reference || movement.reference_number || '—'}</TableCell>
                            <TableCell>{movement.userName || movement.user_name || movement.user?.name || '—'}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {selectedBatch && (
          <p className="text-sm text-muted-foreground">
            Selected: {medicineName(selectedMedicine)} / {batchName(selectedBatch)} · {getBatchQuantity(selectedBatch)} units · Cost {formatCurrency(selectedBatch.purchase_price || selectedBatch.purchasePrice || 0)}
          </p>
        )}
      </div>
    </DashboardLayout>
  );
};

export default StockManagementPage;
