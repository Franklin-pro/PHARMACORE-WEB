import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowRightLeft,
  Boxes,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  PackagePlus,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../../../components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../../../components/ui/dropdown-menu';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '../../../components/ui/sheet';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../components/ui/table';
import { useAuth } from '../../../hooks/useAuth';
import { ownerService } from '../../../services/owner.service';
import { stockService } from '../../../services/stock.service';
import { storekeeperService } from '../../../services/storekeeper.service';
import { formatCurrency } from '../../../utils/currency';
import {
  getBatchExpiryStatus,
  getBatchQuantity,
  getMedicineBatches,
  sortBatchesByFefo,
} from '../../../utils/inventoryBatches';
import { hasPermission } from '../../../utils/permissions';
import { StoreKeeperMedicineActions } from './StoreKeeperMedicineActions';

const unwrapList = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.medicineList?.results)) return payload.medicineList.results;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.data?.results)) return payload.data.results;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
};

const batchName = (batch) => batch?.batch_number || batch?.batchNumber || 'Batch';
const dateValue = (batch) => batch?.expiry_date || batch?.expiryDate || '';
const medicineName = (medicine) =>
  medicine?.brand_name || medicine?.brandName || medicine?.name || 'Medicine';
const medicineGeneric = (medicine) =>
  medicine?.generic_name || medicine?.genericName || '—';
const medicineId = (medicine) => medicine?.id ?? medicine?.medicineId;

const PAGE_SIZE = 10;

const initialReceive = {
  batchNumber: '',
  quantity: '',
  purchasePrice: '',
  sellingPrice: '',
  manufactureDate: '',
  expiryDate: '',
  supplierName: '',
};

