import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDownCircle,
  ArrowRightLeft,
  ArrowUpCircle,
  Boxes,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  PackagePlus,
  PackageX,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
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
  getMedicineTotalQuantity,
  sortBatchesByFefo,
} from '../../../utils/inventoryBatches';
import { hasPermission } from '../../../utils/permissions';
import { StoreKeeperMedicineActions } from './StoreKeeperMedicineActions';

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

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
  medicine?.generic_name || medicine?.genericName || '';
const medicineId = (medicine) => medicine?.id ?? medicine?.medicineId;
const costOf = (batch) => Number(batch?.purchase_price || batch?.purchasePrice || 0);

const errorMessage = (error, fallback) =>
  error?.response?.data?.detail ||
  error?.response?.data?.error ||
  error?.message ||
  fallback;

const PAGE_SIZE = 10;
const LOW_STOCK_LIMIT = 10; // units at or below this count as "running low"
const EXPIRING_SOON_DAYS = 90; // batches expiring within this many days get a warning

const daysUntil = (dateString) => {
  if (!dateString) return null;
  const target = new Date(dateString);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
};

const formatDate = (dateString) => {
  if (!dateString) return '—';
  const d = new Date(dateString);
  return Number.isNaN(d.getTime())
    ? dateString
    : d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
};

const expiryLabel = (days) => {
  if (days === null) return { text: 'No expiry date', tone: 'muted' };
  if (days < 0) return { text: `Expired ${Math.abs(days)} day(s) ago`, tone: 'danger' };
  if (days === 0) return { text: 'Expires today', tone: 'danger' };
  if (days <= EXPIRING_SOON_DAYS) return { text: `Expires in ${days} day(s)`, tone: 'warn' };
  return { text: `Expires in ${days} day(s)`, tone: 'ok' };
};

const toneClass = {
  danger: 'text-destructive',
  warn: 'text-amber-600',
  ok: 'text-muted-foreground',
  muted: 'text-muted-foreground',
};

const stockStatus = (totalQty) => {
  if (totalQty <= 0) return { key: 'out', label: 'Out of stock', variant: 'destructive' };
  if (totalQty <= LOW_STOCK_LIMIT) return { key: 'low', label: 'Running low', variant: 'secondary' };
  return { key: 'ok', label: 'In stock', variant: 'default' };
};

const isOutgoingMovement = (movement) => {
  const qty = Number(movement.quantity ?? movement.quantity_changed ?? 0);
  if (qty < 0) return true;
  const type = String(
    movement.type || movement.movement_type || movement.action || ''
  ).toLowerCase();
  return /(transfer|sale|sold|out|remove|dispense|damage|expire)/.test(type);
};

const friendlyType = (movement) => {
  const raw = String(
    movement.type || movement.movement_type || movement.action || ''
  ).trim();
  if (!raw) return 'Movement';
  return raw.replace(/[_-]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase()).toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
};

const reasonChips = ['Damaged', 'Expired', 'Counting correction', 'Returned by customer', 'Lost / missing'];

const initialReceive = {
  batchNumber: '',
  quantity: '',
  purchasePrice: '',
  sellingPrice: '',
  manufactureDate: '',
  expiryDate: '',
  supplierName: '',
};

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'low', label: 'Running low' },
  { id: 'out', label: 'Out of stock' },
  { id: 'expiring', label: 'Expiring soon' },
];

/* -------------------------------------------------------------------------- */
/*  Small presentational pieces                                               */
/* -------------------------------------------------------------------------- */

