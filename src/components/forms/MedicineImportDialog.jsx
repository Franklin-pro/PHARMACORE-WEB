import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  Loader2,
  ShieldAlert,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { medicineImportService } from '../../services/medicineImport.service';

const TARGET_FIELDS = [
  ['Medicine Name', 'medicine_name'],
  ['Generic Name', 'generic_name'],
  ['Category', 'category'],
  ['Strength', 'strength'],
  ['Dosage Form', 'dosage_form'],
  ['Manufacturer', 'manufacturer'],
  ['Barcode', 'barcode'],
  ['Batch Number', 'batch_number'],
  ['Manufacturing Date', 'manufacturing_date'],
  ['Expiry Date', 'expiry_date'],
  ['Quantity', 'quantity'],
  ['Cost Price', 'cost_price'],
  ['Selling Price', 'selling_price'],
  ['Supplier', 'supplier'],
  ['Unit', 'unit'],
  ['Ignore Column', 'ignore'],
];

const STEPS = [
  ['upload', 'Upload'],
  ['analyzing', 'Analyze'],
  ['mapping', 'Map fields'],
  ['review', 'Review'],
  ['errors', 'Fix errors'],
  ['confirmation', 'Confirm import'],
  ['success', 'Complete'],
];

const normalize = (value) => String(value || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
const fieldLabel = (field) => TARGET_FIELDS.find(([, value]) => value === field)?.[0] || field;
const pick = (...values) => values.find((value) => value !== undefined && value !== null);
const countValue = (fallback, ...values) => {
  const value = values.find((candidate) =>
    typeof candidate === 'number' ||
    (typeof candidate === 'string' && candidate.trim() !== '' && Number.isFinite(Number(candidate)))
  );
  return value === undefined ? fallback : Number(value);
};

const inferredField = (header) => {
  const key = normalize(header);
  const aliases = {
    medicine: 'medicine_name', medicine_name: 'medicine_name', product: 'medicine_name',
    productname: 'medicine_name', drug: 'medicine_name', drugname: 'medicine_name',
    generic: 'generic_name', genericname: 'generic_name',
    category: 'category', therapeuticclass: 'category',
    strength: 'strength', dosageform: 'dosage_form', form: 'dosage_form',
    manufacturer: 'manufacturer', brand: 'medicine_name', barcode: 'barcode', upc: 'barcode',
    batch: 'batch_number', batchno: 'batch_number', batchnumber: 'batch_number',
    lot: 'batch_number', lotcode: 'batch_number', lotnumber: 'batch_number',
    mfgdate: 'manufacturing_date', manufacturingdate: 'manufacturing_date',
    expiry: 'expiry_date', expiration: 'expiry_date', expirationdate: 'expiry_date',
    expirydate: 'expiry_date', expdate: 'expiry_date',
    quantity: 'quantity', qty: 'quantity', qoh: 'quantity', qtyonhand: 'quantity',
    stock: 'quantity', stockquantity: 'quantity',
    cost: 'cost_price', costprice: 'cost_price', unitcost: 'cost_price',
    purchaseprice: 'cost_price', buyingprice: 'cost_price',
    sellingprice: 'selling_price', saleprice: 'selling_price', retailprice: 'selling_price',
    price: 'selling_price', rate: 'selling_price',
    supplier: 'supplier', suppliername: 'supplier', unit: 'unit',
  };
  return aliases[key] || '';
};

const errorMessage = (error) =>
  error.response?.data?.detail ||
  error.response?.data?.message ||
  error.response?.data?.error ||
  error.message ||
  'The import could not be completed.';

const getSessionId = (data) =>
  pick(data?.session_id, data?.sessionId, data?.id, data?.session?.id, data?.session?.session_id);

const getColumns = (data) => {
  const columns = pick(data?.detected_columns, data?.detectedColumns, data?.columns, data?.session?.columns);
  if (!Array.isArray(columns)) return [];
  return columns.map((column) => {
    if (typeof column === 'string') {
      const suggested = inferredField(column);
      const confidence = suggested && !(suggested === 'selling_price' && ['price', 'rate'].includes(normalize(column)))
        ? 'high'
        : 'low';
      return { name: column, target: suggested, confidence };
    }
    const name = pick(column.name, column.header, column.source_column, column.sourceColumn, column.column);
    if (!name) return null;
    const suggested = inferredField(name);
    const target = pick(column.target_field, column.targetField, column.suggested_field, column.suggestedField) || suggested;
    const inferredConfidence = suggested && !(suggested === 'selling_price' && ['price', 'rate'].includes(normalize(name)))
      ? 'high'
      : 'low';
    return {
      name: String(name),
      target: target || 'ignore',
      confidence: pick(column.confidence, column.confidence_level, inferredConfidence),
    };
  }).filter(Boolean);
};

const normalizeConfidence = (confidence) => {
  if (typeof confidence === 'number') {
    return confidence >= 0.8 ? 'high' : confidence >= 0.5 ? 'medium' : 'low';
  }
  const value = String(confidence || '').toLowerCase();
  if (value.includes('high') || value.includes('certain')) return 'high';
  if (value.includes('medium') || value.includes('moderate')) return 'medium';
  return 'low';
};

const recordData = (record) => pick(record?.mapped_data, record?.mappedData, record?.data, record) || {};
const recordName = (record) => {
  const data = recordData(record);
  return pick(data.medicine_name, data.medicineName, data.name, data.brand_name, data.brandName, record?.medicine?.name, record?.medicine_name, record?.medicineName, 'Unnamed medicine');
};
const recordValue = (record, field) => {
  const data = recordData(record);
  const keys = {
    batch_number: ['batch_number', 'batchNumber', 'batch'],
    quantity: ['quantity', 'qty'],
    cost_price: ['cost_price', 'costPrice', 'purchase_price', 'purchasePrice'],
    selling_price: ['selling_price', 'sellingPrice', 'sale_price', 'salePrice'],
    expiry_date: ['expiry_date', 'expiryDate', 'expiration_date'],
    manufacturing_date: ['manufacturing_date', 'manufacturingDate', 'manufacture_date'],
    medicine_name: ['medicine_name', 'medicineName', 'name', 'brand_name', 'brandName'],
    generic_name: ['generic_name', 'genericName'],
  };
  return pick(...(keys[field] || [field]).map((key) => data[key]), record?.[field]);
};
const recordIssues = (record, key) => {
  const value = record?.[key] ?? recordData(record)?.[key];
  if (Array.isArray(value)) return value.map((issue) => typeof issue === 'string' ? issue : issue?.message || JSON.stringify(issue));
  return value ? [String(value)] : [];
};
const recordId = (record, index) => String(pick(record.id, record.record_id, record.recordId, record.row_number, record.rowNumber, `record-${index}`));
const isRecordValid = (record) => {
  const status = String(record.status || '').toLowerCase();
  if (['error', 'invalid', 'failed', 'rejected'].includes(status)) return false;
  return record.is_valid === true || record.isValid === true || status === 'valid' || (record.is_valid === undefined && record.isValid === undefined && !recordIssues(record, 'errors').length);
};

const getPreviewRecords = (data) => {
  const records = pick(data?.records, data?.rows, data?.preview, data?.results);
  return Array.isArray(records) ? records : [];
};

const formatSize = (size) => {
  if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

const groupByMedicine = (records) => {
  const groups = new Map();
  records.forEach((record, index) => {
    const name = String(recordName(record));
    const key = name.trim().toLowerCase();
    if (!groups.has(key)) groups.set(key, { name, records: [] });
    groups.get(key).records.push({ record, index });
  });
  return [...groups.values()];
};

export const MedicineImportDialog = ({ open, onOpenChange, tenantId, onImported }) => {
  const fileInput = useRef(null);
  const [file, setFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [sessionId, setSessionId] = useState('');
  const [stage, setStage] = useState('upload');
  const [columns, setColumns] = useState([]);
  const [mapping, setMapping] = useState({});
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState({});
  const [pricingMode, setPricingMode] = useState('file');
  const [markup, setMarkup] = useState('20');
  const [previewDirty, setPreviewDirty] = useState(false);
  const [missingBatchStrategy, setMissingBatchStrategy] = useState('manual');
  const [capabilities, setCapabilities] = useState({});
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const validRecords = useMemo(() => records.filter(isRecordValid), [records]);
  const invalidRecords = useMemo(() => records.filter((record) => !isRecordValid(record)), [records]);
  const warningCount = useMemo(() => records.reduce((total, record) => total + recordIssues(record, 'warnings').length, 0), [records]);
  const missingBatchCount = useMemo(
    () => records.filter((record) => !String(recordValue(record, 'batch_number') || '').trim()).length,
    [records]
  );
  const missingPriceCount = useMemo(
    () => new Set(records
      .filter((record) => !String(recordValue(record, 'selling_price') || '').trim())
      .map((record) => String(recordName(record)).trim().toLowerCase())
    ).size,
    [records]
  );
  const groups = useMemo(() => groupByMedicine(records), [records]);
  const confidenceLabel = (column) => normalizeConfidence(column.confidence);
  const hasMappedSellingPrice = columns.some((column) => mapping[column.name] === 'selling_price');

  const reset = () => {
    setFile(null);
    setUploadProgress(0);
    setSessionId('');
    setStage('upload');
    setColumns([]);
    setMapping({});
    setRecords([]);
    setSummary({});
    setPricingMode('file');
    setMarkup('20');
    setPreviewDirty(false);
    setMissingBatchStrategy('manual');
    setCapabilities({});
    setResult(null);
    setBusy(false);
    setError('');
    if (fileInput.current) fileInput.current.value = '';
  };

  const runRequest = async (request) => {
    setBusy(true);
    setError('');
    try {
      return await request();
    } catch (requestError) {
      if (requestError.response?.status === 403) {
        setStage('permission');
        setError('You do not have permission to import medicines. Ask your pharmacy owner to grant medicine.import access.');
      } else {
        const message = errorMessage(requestError);
        setError(message);
        setStage((current) => current === 'analyzing' ? 'upload' : current);
        toast.error(message);
      }
      return null;
    } finally {
      setBusy(false);
    }
  };

  const handleFile = (event) => {
    const selected = event.target.files?.[0];
    if (!selected) return;
    const extension = selected.name.split('.').pop()?.toLowerCase();
    if (!['xlsx', 'csv', 'pdf'].includes(extension)) {
      toast.error('Choose an Excel (.xlsx), CSV, or PDF file.');
      event.target.value = '';
      return;
    }
    setFile(selected);
    setUploadProgress(0);
    setError('');
  };

  const analyzeFile = async () => {
    if (!file || busy) return;
    setStage('analyzing');
    setUploadProgress(0);
    const uploaded = await runRequest(() =>
      medicineImportService.createSession(file, setUploadProgress)
    );
    if (!uploaded) return;
    const id = getSessionId(uploaded);
    if (!id) {
      setStage('upload');
      setError('The import service did not return an import session ID.');
      toast.error('The import service did not return an import session ID.');
      return;
    }
    setSessionId(String(id));
    setUploadProgress(100);

    const analyzed = await runRequest(() => medicineImportService.analyze(String(id)));
    if (!analyzed) return;
    const detected = getColumns(analyzed);
    if (detected.length === 0) {
      setStage('upload');
      const message = 'No columns were detected. Try another file or check that it contains a readable header row.';
      setError(message);
      toast.error(message);
      return;
    }
    const nextMapping = Object.fromEntries(detected.map((column) => [column.name, column.target]));
    setColumns(detected);
    setMapping(nextMapping);
    setCapabilities(analyzed.capabilities || analyzed.session?.capabilities || {});
    setPricingMode(detected.some((column) => column.target === 'selling_price') ? 'file' : 'markup');
    setStage('mapping');
  };

  const makeMappingPayload = () => ({
    mapping: columns.map((column) => ({
      source_column: column.name,
      target_field: mapping[column.name] || 'ignore',
    })),
    pricing: {
      method: pricingMode,
      markup_percent: Number(markup),
    },
    missing_batch_number_strategy: missingBatchStrategy,
    tenant_id: tenantId,
  });

  const refreshPreview = async () => {
    if (!sessionId || busy) return;
    const updated = await runRequest(() => medicineImportService.updateMapping(sessionId, makeMappingPayload()));
    if (!updated) return;
    const preview = await runRequest(() => medicineImportService.getPreview(sessionId));
    if (!preview) return;
    const previewRecords = getPreviewRecords(preview);
    setRecords(previewRecords);
    setSummary(preview.summary || preview.counts || {});
    setCapabilities(preview.capabilities || updated.capabilities || capabilities);
    setPreviewDirty(false);
    setStage('review');
  };

  const showPricing = (mode) => {
    setPricingMode(mode);
    setPreviewDirty(true);
    setError('');
  };

  const generateMissingBatches = async () => {
    if (!sessionId || busy) return;
    setMissingBatchStrategy('generate');
    const updated = await runRequest(() =>
      medicineImportService.updateMapping(sessionId, {
        ...makeMappingPayload(),
        missing_batch_number_strategy: 'generate',
      })
    );
    if (!updated) return;
    const preview = await runRequest(() => medicineImportService.getPreview(sessionId));
    if (!preview) return;
    setRecords(getPreviewRecords(preview));
    setSummary(preview.summary || preview.counts || {});
    setPreviewDirty(false);
  };

  const saveRecord = async (record, index, field, value) => {
    if (!sessionId || !capabilities.edit_records) return;
    const id = recordId(record, index);
    const saved = await runRequest(() => medicineImportService.updateRecord(sessionId, id, { [field]: value }));
    if (!saved) return;
    const preview = await runRequest(() => medicineImportService.getPreview(sessionId));
    if (!preview) return;
    setRecords(getPreviewRecords(preview));
    setSummary(preview.summary || preview.counts || {});
  };

  const removeRecord = async (record, index) => {
    if (!sessionId || !capabilities.remove_records) return;
    const removed = await runRequest(() => medicineImportService.removeRecord(sessionId, recordId(record, index)));
    if (!removed) return;
    const preview = await runRequest(() => medicineImportService.getPreview(sessionId));
    if (!preview) return;
    setRecords(getPreviewRecords(preview));
    setSummary(preview.summary || preview.counts || {});
  };

  const confirmImport = async () => {
    if (!sessionId || busy || validRecords.length === 0) return;
    const imported = await runRequest(() => medicineImportService.confirm(sessionId));
    if (!imported) return;
    setResult(imported);
    setStage('success');
    toast.success('Import completed successfully.');
    await onImported?.();
  };

  const closeDialog = (nextOpen) => {
    if (!nextOpen && !busy) reset();
    onOpenChange(nextOpen);
  };

  const totalRows = countValue(records.length, summary.total, summary.total_records, summary.totalRecords, summary.total_count, summary.records_count);
  const validCount = countValue(validRecords.length, summary.valid, summary.valid_records, summary.validRecords, summary.valid_count);
  const warningSummary = countValue(warningCount, summary.warning_count, summary.warningCount, summary.warnings);
  const errorCount = countValue(invalidRecords.length, summary.error_count, summary.errorCount, summary.errors);
  const newMedicineCount = countValue(null, summary.new_medicines, summary.newMedicines, summary.new_medicine_count);
  const existingMedicineCount = countValue(null, summary.existing_medicines, summary.existingMedicines, summary.existing_medicine_count);
  const newBatchCount = countValue(null, summary.new_batches, summary.newBatches, summary.new_batch_count);
  const markupValid = Number.isFinite(Number(markup)) && Number(markup) >= 0;

  return (
    <Dialog open={open} onOpenChange={closeDialog}>
      <DialogContent className="max-h-[94vh] max-w-7xl overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-xl">Smart Medicine Import</DialogTitle>
          <DialogDescription>
            Import your existing medicine file. Upload the inventory file you already use. PharmaLinkr will detect and organize the information automatically.
            <span className="mt-1 block">Supported: Excel (.xlsx), CSV, PDF. Scanned PDFs can be read when backend OCR is available.</span>
          </DialogDescription>
        </DialogHeader>

        {stage !== 'permission' && (
          <nav aria-label="Import progress" className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
            {STEPS.map(([key, label], index) => {
              const activeIndex = STEPS.findIndex(([step]) => step === stage);
              const complete = activeIndex > index;
              return (
                <div key={key} className={`rounded-md border px-2 py-2 text-center text-xs ${stage === key ? 'border-primary bg-primary/5 font-medium text-primary' : complete ? 'border-green-200 text-green-700' : 'text-muted-foreground'}`}>
                  {complete ? '✓ ' : `${index + 1}. `}{label}
                </div>
              );
            })}
          </nav>
        )}

        {error && stage !== 'permission' && <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}

        {stage === 'upload' && (
          <section className="space-y-4">
            <div
              className="rounded-lg border-2 border-dashed p-6 text-center sm:p-10"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                const dropped = event.dataTransfer.files?.[0];
                if (dropped) handleFile({ target: { files: [dropped], value: '' } });
              }}
            >
              <Upload className="mx-auto h-9 w-9 text-primary" />
              <h3 className="mt-3 font-semibold">Import your existing medicine file</h3>
              <p className="mx-auto mt-1 max-w-xl text-sm text-muted-foreground">
                Upload the inventory file you already use. There is no need to change or reformat it.
              </p>
              <input ref={fileInput} type="file" accept=".xlsx,.csv,.pdf" className="sr-only" onChange={handleFile} />
              <Button type="button" variant="outline" className="mt-4" onClick={() => fileInput.current?.click()}>
                <Upload className="mr-2 h-4 w-4" />Choose a file
              </Button>
              <p className="mt-2 text-xs text-muted-foreground">Excel, CSV or PDF</p>
            </div>
            {file && (
              <Card>
                <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    {file.name.toLowerCase().endsWith('.pdf') ? <FileText className="h-5 w-5 shrink-0 text-primary" /> : <FileSpreadsheet className="h-5 w-5 shrink-0 text-primary" />}
                    <div className="min-w-0">
                      <p className="truncate font-medium">{file.name}</p>
                      <p className="text-sm text-muted-foreground">{formatSize(file.size)} · {file.name.split('.').pop()?.toUpperCase()} file</p>
                    </div>
                  </div>
                  <Button type="button" size="icon" variant="ghost" aria-label="Remove file" onClick={() => { setFile(null); if (fileInput.current) fileInput.current.value = ''; }}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            )}
            <DialogFooter>
              <Button type="button" onClick={analyzeFile} disabled={!file || busy}>
                {busy ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Uploading…</> : 'Analyze File'}
              </Button>
            </DialogFooter>
          </section>
        )}

        {stage === 'analyzing' && (
          <section aria-live="polite" className="space-y-4 py-4">
            <div className="flex items-center gap-3">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <div>
                <h3 className="font-semibold">Analyzing your file…</h3>
                <p className="text-sm text-muted-foreground">{file?.name} · {uploadProgress}% uploaded</p>
              </div>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full bg-primary transition-all" style={{ width: `${Math.max(5, uploadProgress)}%` }} />
            </div>
            <ol className="space-y-3 rounded-md border p-4 text-sm">
              <li className="flex items-center gap-2 text-green-700"><Check className="h-4 w-4" />File uploaded</li>
              <li className="flex items-center gap-2 text-green-700"><Check className="h-4 w-4" />Reading data</li>
              <li className="flex items-center gap-2 text-primary"><Loader2 className="h-4 w-4 animate-spin" />Detecting columns and mapping medicine fields</li>
              <li className="flex items-center gap-2 text-muted-foreground"><span className="ml-1 h-2 w-2 rounded-full bg-muted-foreground" />Validating records</li>
            </ol>
          </section>
        )}

        {stage === 'mapping' && (
          <section className="space-y-4">
            <div>
              <h3 className="font-semibold">Check how your columns were understood</h3>
              <p className="text-sm text-muted-foreground">Change any suggestion that does not match your file. Columns can be ignored if they are not needed.</p>
            </div>
            <div className="overflow-x-auto rounded-md border">
              <Table>
                <TableHeader><TableRow><TableHead>Your file</TableHead><TableHead>PharmaLinkr field</TableHead><TableHead>Confidence</TableHead></TableRow></TableHeader>
                <TableBody>
                  {columns.map((column) => {
                    const confidence = confidenceLabel(column);
                    return (
                      <TableRow key={column.name}>
                        <TableCell className="min-w-40 font-medium">{column.name}</TableCell>
                        <TableCell className="min-w-52">
                          <Select value={mapping[column.name] || 'ignore'} onValueChange={(value) => {
                            setMapping((current) => ({ ...current, [column.name]: value }));
                            if (value === 'selling_price' && pricingMode === 'markup') setPricingMode('file');
                          }}>
                            <SelectTrigger aria-label={`Map ${column.name}`}><SelectValue /></SelectTrigger>
                            <SelectContent>{TARGET_FIELDS.map(([label, value]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          {confidence === 'high'
                            ? <Badge variant="secondary" className="text-green-700">✓ High confidence</Badge>
                            : <Badge variant="outline" className="border-amber-300 text-amber-700">⚠ Needs confirmation</Badge>}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
            {!hasMappedSellingPrice && (
              <div className="rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
                No selling price column is mapped. Choose how to price medicines before continuing.
                <div role="radiogroup" aria-label="Pricing method" className="mt-3 space-y-3">
                  <label className="flex cursor-pointer items-center gap-2"><input type="radio" name="pricing-method" checked={pricingMode === 'manual'} onChange={() => showPricing('manual')} />Enter manually</label>
                  <label className="flex cursor-pointer items-center gap-2"><input type="radio" name="pricing-method" checked={pricingMode === 'markup'} onChange={() => showPricing('markup')} />Calculate using markup</label>
                </div>
                {pricingMode === 'markup' && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Label htmlFor="import-markup">Markup</Label>
                    <Input id="import-markup" type="number" min="0" step="0.01" className="w-24 bg-white" value={markup} onChange={(event) => { setMarkup(event.target.value); setPreviewDirty(true); }} />
                    <span>%</span>
                    <p className="basis-full">Example: Cost Price 1,000 RWF + {markup || 0}% = Selling Price {(1000 * (1 + (Number(markup) || 0) / 100)).toLocaleString()} RWF</p>
                  </div>
                )}
              </div>
            )}
            <DialogFooter className="gap-2 sm:justify-between">
              <Button variant="outline" onClick={() => { reset(); }}>Choose another file</Button>
              <Button onClick={refreshPreview} disabled={busy || (pricingMode === 'markup' && !markupValid)}>
                {busy ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Preparing preview…</> : 'Review preview'}
              </Button>
            </DialogFooter>
          </section>
        )}

        {stage === 'review' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold">Import preview</h3>
                <p className="text-sm text-muted-foreground">{totalRows} records detected · medicines with multiple batches are grouped together</p>
              </div>
              <Button variant="outline" onClick={() => setStage('mapping')}>Fix mapping</Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Card><CardContent className="flex items-center gap-2 p-3 text-sm"><CheckCircle2 className="h-4 w-4 text-green-600" /><strong>{validCount}</strong> valid</CardContent></Card>
              <Card><CardContent className="flex items-center gap-2 p-3 text-sm"><AlertTriangle className="h-4 w-4 text-amber-600" /><strong>{warningSummary}</strong> warnings</CardContent></Card>
              <Card><CardContent className="flex items-center gap-2 p-3 text-sm"><XCircle className="h-4 w-4 text-destructive" /><strong>{errorCount}</strong> errors</CardContent></Card>
            </div>
            {missingPriceCount > 0 && (
              <div className="space-y-3 rounded-md border border-amber-300 p-4">
                <p className="text-sm font-medium">Selling price is missing for {missingPriceCount} medicines.</p>
                <div role="radiogroup" aria-label="Pricing method" className="space-y-2 text-sm">
                  <label className="flex cursor-pointer items-center gap-2"><input type="radio" name="review-pricing" checked={pricingMode === 'manual'} onChange={() => showPricing('manual')} />Enter manually</label>
                  <label className="flex cursor-pointer items-center gap-2"><input type="radio" name="review-pricing" checked={pricingMode === 'markup'} onChange={() => showPricing('markup')} />Calculate using markup</label>
                </div>
                {pricingMode === 'markup' && (
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <Label htmlFor="review-markup">Markup</Label>
                    <Input id="review-markup" type="number" min="0" step="0.01" className="w-24" value={markup} onChange={(event) => { setMarkup(event.target.value); setPreviewDirty(true); }} />
                    <span>% · Cost Price 1,000 RWF → Selling Price {(1000 * (1 + (Number(markup) || 0) / 100)).toLocaleString()} RWF</span>
                  </div>
                )}
                <Button variant="outline" size="sm" onClick={refreshPreview} disabled={busy || (pricingMode === 'markup' && !markupValid)}>
                  {pricingMode === 'markup' ? 'Update prices' : 'Update preview'}
                </Button>
              </div>
            )}
            {missingBatchCount > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-amber-300 p-4">
                <div>
                  <p className="text-sm font-medium">{missingBatchCount} records have no batch number.</p>
                  <p className="text-xs text-muted-foreground">Generated numbers will be clearly marked as system-generated.</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setStage('errors')}>Fix manually</Button>
                  <Button size="sm" onClick={generateMissingBatches} disabled={busy}>
                    {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}Generate internal batch numbers
                  </Button>
                </div>
              </div>
            )}
            <div className="max-h-[42vh] overflow-auto rounded-md border">
              <Table>
                <TableHeader><TableRow><TableHead>Medicine / batches</TableHead><TableHead>Batch</TableHead><TableHead>Quantity</TableHead><TableHead>Cost price</TableHead><TableHead>Selling price</TableHead><TableHead>Expiry</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                <TableBody>
                  {groups.map((group) => group.records.map(({ record, index }, groupIndex) => {
                    const issues = recordIssues(record, 'errors');
                    const warnings = recordIssues(record, 'warnings');
                    const generated = record.batch_number_generated || record.batchNumberGenerated || recordData(record).batch_number_generated;
                    const fileSellingPrice = recordValue(record, 'selling_price');
                    const costPrice = Number(recordValue(record, 'cost_price'));
                    const calculatedSellingPrice = !fileSellingPrice &&
                      pricingMode === 'markup' &&
                      Number.isFinite(costPrice) &&
                      markupValid
                      ? Math.round(costPrice * (1 + Number(markup) / 100) * 100) / 100
                      : null;
                    const generatedBatchNumber = recordValue(record, 'batch_number');
                    const priceSource = String(record.selling_price_source || record.sellingPriceSource || record.price_source || '').toLowerCase();
                    const priceWasCalculated = calculatedSellingPrice !== null ||
                      (pricingMode === 'markup' && ['markup', 'calculated'].includes(priceSource));
                    const isGeneratedBatch = generated ||
                      record.batch_number_source === 'system' ||
                      record.batchNumberSource === 'system' ||
                      (missingBatchStrategy === 'generate' && /^AUTO-\d{8}-\d{4,}$/i.test(String(generatedBatchNumber || '')));
                    return (
                      <TableRow key={recordId(record, index)} className={issues.length ? 'bg-destructive/5' : ''}>
                        <TableCell className="min-w-44">
                          {groupIndex === 0 ? <><p className="font-medium">{group.name}</p><p className="text-xs text-muted-foreground">{group.records.length} {group.records.length === 1 ? 'batch' : 'batches'}</p></> : <span className="pl-3 text-xs text-muted-foreground">↳ same medicine</span>}
                        </TableCell>
                        <TableCell>{generatedBatchNumber || '—'}{isGeneratedBatch && <span className="ml-1 block text-xs text-primary">System-generated</span>}</TableCell>
                        <TableCell>{recordValue(record, 'quantity') ?? '—'}</TableCell>
                        <TableCell>{recordValue(record, 'cost_price') ?? '—'}</TableCell>
                        <TableCell>
                          {(String(fileSellingPrice ?? '').trim() ? fileSellingPrice : calculatedSellingPrice) ?? '—'}
                          {priceWasCalculated && <span className="ml-1 block text-xs text-primary">Calculated at {markup}% markup</span>}
                        </TableCell>
                        <TableCell>{recordValue(record, 'expiry_date') || '—'}</TableCell>
                        <TableCell className="min-w-36">
                          {issues.length ? <span className="text-xs text-destructive">{issues.join(' ')}</span>
                            : warnings.length ? <span className="text-xs text-amber-700">{warnings.join(' ')}</span>
                              : <Badge variant="secondary">✓ Valid</Badge>}
                        </TableCell>
                      </TableRow>
                    );
                  }))}
                  {records.length === 0 && <TableRow><TableCell colSpan={7} className="py-8 text-center text-muted-foreground">The import service returned no records to review.</TableCell></TableRow>}
                </TableBody>
              </Table>
            </div>
            {invalidRecords.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-destructive/5 p-4">
                <p className="text-sm text-destructive">{invalidRecords.length} records need attention. Errors will not be silently ignored.</p>
                <Button variant="outline" onClick={() => setStage('errors')}>Fix errors</Button>
              </div>
            )}
            <DialogFooter className="gap-2 sm:justify-between">
              <Button variant="outline" onClick={() => setStage('mapping')}>Back to mapping</Button>
              {previewDirty && <p role="status" className="self-center text-xs text-amber-700">Update the preview to apply your pricing changes.</p>}
              <Button onClick={() => setStage('confirmation')} disabled={validRecords.length === 0 || busy || previewDirty}>Continue to confirmation</Button>
            </DialogFooter>
          </section>
        )}

        {stage === 'errors' && (
          <section className="space-y-4">
            <div>
              <h3 className="font-semibold">Fix errors before import</h3>
              <p className="text-sm text-muted-foreground">Invalid records are excluded until corrected or removed. You can adjust the column mapping and review the file again.</p>
            </div>
            <div className="space-y-3">
              {invalidRecords.map((record) => {
                const index = records.indexOf(record);
                const errors = recordIssues(record, 'errors');
                const sourceRow = pick(record.row_number, record.rowNumber, record.source_row, record.sourceRow, index + 1);
                return (
                  <Card key={recordId(record, index)}>
                    <CardContent className="space-y-2 p-4">
                      <p className="font-medium">Row {sourceRow} · {recordName(record)}</p>
                      {errors.length ? errors.map((issue, issueIndex) => <p key={issueIndex} className="text-sm text-destructive">✕ {issue}</p>) : <p className="text-sm text-destructive">✕ Record needs correction.</p>}
                      {capabilities.edit_records && (
                        <div className="grid gap-2 sm:grid-cols-3">
                          {['batch_number', 'quantity', 'cost_price', 'selling_price', 'expiry_date'].map((field) => {
                            const value = recordValue(record, field);
                            return (
                              <label key={field} className="text-xs text-muted-foreground">
                                {fieldLabel(field)}
                                <Input
                                  type={field === 'expiry_date' ? 'date' : ['quantity', 'cost_price', 'selling_price'].includes(field) ? 'number' : 'text'}
                                  defaultValue={value ?? ''}
                                  aria-label={`Edit ${fieldLabel(field)} on row ${sourceRow}`}
                                  onBlur={(event) => String(event.target.value) !== String(value ?? '') && saveRecord(record, index, field, event.target.value)}
                                />
                              </label>
                            );
                          })}
                        </div>
                      )}
                      {capabilities.remove_records && (
                        <Button variant="outline" size="sm" onClick={() => removeRecord(record, index)} disabled={busy}>
                          <Trash2 className="mr-2 h-4 w-4" />Remove invalid row
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
              {invalidRecords.length === 0 && <p className="rounded-md border p-4 text-sm text-green-700">There are no invalid records left.</p>}
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <Button variant="outline" onClick={() => setStage('mapping')}>Fix mapping</Button>
              <Button onClick={() => setStage('review')}>Back to review</Button>
            </div>
          </section>
        )}

        {stage === 'confirmation' && (
          <section className="space-y-4">
            <div>
              <h3 className="font-semibold">Confirm medicine import</h3>
              <p className="text-sm text-muted-foreground">Nothing will be imported until you select Confirm Import.</p>
            </div>
            <Card>
              <CardHeader><CardTitle className="text-base">You are about to import</CardTitle></CardHeader>
              <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
                <p><strong>{totalRows}</strong> records</p>
                <p><strong>{validCount}</strong> valid</p>
                <p><strong>{warningSummary}</strong> warnings</p>
                <p><strong>{invalidRecords.length}</strong> excluded</p>
                <p><strong>{newMedicineCount ?? '—'}</strong> new medicines</p>
                <p><strong>{existingMedicineCount ?? '—'}</strong> existing medicines</p>
                <p><strong>{newBatchCount ?? '—'}</strong> new batches</p>
                <p>{pricingMode === 'markup' ? `${markup}% markup for records without selling price` : pricingMode === 'manual' ? 'Selling prices will be entered manually' : 'Selling prices from the file will be used'}</p>
              </CardContent>
            </Card>
            {pricingMode === 'markup' && (
              <div className="rounded-md border bg-muted/40 p-4 text-sm">
                <p className="font-medium">Calculated selling price preview</p>
                <p className="mt-1">Cost Price: 1,000 RWF · Markup: {markup}% · Selling Price: {(1000 * (1 + (Number(markup) || 0) / 100)).toLocaleString()} RWF</p>
              </div>
            )}
            <DialogFooter className="gap-2 sm:justify-between">
              <Button variant="outline" onClick={() => setStage('review')}>Cancel</Button>
              <Button onClick={confirmImport} disabled={busy || validRecords.length === 0}>
                {busy ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Importing…</> : 'Confirm Import'}
              </Button>
            </DialogFooter>
          </section>
        )}

        {stage === 'success' && (
          <section className="space-y-4 py-4 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-green-600" />
            <div>
              <h3 className="text-lg font-semibold">Import completed</h3>
              <p className="text-sm text-muted-foreground">{pick(result?.records_processed, result?.recordsProcessed, result?.processed, totalRows)} records processed</p>
            </div>
            <div className="mx-auto grid max-w-2xl gap-3 text-sm sm:grid-cols-3">
              <Card><CardContent className="p-3"><strong>{pick(result?.new_medicines, result?.newMedicines, newMedicineCount) ?? '—'}</strong><p className="text-muted-foreground">new medicines</p></CardContent></Card>
              <Card><CardContent className="p-3"><strong>{pick(result?.updated_medicines, result?.updatedMedicines, existingMedicineCount) ?? '—'}</strong><p className="text-muted-foreground">existing medicines updated</p></CardContent></Card>
              <Card><CardContent className="p-3"><strong>{pick(result?.batches_created, result?.batchesCreated, newBatchCount) ?? '—'}</strong><p className="text-muted-foreground">batches created</p></CardContent></Card>
            </div>
            <DialogFooter className="justify-center gap-2 sm:justify-center">
              <Button variant="outline" onClick={() => { reset(); onOpenChange(false); }}>View Inventory</Button>
              <Button onClick={reset}>Import Another File</Button>
            </DialogFooter>
          </section>
        )}

        {stage === 'permission' && (
          <section role="alert" className="space-y-4 py-6 text-center">
            <ShieldAlert className="mx-auto h-12 w-12 text-destructive" />
            <div>
              <h3 className="text-lg font-semibold">Permission denied</h3>
              <p className="mx-auto mt-1 max-w-lg text-sm text-muted-foreground">{error || 'You do not have permission to import medicines. Ask your pharmacy owner to grant medicine.import access.'}</p>
            </div>
            <DialogFooter className="justify-center sm:justify-center">
              <Button variant="outline" onClick={() => { reset(); onOpenChange(false); }}>Close</Button>
            </DialogFooter>
          </section>
        )}
      </DialogContent>
    </Dialog>
  );
};