export const StockManagementPanel = ({ inventory, onInventoryRefresh }) => {
  const { user, tenantId } = useAuth();
  const [searchParams] = useSearchParams();

  const [loadedMedicines, setLoadedMedicines] = useState([]);
  const medicines = inventory ?? loadedMedicines;
  const [selectedMedicineId, setSelectedMedicineId] = useState(
    searchParams.get('medicine') || ''
  );
  const [selectedBatchId, setSelectedBatchId] = useState(
    searchParams.get('batch') || ''
  );
  const [activeAction, setActiveAction] = useState('receive');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const [receiveForm, setReceiveForm] = useState(initialReceive);
  const [adjustment, setAdjustment] = useState({ quantity: '', reason: '' });
  const [transfer, setTransfer] = useState({
    quantity: '',
    destination: '',
    reference: '',
  });
  const [movements, setMovements] = useState([]);

  const [loading, setLoading] = useState(inventory === undefined);
  const [submitting, setSubmitting] = useState(false);
  const [movementLoading, setMovementLoading] = useState(false);

  const canReceive = hasPermission(user, 'inventory.receive');
  const canAdjust = hasPermission(user, 'inventory.adjust');
  const canTransfer = hasPermission(user, 'inventory.transfer');
  const canViewMovements = hasPermission(user, 'inventory.view_movements');

  // ---------- Derived data ----------
  const selectedMedicine = useMemo(
    () => medicines.find((m) => String(medicineId(m)) === String(selectedMedicineId)),
    [medicines, selectedMedicineId]
  );

  const batches = useMemo(
    () => getMedicineBatches(selectedMedicine),
    [selectedMedicine]
  );

  const orderedBatches = useMemo(() => sortBatchesByFefo(batches), [batches]);

  const selectedBatch = batches.find(
    (b) => String(b.id) === String(selectedBatchId)
  );

  const recommendedBatch = orderedBatches.find(
    (batch) =>
      getBatchQuantity(batch) > 0 &&
      getBatchExpiryStatus(batch) !== 'Expired'
  );

  // ---------- Filtered + paginated medicines ----------
  const filteredMedicines = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return medicines;
    return medicines.filter((m) => {
      const name = medicineName(m).toLowerCase();
      const generic = medicineGeneric(m).toLowerCase();
      return name.includes(term) || generic.includes(term);
    });
  }, [medicines, search]);

  const totalPages = Math.max(1, Math.ceil(filteredMedicines.length / PAGE_SIZE));

  useEffect(() => {
    if (page > totalPages) setPage(1);
  }, [totalPages, page]);

  const pageMedicines = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredMedicines.slice(start, start + PAGE_SIZE);
  }, [filteredMedicines, page]);

  // ---------- Available actions ----------
  const actions = useMemo(
    () =>
      [
        { id: 'receive', label: 'Receive Stock', permission: canReceive, icon: PackagePlus },
        { id: 'adjust', label: 'Adjust Stock', permission: canAdjust, icon: SlidersHorizontal },
        { id: 'transfer', label: 'Transfer Stock', permission: canTransfer, icon: ArrowRightLeft },
        { id: 'movements', label: 'Movement History', permission: canViewMovements, icon: ClipboardList },
      ].filter((action) => action.permission),
    [canReceive, canAdjust, canTransfer, canViewMovements]
  );

  useEffect(() => {
    if (actions.length && !actions.some((a) => a.id === activeAction)) {
      setActiveAction(actions[0].id);
    }
  }, [actions, activeAction]);

  const activeActionMeta = actions.find((a) => a.id === activeAction);

  // ---------- Data loading ----------
  const loadInventory = async () => {
    if (inventory !== undefined) {
      setLoading(true);
      try {
        await onInventoryRefresh?.();
      } finally {
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    try {
      const result = await storekeeperService.getInventory();
      setLoadedMedicines(unwrapList(result));
    } catch (error) {
      console.error('Failed to load inventory for stock management:', error);
      toast.error(
        error.response?.data?.detail ||
          error.response?.data?.error ||
          'Failed to load inventory.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (inventory === undefined) loadInventory();
  }, []);

  useEffect(() => {
    const requestedMedicine = searchParams.get('medicine');
    const requestedBatch = searchParams.get('batch');
    const requestedAction = searchParams.get('action');
    if (!requestedMedicine && !requestedAction) return;
    if (requestedMedicine) setSelectedMedicineId(requestedMedicine);
    if (requestedBatch) setSelectedBatchId(requestedBatch);
    if (requestedAction && actions.some((action) => action.id === requestedAction)) {
      setActiveAction(requestedAction);
      setDrawerOpen(true);
    }
  }, [searchParams, actions]);

  useEffect(() => {
    if (!selectedMedicine) return;
    if (batches.length === 0) {
      setSelectedBatchId('');
      return;
    }
    if (!batches.some((b) => String(b.id) === String(selectedBatchId))) {
      setSelectedBatchId(String(recommendedBatch?.id || batches[0].id));
    }
  }, [batches, recommendedBatch, selectedBatchId, selectedMedicine]);

  const loadMovements = async (batchId = selectedBatchId) => {
    if (!batchId || !canViewMovements) return;
    setMovementLoading(true);
    try {
      setMovements(
        unwrapList(await storekeeperService.getBatchMovements(batchId))
      );
    } catch (error) {
      console.error('Failed to load batch movement history:', error);
      toast.error(
        error.response?.data?.detail ||
          error.response?.data?.error ||
          'Failed to load movement history.'
      );
    } finally {
      setMovementLoading(false);
    }
  };

  useEffect(() => {
    if (drawerOpen && activeAction === 'movements' && selectedBatchId) {
      loadMovements(selectedBatchId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawerOpen, activeAction, selectedBatchId]);

  // ---------- Handlers ----------
  const handleReceive = async (event) => {
    event.preventDefault();
    if (!canReceive || !selectedMedicine) return;
    setSubmitting(true);
    try {
      await stockService.addStock({
        tenantId,
        tenant_id: tenantId,
        medicineId: medicineId(selectedMedicine),
        medicine_id: medicineId(selectedMedicine),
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
      toast.error(
        error.response?.data?.detail ||
          error.response?.data?.error ||
          error.message ||
          'Failed to receive stock.'
      );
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
      toast.error(
        error.response?.data?.detail ||
          error.response?.data?.error ||
          error.message ||
          'Failed to adjust stock.'
      );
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
      toast.error(
        error.response?.data?.detail ||
          error.response?.data?.error ||
          error.message ||
          'Failed to transfer stock.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSelectMedicine = (medicine) => {
    setSelectedMedicineId(String(medicineId(medicine)));
    setSelectedBatchId('');
    setMovements([]);
  };

  const openAction = (actionId) => {
    setActiveAction(actionId);
    setDrawerOpen(true);
  };

  return (
      <section className="mt-6 space-y-6 rounded-lg border bg-card p-4 md:p-6">
        {/* ---------- Header toolbar ---------- */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold md:text-3xl">Stock Management</h1>
            <p className="text-muted-foreground">
              Receive batches, adjust quantities, transfer stock, and review movements.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
             <StoreKeeperMedicineActions medicines={medicines} onImported={loadInventory} />
       
            {/* Actions dropdown — opens the drawer */}
            {actions.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="default">
                    <Boxes className="mr-2 h-4 w-4" />
                    Stock Actions
                    <ChevronDown className="ml-2 h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>Choose an action</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {actions.map(({ id, label, icon: Icon }) => (
                    <DropdownMenuItem key={id} onSelect={() => openAction(id)}>
                      <Icon className="mr-2 h-4 w-4" />
                      {label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}

          </div>
        </div>

        {/* ---------- Inventory Table ---------- */}
        <Card>
          <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Boxes className="h-5 w-5" />
                Medicines in Stock
              </CardTitle>
              <CardDescription>
                {filteredMedicines.length} medicine(s) — page {page} of {totalPages}
              </CardDescription>
            </div>
            <div className="w-full md:w-72">
              <Input
                placeholder="Search medicine or generic…"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          </CardHeader>

          <CardContent>
            <div className="overflow-x-auto rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Medicine</TableHead>
                    <TableHead>Generic</TableHead>
                    <TableHead className="text-right">Batches</TableHead>
                    <TableHead className="text-right">Total Qty</TableHead>
                    <TableHead>Nearest Expiry</TableHead>
                    <TableHead className="text-right">Stock Value</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell
                        colSpan={7}
                        className="py-10 text-center text-muted-foreground"
                      >
                        Loading inventory…
                      </TableCell>
                    </TableRow>
                  ) : pageMedicines.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={7}
                        className="py-10 text-center text-muted-foreground"
                      >
                        No medicines found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    pageMedicines.map((medicine) => {
                      const medBatches = getMedicineBatches(medicine);
                      const ordered = sortBatchesByFefo(medBatches);
                      const totalQty = medBatches.reduce(
                        (sum, b) => sum + getBatchQuantity(b),
                        0
                      );
                      const stockValue = medBatches.reduce((sum, b) => {
                        const qty = getBatchQuantity(b);
                        const price = Number(
                          b.purchase_price || b.purchasePrice || 0
                        );
                        return sum + qty * price;
                      }, 0);
                      const nearest = ordered.find(
                        (b) =>
                          getBatchQuantity(b) > 0 &&
                          getBatchExpiryStatus(b) !== 'Expired'
                      );
                      const isSelected =
                        String(medicineId(medicine)) === String(selectedMedicineId);

                      return (
                        <TableRow
                          key={medicineId(medicine)}
                          className={
                            isSelected
                              ? 'bg-accent/40 cursor-pointer'
                              : 'cursor-pointer'
                          }
                          onClick={() => handleSelectMedicine(medicine)}
                        >
                          <TableCell className="font-medium">
                            {medicineName(medicine)}
                          </TableCell>
                          <TableCell>{medicineGeneric(medicine)}</TableCell>
                          <TableCell className="text-right">
                            {medBatches.length}
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge
                              variant={
                                totalQty === 0
                                  ? 'destructive'
                                  : totalQty < 10
                                  ? 'secondary'
                                  : 'default'
                              }
                            >
                              {totalQty}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {nearest ? dateValue(nearest) || '—' : '—'}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(stockValue)}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              variant={isSelected ? 'default' : 'outline'}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSelectMedicine(medicine);
                              }}
                            >
                              {isSelected ? 'Selected' : 'Select'}
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                Showing{' '}
                {filteredMedicines.length === 0
                  ? 0
                  : (page - 1) * PAGE_SIZE + 1}
                –{Math.min(page * PAGE_SIZE, filteredMedicines.length)} of{' '}
                {filteredMedicines.length}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </Button>
                <span className="text-sm">
                  Page {page} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ---------- Left-side Drawer ---------- */}
        <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
          <SheetContent
            side="left"
            className="w-full sm:max-w-md md:max-w-lg overflow-y-auto"
          >
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2">
                {activeActionMeta && (
                  <activeActionMeta.icon className="h-5 w-5" />
                )}
                {activeActionMeta?.label || 'Stock Action'}
              </SheetTitle>
              <SheetDescription>
                {selectedMedicine
                  ? `Selected medicine: ${medicineName(selectedMedicine)}`
                  : 'Select a medicine from the table first.'}
              </SheetDescription>
            </SheetHeader>

            <div className="mt-6 space-y-5">
              {/* Batch selector for non-receive actions */}
              {activeAction !== 'receive' && batches.length > 0 && (
                <div className="space-y-2">
                  <Label>Batch</Label>
                  <Select
                    value={selectedBatchId}
                    onValueChange={setSelectedBatchId}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a batch" />
                    </SelectTrigger>
                    <SelectContent>
                      {orderedBatches.map((batch) => (
                        <SelectItem key={batch.id} value={String(batch.id)}>
                          {batchName(batch)} · {getBatchQuantity(batch)} units ·
                          Expires {dateValue(batch) || '—'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {recommendedBatch && activeAction !== 'receive' && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-primary/30 bg-primary/5 p-3">
                  <div>
                    <p className="text-sm font-semibold">
                      Recommended batch (FEFO)
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {batchName(recommendedBatch)} · Expires{' '}
                      {dateValue(recommendedBatch) || '—'} · Available{' '}
                      {getBatchQuantity(recommendedBatch)}
                    </p>
                  </div>
                  <Badge variant="secondary">Earliest valid expiry</Badge>
                </div>
              )}

              {activeAction === 'receive' && canReceive && (
                <form onSubmit={handleReceive} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Batch Number</Label>
                    <Input
                      value={receiveForm.batchNumber}
                      onChange={(e) =>
                        setReceiveForm({
                          ...receiveForm,
                          batchNumber: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Quantity</Label>
                    <Input
                      type="number"
                      min="1"
                      step="1"
                      value={receiveForm.quantity}
                      onChange={(e) =>
                        setReceiveForm({
                          ...receiveForm,
                          quantity: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label>Cost Price</Label>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={receiveForm.purchasePrice}
                        onChange={(e) =>
                          setReceiveForm({
                            ...receiveForm,
                            purchasePrice: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Selling Price</Label>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={receiveForm.sellingPrice}
                        onChange={(e) =>
                          setReceiveForm({
                            ...receiveForm,
                            sellingPrice: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label>Manufacturing Date</Label>
                      <Input
                        type="date"
                        value={receiveForm.manufactureDate}
                        onChange={(e) =>
                          setReceiveForm({
                            ...receiveForm,
                            manufactureDate: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Expiry Date</Label>
                      <Input
                        type="date"
                        value={receiveForm.expiryDate}
                        onChange={(e) =>
                          setReceiveForm({
                            ...receiveForm,
                            expiryDate: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Supplier</Label>
                    <Input
                      value={receiveForm.supplierName}
                      onChange={(e) =>
                        setReceiveForm({
                          ...receiveForm,
                          supplierName: e.target.value,
                        })
                      }
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={submitting || !selectedMedicine}
                  >
                    {submitting ? 'Receiving…' : 'Receive Stock'}
                  </Button>
                </form>
              )}

              {activeAction === 'adjust' && canAdjust && (
                <form onSubmit={handleAdjust} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Quantity adjustment (+/-)</Label>
                    <Input
                      type="number"
                      step="1"
                      value={adjustment.quantity}
                      onChange={(e) =>
                        setAdjustment({
                          ...adjustment,
                          quantity: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Reason</Label>
                    <Input
                      value={adjustment.reason}
                      onChange={(e) =>
                        setAdjustment({ ...adjustment, reason: e.target.value })
                      }
                      required
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={submitting || !selectedBatch}
                  >
                    {submitting ? 'Saving…' : 'Save Adjustment'}
                  </Button>
                </form>
              )}

              {activeAction === 'transfer' && canTransfer && (
                <form onSubmit={handleTransfer} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Quantity</Label>
                    <Input
                      type="number"
                      min="1"
                      max={getBatchQuantity(selectedBatch)}
                      step="1"
                      value={transfer.quantity}
                      onChange={(e) =>
                        setTransfer({ ...transfer, quantity: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Destination</Label>
                    <Input
                      value={transfer.destination}
                      onChange={(e) =>
                        setTransfer({
                          ...transfer,
                          destination: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Reference</Label>
                    <Input
                      value={transfer.reference}
                      onChange={(e) =>
                        setTransfer({ ...transfer, reference: e.target.value })
                      }
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={submitting || !selectedBatch}
                  >
                    {submitting ? 'Transferring…' : 'Transfer Stock'}
                  </Button>
                </form>
              )}

              {activeAction === 'movements' && canViewMovements && (
                <div className="space-y-3">
                  <div className="flex justify-end">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => loadMovements()}
                      disabled={movementLoading || !selectedBatch}
                    >
                      <RefreshCw
                        className={`mr-2 h-4 w-4 ${
                          movementLoading ? 'animate-spin' : ''
                        }`}
                      />
                      Reload
                    </Button>
                  </div>
                  <div className="overflow-x-auto rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Qty</TableHead>
                          <TableHead>Ref</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {movements.length === 0 ? (
                          <TableRow>
                            <TableCell
                              colSpan={4}
                              className="py-8 text-center text-muted-foreground"
                            >
                              {movementLoading
                                ? 'Loading…'
                                : 'No movement history for this batch yet.'}
                            </TableCell>
                          </TableRow>
                        ) : (
                          movements.map((movement, index) => (
                            <TableRow key={movement.id || index}>
                              <TableCell className="text-xs">
                                {movement.createdAt || movement.created_at
                                  ? new Date(
                                      movement.createdAt || movement.created_at
                                    ).toLocaleDateString()
                                  : '—'}
                              </TableCell>
                              <TableCell className="text-xs">
                                {movement.type ||
                                  movement.movement_type ||
                                  movement.action ||
                                  '—'}
                              </TableCell>
                              <TableCell className="text-xs">
                                {movement.quantity ??
                                  movement.quantity_changed ??
                                  '—'}
                              </TableCell>
                              <TableCell className="text-xs">
                                {movement.reference ||
                                  movement.reference_number ||
                                  '—'}
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}

              {selectedBatch && activeAction !== 'receive' && (
                <p className="text-xs text-muted-foreground border-t pt-3">
                  Selected: {medicineName(selectedMedicine)} /{' '}
                  {batchName(selectedBatch)} · {getBatchQuantity(selectedBatch)}{' '}
                  units · Cost{' '}
                  {formatCurrency(
                    selectedBatch.purchase_price ||
                      selectedBatch.purchasePrice ||
                      0
                  )}
                </p>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </section>
  );
};

export const StockManagementPage = () => {
  const { user, tenantId } = useAuth();
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const isOwner = String(user?.role || user?.user_role || '').toUpperCase() === 'OWNER';

  const loadInventory = async () => {
    setLoading(true);
    try {
      const result = isOwner
        ? await ownerService.getInventory()
        : await storekeeperService.getInventory();
      setMedicines(unwrapList(result));
    } catch (error) {
      console.error('Failed to load inventory for stock management:', error);
      toast.error(
        error.response?.data?.detail ||
          error.response?.data?.error ||
          'Failed to load inventory.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, [isOwner, tenantId]);

  return (
    <DashboardLayout>
      {loading ? (
        <div className="p-6 text-sm text-muted-foreground">Loading medicines…</div>
      ) : (
        <StockManagementPanel inventory={medicines} onInventoryRefresh={loadInventory} />
      )}
    </DashboardLayout>
  );
};

export default StockManagementPage;