const SummaryTile = ({ icon: Icon, label, value, hint, active, onClick, tone }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex items-center gap-3 rounded-lg border bg-background p-4 text-left transition-colors hover:bg-accent/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
      active ? 'border-primary bg-accent/40' : ''
    }`}
  >
    <div className={`rounded-md bg-muted p-2 ${tone || ''}`}>
      <Icon className="h-5 w-5" />
    </div>
    <div className="min-w-0">
      <p className="text-2xl font-semibold leading-none">{value}</p>
      <p className="mt-1 text-sm font-medium">{label}</p>
      <p className="truncate text-xs text-muted-foreground">{hint}</p>
    </div>
  </button>
);

const FieldHelp = ({ children }) => (
  <p className="text-xs text-muted-foreground">{children}</p>
);

/* -------------------------------------------------------------------------- */
/*  Main panel                                                                */
/* -------------------------------------------------------------------------- */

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
  const [statusFilter, setStatusFilter] = useState('all');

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

  /* ---------------------------- Derived data ---------------------------- */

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
      getBatchQuantity(batch) > 0 && getBatchExpiryStatus(batch) !== 'Expired'
  );

  // One summary row per medicine — computed once, used by the cards, filters and table.
  const rows = useMemo(
    () =>
      medicines.map((medicine) => {
        const medBatches = getMedicineBatches(medicine);
        const ordered = sortBatchesByFefo(medBatches);
        const totalQty = getMedicineTotalQuantity(medicine);
        const stockValue = medBatches.reduce(
          (sum, b) => sum + getBatchQuantity(b) * costOf(b),
          0
        );
        const nearest = ordered.find(
          (b) => getBatchQuantity(b) > 0 && getBatchExpiryStatus(b) !== 'Expired'
        );
        const nearestDays = nearest ? daysUntil(dateValue(nearest)) : null;
        const hasExpiringSoon = medBatches.some((b) => {
          const d = daysUntil(dateValue(b));
          return getBatchQuantity(b) > 0 && d !== null && d >= 0 && d <= EXPIRING_SOON_DAYS;
        });
        return {
          medicine,
          id: medicineId(medicine),
          batchCount: medBatches.length,
          totalQty,
          stockValue,
          nearest,
          nearestDays,
          hasExpiringSoon,
          status: stockStatus(totalQty),
        };
      }),
    [medicines]
  );

  const summary = useMemo(
    () => ({
      total: rows.length,
      low: rows.filter((r) => r.status.key === 'low').length,
      out: rows.filter((r) => r.status.key === 'out').length,
      expiring: rows.filter((r) => r.hasExpiringSoon).length,
    }),
    [rows]
  );

  const filteredRows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter === 'low' && r.status.key !== 'low') return false;
      if (statusFilter === 'out' && r.status.key !== 'out') return false;
      if (statusFilter === 'expiring' && !r.hasExpiringSoon) return false;
      if (!term) return true;
      return (
        medicineName(r.medicine).toLowerCase().includes(term) ||
        medicineGeneric(r.medicine).toLowerCase().includes(term)
      );
    });
  }, [rows, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));

  useEffect(() => {
    if (page > totalPages) setPage(1);
  }, [totalPages, page]);

  const pageRows = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredRows.slice(start, start + PAGE_SIZE);
  }, [filteredRows, page]);

  /* --------------------------- Available actions --------------------------- */

  const actions = useMemo(
    () =>
      [
        {
          id: 'receive',
          label: 'Receive stock',
          short: 'Receive',
          hint: 'A new delivery arrived',
          permission: canReceive,
          icon: PackagePlus,
        },
        {
          id: 'adjust',
          label: 'Adjust stock',
          short: 'Adjust',
          hint: 'Fix a count or record damage',
          permission: canAdjust,
          icon: SlidersHorizontal,
        },
        {
          id: 'transfer',
          label: 'Transfer stock',
          short: 'Transfer',
          hint: 'Send stock to another place',
          permission: canTransfer,
          icon: ArrowRightLeft,
        },
        {
          id: 'movements',
          label: 'Movement history',
          short: 'History',
          hint: 'See what happened to a batch',
          permission: canViewMovements,
          icon: ClipboardList,
        },
      ].filter((action) => action.permission),
    [canReceive, canAdjust, canTransfer, canViewMovements]
  );

  useEffect(() => {
    if (actions.length && !actions.some((a) => a.id === activeAction)) {
      setActiveAction(actions[0].id);
    }
  }, [actions, activeAction]);

  const activeActionMeta = actions.find((a) => a.id === activeAction);

  /* ---------------------------- Data loading ---------------------------- */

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
      toast.error(errorMessage(error, "We couldn't load your inventory. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (inventory === undefined) loadInventory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      setMovements(unwrapList(await storekeeperService.getBatchMovements(batchId)));
    } catch (error) {
      console.error('Failed to load batch movement history:', error);
      toast.error(errorMessage(error, "We couldn't load the movement history."));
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

  /* ------------------------------ Validation ------------------------------ */

  const receiveQty = Number(receiveForm.quantity);
  const receiveCost = Number(receiveForm.purchasePrice);
  const receiveSell = Number(receiveForm.sellingPrice);
  const sellingBelowCost =
    receiveForm.purchasePrice !== '' &&
    receiveForm.sellingPrice !== '' &&
    receiveSell < receiveCost;
  const profitPerUnit = receiveSell - receiveCost;
  const marginPercent = receiveCost > 0 ? (profitPerUnit / receiveCost) * 100 : null;
  const expiryBeforeManufacture =
    receiveForm.manufactureDate &&
    receiveForm.expiryDate &&
    receiveForm.expiryDate <= receiveForm.manufactureDate;
  const expiryAlreadyPassed =
    receiveForm.expiryDate && daysUntil(receiveForm.expiryDate) < 0;

  const currentQty = selectedBatch ? getBatchQuantity(selectedBatch) : 0;
  const adjustDelta = Number(adjustment.quantity);
  const adjustNewQty = currentQty + (Number.isFinite(adjustDelta) ? adjustDelta : 0);
  const adjustInvalid =
    adjustment.quantity === '' || adjustDelta === 0 || adjustNewQty < 0;

  const transferQty = Number(transfer.quantity);
  const transferInvalid =
    transfer.quantity === '' || transferQty <= 0 || transferQty > currentQty;

  /* ------------------------------- Handlers ------------------------------- */

  const handleReceive = async (event) => {
    event.preventDefault();
    if (!canReceive || !selectedMedicine) return;
    if (expiryBeforeManufacture) {
      toast.error('The expiry date must be after the manufacturing date.');
      return;
    }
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
      toast.success(
        `Received ${receiveForm.quantity} unit(s) of ${medicineName(selectedMedicine)} (batch ${receiveForm.batchNumber}).`
      );
      setReceiveForm(initialReceive);
      setDrawerOpen(false);
      await loadInventory();
    } catch (error) {
      console.error('Failed to receive stock:', error);
      toast.error(errorMessage(error, "We couldn't receive this stock. Please check the details and try again."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdjust = async (event) => {
    event.preventDefault();
    if (!canAdjust || !selectedBatch || adjustInvalid) return;
    setSubmitting(true);
    try {
      await storekeeperService.adjustBatchStock(selectedBatch.id, {
        quantity: Number(adjustment.quantity),
        reason: adjustment.reason.trim(),
      });
      toast.success(
        `Batch ${batchName(selectedBatch)} updated: ${currentQty} → ${adjustNewQty} units.`
      );
      setAdjustment({ quantity: '', reason: '' });
      await loadInventory();
      await loadMovements(selectedBatch.id);
    } catch (error) {
      console.error('Failed to adjust batch stock:', error);
      toast.error(errorMessage(error, "We couldn't adjust this batch. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleTransfer = async (event) => {
    event.preventDefault();
    if (!canTransfer || !selectedBatch || transferInvalid) return;
    setSubmitting(true);
    try {
      await storekeeperService.transferBatchStock(selectedBatch.id, {
        quantity: Number(transfer.quantity),
        destination: transfer.destination.trim(),
        reference: transfer.reference.trim(),
      });
      toast.success(
        `Transferred ${transfer.quantity} unit(s) to ${transfer.destination.trim()}.`
      );
      setTransfer({ quantity: '', destination: '', reference: '' });
      await loadInventory();
      await loadMovements(selectedBatch.id);
    } catch (error) {
      console.error('Failed to transfer batch stock:', error);
      toast.error(errorMessage(error, "We couldn't record this transfer. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSelectMedicine = (medicine) => {
    setSelectedMedicineId(String(medicineId(medicine)));
    setSelectedBatchId('');
    setMovements([]);
  };

  const clearSelection = () => {
    setSelectedMedicineId('');
    setSelectedBatchId('');
    setMovements([]);
  };

  const openAction = (actionId) => {
    setActiveAction(actionId);
    setDrawerOpen(true);
  };

  const pickFilter = (id) => {
    setStatusFilter((current) => (current === id ? 'all' : id));
    setPage(1);
  };

  const selectedRow = rows.find((r) => String(r.id) === String(selectedMedicineId));

  /* -------------------------------- Render -------------------------------- */

  return (
    <section className="mt-6 space-y-6 rounded-lg border bg-card p-4 md:p-6">
      {/* ---------- Header ---------- */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">Stock management</h1>
          <p className="text-muted-foreground">
            Pick a medicine below, then receive, adjust, transfer or review its stock.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={loadInventory} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>

          <StoreKeeperMedicineActions medicines={medicines} onImported={loadInventory} />

          {/* {actions.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="default">
                  <Boxes className="mr-2 h-4 w-4" />
                  Stock actions
                  <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel>What would you like to do?</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {actions.map(({ id, label, hint, icon: Icon }) => (
                  <DropdownMenuItem key={id} onSelect={() => openAction(id)}>
                    <Icon className="mr-2 h-4 w-4" />
                    <div className="flex flex-col">
                      <span>{label}</span>
                      <span className="text-xs text-muted-foreground">{hint}</span>
                    </div>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )} */}
        </div>
      </div>

      {/* ---------- Quick summary (click a tile to filter) ---------- */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SummaryTile
          icon={Boxes}
          label="Medicines"
          value={summary.total}
          hint="Show everything"
          active={statusFilter === 'all'}
          onClick={() => pickFilter('all')}
        />
        <SummaryTile
          icon={AlertTriangle}
          label="Running low"
          value={summary.low}
          hint={`${LOW_STOCK_LIMIT} units or fewer`}
          tone="text-amber-600"
          active={statusFilter === 'low'}
          onClick={() => pickFilter('low')}
        />
        <SummaryTile
          icon={PackageX}
          label="Out of stock"
          value={summary.out}
          hint="Needs restocking"
          tone="text-destructive"
          active={statusFilter === 'out'}
          onClick={() => pickFilter('out')}
        />
        <SummaryTile
          icon={CalendarClock}
          label="Expiring soon"
          value={summary.expiring}
          hint={`Within ${EXPIRING_SOON_DAYS} days`}
          tone="text-amber-600"
          active={statusFilter === 'expiring'}
          onClick={() => pickFilter('expiring')}
        />
      </div>

      {/* ---------- Selected medicine bar ---------- */}
      {selectedMedicine ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/30 bg-primary/5 p-4">
          <div className="flex min-w-0 items-center gap-3">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
            <div className="min-w-0">
              <p className="truncate font-semibold">{medicineName(selectedMedicine)}</p>
              <p className="truncate text-sm text-muted-foreground">
                {medicineGeneric(selectedMedicine) || 'No generic name'} ·{' '}
                {selectedRow?.totalQty ?? 0} unit(s) in {selectedRow?.batchCount ?? 0} batch(es)
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {actions.map(({ id, short, icon: Icon }) => (
              <Button
                key={id}
                size="sm"
                variant={id === 'receive' ? 'default' : 'outline'}
                onClick={() => openAction(id)}
              >
                <Icon className="mr-1.5 h-4 w-4" />
                {short}
              </Button>
            ))}
            <Button
              size="sm"
              variant="ghost"
              onClick={clearSelection}
              aria-label="Clear selected medicine"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        !loading &&
        rows.length > 0 && (
          <p className="rounded-md border border-dashed p-3 text-sm text-muted-foreground">
            Tip: click any medicine in the table to start working with it.
          </p>
        )
      )}

      {/* ---------- Inventory table ---------- */}
      <Card>
        <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Boxes className="h-5 w-5" />
              Medicines in stock
            </CardTitle>
            <CardDescription>
              {filteredRows.length} medicine(s)
              {statusFilter !== 'all' &&
                ` · filtered by “${FILTERS.find((f) => f.id === statusFilter)?.label}”`}
            </CardDescription>
          </div>
          <div className="relative w-full md:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search by name or generic name…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </CardHeader>

        <CardContent>
          {/* Filter chips */}
          <div className="mb-4 flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <Button
                key={f.id}
                size="sm"
                variant={statusFilter === f.id ? 'default' : 'outline'}
                onClick={() => {
                  setStatusFilter(f.id);
                  setPage(1);
                }}
              >
                {f.label}
              </Button>
            ))}
          </div>

          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Medicine</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Batches</TableHead>
                  <TableHead className="text-right">Units</TableHead>
                  <TableHead>Next to expire</TableHead>
                  {/* <TableHead className="text-right">Stock value</TableHead> */}
                  <TableHead className="text-right">&nbsp;</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={`skeleton-${i}`}>
                      <TableCell colSpan={7}>
                        <div className="h-6 w-full animate-pulse rounded bg-muted" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : pageRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-12 text-center">
                      <p className="font-medium">
                        {medicines.length === 0
                          ? 'No medicines yet'
                          : 'Nothing matches your search'}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {medicines.length === 0
                          ? 'Import or add medicines to start tracking stock.'
                          : 'Try a different name, or clear the filter.'}
                      </p>
                      {(search || statusFilter !== 'all') && (
                        <Button
                          className="mt-3"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSearch('');
                            setStatusFilter('all');
                            setPage(1);
                          }}
                        >
                          Clear search and filters
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ) : (
                  pageRows.map((row) => {
                    const isSelected = String(row.id) === String(selectedMedicineId);
                    const expiry = row.nearest
                      ? expiryLabel(row.nearestDays)
                      : null;
                    return (
                      <TableRow
                        key={row.id}
                        className={`cursor-pointer ${isSelected ? 'bg-accent/40' : ''}`}
                        onClick={() => handleSelectMedicine(row.medicine)}
                      >
                        <TableCell>
                          <p className="font-medium">{medicineName(row.medicine)}</p>
                          <p className="text-xs text-muted-foreground">
                            {medicineGeneric(row.medicine) || '—'}
                          </p>
                        </TableCell>
                        <TableCell>
                          <Badge variant={row.status.variant}>{row.status.label}</Badge>
                        </TableCell>
                        <TableCell className="text-right">{row.batchCount}</TableCell>
                        <TableCell className="text-right font-medium">
                          {row.totalQty}
                        </TableCell>
                        <TableCell>
                          {row.nearest ? (
                            <>
                              <p className="text-sm">{formatDate(dateValue(row.nearest))}</p>
                              <p className={`text-xs ${toneClass[expiry.tone]}`}>
                                {expiry.text}
                              </p>
                            </>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        {/* <TableCell className="text-right">
                          {formatCurrency(row.stockValue)}
                        </TableCell> */}
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant={isSelected ? 'default' : 'outline'}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectMedicine(row.medicine);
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
              Showing {filteredRows.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}–
              {Math.min(page * PAGE_SIZE, filteredRows.length)} of {filteredRows.length}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <span className="text-sm">
                Page {page} of {totalPages}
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

      {/* ---------- Side drawer ---------- */}
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent
          side="left"
          className="w-full overflow-y-auto sm:max-w-xs md:max-w-3xl"
        >
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              {activeActionMeta && <activeActionMeta.icon className="h-5 w-5" />}
              {activeActionMeta?.label || 'Stock action'}
            </SheetTitle>
            <SheetDescription>
              {activeActionMeta?.hint}
              {selectedMedicine && ` — ${medicineName(selectedMedicine)}`}
            </SheetDescription>
          </SheetHeader>

          <div className="mt-6 space-y-5">
            {/* Switch action without closing the drawer */}
            {actions.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {actions.map(({ id, short, icon: Icon }) => (
                  <Button
                    key={id}
                    size="sm"
                    variant={activeAction === id ? 'default' : 'outline'}
                    onClick={() => setActiveAction(id)}
                  >
                    <Icon className="mr-1.5 h-4 w-4" />
                    {short}
                  </Button>
                ))}
              </div>
            )}

            {/* No medicine chosen yet */}
            {!selectedMedicine && (
              <div className="rounded-md border border-dashed p-6 text-center">
                <p className="font-medium">Choose a medicine first</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Close this panel and click a medicine in the table. Then come back here.
                </p>
                <Button className="mt-4" variant="outline" onClick={() => setDrawerOpen(false)}>
                  Back to the table
                </Button>
              </div>
            )}

            {selectedMedicine && (
              <>
                {/* Batch selector for non-receive actions */}
                {activeAction !== 'receive' && batches.length === 0 && (
                  <div className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                    This medicine has no batches yet. Use <strong>Receive</strong> to add the
                    first one.
                  </div>
                )}

                {activeAction !== 'receive' && batches.length > 0 && (
                  <div className="space-y-2">
                    <Label>Which batch?</Label>
                    <Select value={selectedBatchId} onValueChange={setSelectedBatchId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a batch" />
                      </SelectTrigger>
                      <SelectContent>
                        {orderedBatches.map((batch) => (
                          <SelectItem key={batch.id} value={String(batch.id)}>
                            {batchName(batch)} · {getBatchQuantity(batch)} units · expires{' '}
                            {formatDate(dateValue(batch))}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {recommendedBatch && activeAction !== 'receive' && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-primary/30 bg-primary/5 p-3">
                    <div>
                      <p className="text-sm font-semibold">Use this batch first</p>
                      <p className="text-sm text-muted-foreground">
                        {batchName(recommendedBatch)} · expires{' '}
                        {formatDate(dateValue(recommendedBatch))} ·{' '}
                        {getBatchQuantity(recommendedBatch)} available
                      </p>
                    </div>
                    {String(recommendedBatch.id) !== String(selectedBatchId) ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedBatchId(String(recommendedBatch.id))}
                      >
                        Switch to it
                      </Button>
                    ) : (
                      <Badge variant="secondary">Earliest valid expiry</Badge>
                    )}
                  </div>
                )}

                {/* ---------------- Receive ---------------- */}
                {activeAction === 'receive' && canReceive && (
                  <form onSubmit={handleReceive} className="space-y-4">
                    <div className="space-y-2">
                      <Label>Batch number</Label>
                      <Input
                        placeholder="e.g. BX-2026-014"
                        value={receiveForm.batchNumber}
                        onChange={(e) =>
                          setReceiveForm({ ...receiveForm, batchNumber: e.target.value })
                        }
                        required
                      />
                      <FieldHelp>You can find this on the pack or the delivery note.</FieldHelp>
                    </div>

                    <div className="space-y-2">
                      <Label>Quantity received</Label>
                      <Input
                        type="number"
                        min="1"
                        step="1"
                        value={receiveForm.quantity}
                        onChange={(e) =>
                          setReceiveForm({ ...receiveForm, quantity: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>Cost price (per unit)</Label>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={receiveForm.purchasePrice}
                          onChange={(e) =>
                            setReceiveForm({ ...receiveForm, purchasePrice: e.target.value })
                          }
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Selling price (per unit)</Label>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={receiveForm.sellingPrice}
                          onChange={(e) =>
                            setReceiveForm({ ...receiveForm, sellingPrice: e.target.value })
                          }
                          required
                        />
                      </div>
                    </div>

                    {sellingBelowCost && (
                      <p className="flex items-start gap-2 rounded-md bg-amber-50 p-2 text-sm text-amber-700">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                        The selling price is lower than the cost price. You would lose{' '}
                        {formatCurrency(Math.abs(profitPerUnit))} on every unit.
                      </p>
                    )}
                    {!sellingBelowCost &&
                      receiveForm.purchasePrice !== '' &&
                      receiveForm.sellingPrice !== '' &&
                      marginPercent !== null && (
                        <p className="text-xs text-muted-foreground">
                          Profit: {formatCurrency(profitPerUnit)} per unit (
                          {marginPercent.toFixed(0)}% on cost)
                        </p>
                      )}

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>Manufacturing date</Label>
                        <Input
                          type="date"
                          value={receiveForm.manufactureDate}
                          onChange={(e) =>
                            setReceiveForm({ ...receiveForm, manufactureDate: e.target.value })
                          }
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Expiry date</Label>
                        <Input
                          type="date"
                          value={receiveForm.expiryDate}
                          onChange={(e) =>
                            setReceiveForm({ ...receiveForm, expiryDate: e.target.value })
                          }
                          required
                        />
                      </div>
                    </div>

                    {expiryBeforeManufacture && (
                      <p className="flex items-start gap-2 rounded-md bg-red-50 p-2 text-sm text-destructive">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                        The expiry date must be after the manufacturing date.
                      </p>
                    )}
                    {!expiryBeforeManufacture && expiryAlreadyPassed && (
                      <p className="flex items-start gap-2 rounded-md bg-amber-50 p-2 text-sm text-amber-700">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                        This date has already passed. Double-check before you receive it.
                      </p>
                    )}

                    <div className="space-y-2">
                      <Label>Supplier (optional)</Label>
                      <Input
                        placeholder="Who delivered this?"
                        value={receiveForm.supplierName}
                        onChange={(e) =>
                          setReceiveForm({ ...receiveForm, supplierName: e.target.value })
                        }
                      />
                    </div>

                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setReceiveForm(initialReceive)}
                        disabled={submitting}
                      >
                        Clear form
                      </Button>
                      <Button
                        type="submit"
                        className="flex-1"
                        disabled={submitting || !selectedMedicine || expiryBeforeManufacture}
                      >
                        {submitting ? 'Receiving…' : 'Receive stock'}
                      </Button>
                    </div>
                  </form>
                )}

                {/* ---------------- Adjust ---------------- */}
                {activeAction === 'adjust' && canAdjust && selectedBatch && (
                  <form onSubmit={handleAdjust} className="space-y-4">
                    <div className="space-y-2">
                      <Label>How many units to add or remove?</Label>
                      <Input
                        type="number"
                        step="1"
                        placeholder="Use a minus sign to remove, e.g. -3"
                        value={adjustment.quantity}
                        onChange={(e) =>
                          setAdjustment({ ...adjustment, quantity: e.target.value })
                        }
                        required
                      />
                      <FieldHelp>
                        Type <strong>5</strong> to add five units, or <strong>-5</strong> to
                        remove five.
                      </FieldHelp>
                    </div>

                    {adjustment.quantity !== '' && Number.isFinite(adjustDelta) && (
                      <div
                        className={`rounded-md border p-3 text-sm ${
                          adjustNewQty < 0 ? 'border-destructive/40 bg-red-50' : 'bg-muted/40'
                        }`}
                      >
                        {adjustNewQty < 0 ? (
                          <span className="text-destructive">
                            You can’t remove more than the {currentQty} unit(s) in this batch.
                          </span>
                        ) : (
                          <span>
                            This batch will change from <strong>{currentQty}</strong> to{' '}
                            <strong>{adjustNewQty}</strong> unit(s).
                          </span>
                        )}
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label>Reason</Label>
                      <Input
                        placeholder="Why are you changing the stock?"
                        value={adjustment.reason}
                        onChange={(e) =>
                          setAdjustment({ ...adjustment, reason: e.target.value })
                        }
                        required
                      />
                      <div className="flex flex-wrap gap-2 pt-1">
                        {reasonChips.map((chip) => (
                          <Button
                            key={chip}
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setAdjustment({ ...adjustment, reason: chip })}
                          >
                            {chip}
                          </Button>
                        ))}
                      </div>
                    </div>

                    <Button
                      type="submit"
                      className="w-full"
                      disabled={submitting || !selectedBatch || adjustInvalid}
                    >
                      {submitting ? 'Saving…' : 'Save adjustment'}
                    </Button>
                  </form>
                )}

                {/* ---------------- Transfer ---------------- */}
                {activeAction === 'transfer' && canTransfer && selectedBatch && (
                  <form onSubmit={handleTransfer} className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label>Quantity to transfer</Label>
                        <Button
                          type="button"
                          variant="link"
                          size="sm"
                          className="h-auto p-0"
                          onClick={() =>
                            setTransfer({ ...transfer, quantity: String(currentQty) })
                          }
                          disabled={currentQty <= 0}
                        >
                          Transfer all ({currentQty})
                        </Button>
                      </div>
                      <Input
                        type="number"
                        min="1"
                        max={currentQty}
                        step="1"
                        value={transfer.quantity}
                        onChange={(e) =>
                          setTransfer({ ...transfer, quantity: e.target.value })
                        }
                        required
                      />
                      {transfer.quantity !== '' && transferQty > currentQty ? (
                        <p className="text-xs text-destructive">
                          Only {currentQty} unit(s) are available in this batch.
                        </p>
                      ) : (
                        <FieldHelp>{currentQty} unit(s) available in this batch.</FieldHelp>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label>Where is it going?</Label>
                      <Input
                        placeholder="e.g. Branch B, Main pharmacy"
                        value={transfer.destination}
                        onChange={(e) =>
                          setTransfer({ ...transfer, destination: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Reference (optional)</Label>
                      <Input
                        placeholder="Transfer note or invoice number"
                        value={transfer.reference}
                        onChange={(e) =>
                          setTransfer({ ...transfer, reference: e.target.value })
                        }
                      />
                    </div>

                    <Button
                      type="submit"
                      className="w-full"
                      disabled={submitting || !selectedBatch || transferInvalid}
                    >
                      {submitting ? 'Transferring…' : 'Transfer stock'}
                    </Button>
                  </form>
                )}

                {/* ---------------- Movements ---------------- */}
                {activeAction === 'movements' && canViewMovements && selectedBatch && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-muted-foreground">
                        Everything that happened to this batch, newest first when available.
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => loadMovements()}
                        disabled={movementLoading || !selectedBatch}
                      >
                        <RefreshCw
                          className={`mr-2 h-4 w-4 ${movementLoading ? 'animate-spin' : ''}`}
                        />
                        Reload
                      </Button>
                    </div>

                    <div className="overflow-x-auto rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>What happened</TableHead>
                            <TableHead className="text-right">Units</TableHead>
                            <TableHead>Reference</TableHead>
                             <TableHead>Destination</TableHead>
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
                                  ? 'Loading history…'
                                  : 'Nothing has happened to this batch yet.'}
                              </TableCell>
                            </TableRow>
                          ) : (
                            movements.map((movement, index) => {
                              const outgoing = isOutgoingMovement(movement);
                              const rawQty =
                                movement.quantity ?? movement.quantity_changed;
                              const qty =
                                rawQty === undefined || rawQty === null
                                  ? '—'
                                  : Math.abs(Number(rawQty));
                              return (
                                <TableRow key={movement.id || index}>
                                  <TableCell className="text-xs">
                                    {formatDate(movement.createdAt || movement.created_at)}
                                  </TableCell>
                                  <TableCell className="text-xs">
                                    <span className="flex items-center gap-1.5">
                                      {outgoing ? (
                                        <ArrowUpCircle className="h-4 w-4 text-destructive" />
                                      ) : (
                                        <ArrowDownCircle className="h-4 w-4 text-green-600" />
                                      )}
                                      {friendlyType(movement)}
                                    </span>
                                  </TableCell>
                                  <TableCell
                                    className={`text-right text-xs font-medium ${
                                      outgoing ? 'text-destructive' : 'text-green-600'
                                    }`}
                                  >
                                    {qty === '—' ? '—' : `${outgoing ? '−' : '+'}${qty}`}
                                  </TableCell>
                                  <TableCell className="text-xs">
                                    {movement.reference || movement.reference_number || '—'}
                                  </TableCell>
                                  <TableCell className="text-xs">
                                    {movement.destination || movement.destination_branch || '—'}
                                  </TableCell>
                                </TableRow>
                              );
                            })
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                )}

                {/* Footer summary of the chosen batch */}
                {selectedBatch && activeAction !== 'receive' && (
                  <div className="space-y-1 border-t pt-3 text-xs text-muted-foreground">
                    <p>
                      <span className="font-medium text-foreground">
                        {medicineName(selectedMedicine)}
                      </span>{' '}
                      · batch {batchName(selectedBatch)}
                    </p>
                    <p>
                      {getBatchQuantity(selectedBatch)} unit(s) · cost{' '}
                      {formatCurrency(costOf(selectedBatch))} each ·{' '}
                      <span className={toneClass[expiryLabel(daysUntil(dateValue(selectedBatch))).tone]}>
                        {expiryLabel(daysUntil(dateValue(selectedBatch))).text}
                      </span>
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </section>
  );
};

/* -------------------------------------------------------------------------- */
/*  Page wrapper                                                              */
/* -------------------------------------------------------------------------- */

export const StockManagementPage = () => {
  const { user, tenantId } = useAuth();
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const isOwner =
    String(user?.role || user?.user_role || '').toUpperCase() === 'OWNER';

  const loadInventory = async () => {
    setLoading(true);
    try {
      const result = isOwner
        ? await ownerService.getInventory()
        : await storekeeperService.getInventory();
      setMedicines(unwrapList(result));
    } catch (error) {
      console.error('Failed to load inventory for stock management:', error);
      toast.error(errorMessage(error, "We couldn't load your inventory. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOwner, tenantId]);

  return (
    <DashboardLayout>
      {loading && medicines.length === 0 ? (
        <div className="p-6 text-sm text-muted-foreground">Loading your medicines…</div>
      ) : (
        <StockManagementPanel inventory={medicines} onInventoryRefresh={loadInventory} />
      )}
    </DashboardLayout>
  );
};

export default StockManagementPage;