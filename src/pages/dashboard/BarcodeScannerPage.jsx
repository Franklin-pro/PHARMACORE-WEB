import { useCallback, useState } from 'react';
import { AlertCircle, CheckCircle2, PackageSearch, ScanBarcode } from 'lucide-react';
import { BarcodeScanner } from '../../components/barcode/BarcodeScanner';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Badge } from '../../components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { barcodeService } from '../../services/barcode.service';

const getMedicineFromResponse = (response) => {
  if (!response || response.found === false || response.success === false) {
    return null;
  }

  const candidates = [
    response.medicine,
    response.data?.medicine,
    response.data,
    response.result,
    response,
  ];

  return candidates.find((candidate) =>
    candidate &&
    typeof candidate === 'object' &&
    !Array.isArray(candidate) &&
    ['id', 'name', 'medicine_name', 'generic_name', 'barcode', 'sku'].some((key) => candidate[key] != null)
  ) || null;
};

const getMedicineName = (medicine) =>
  medicine.name || medicine.medicine_name || medicine.brand_name || medicine.generic_name || 'Medicine';

const medicineDetails = [
  ['Generic name', 'generic_name'],
  ['Brand', 'brand_name'],
  ['Barcode', 'barcode'],
  ['SKU', 'sku'],
  ['Strength', 'strength'],
  ['Dosage form', 'dosage_form'],
  ['Category', 'category'],
  ['Manufacturer', 'manufacturer'],
  ['Available stock', 'quantity'],
  ['Unit', 'unit'],
  ['Selling price', 'selling_price'],
  ['Expiry date', 'expiry_date'],
];

export const BarcodeScannerPage = () => {
  const [status, setStatus] = useState('idle');
  const [medicine, setMedicine] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const lookupBarcode = useCallback(async (barcode) => {
    setStatus('loading');
    setMedicine(null);
    setErrorMessage('');

    try {
      const response = await barcodeService.lookup(barcode);
      const result = getMedicineFromResponse(response);
      setMedicine(result);
      setStatus(result ? 'found' : 'notFound');
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error.response?.data?.detail ||
        error.response?.data?.message ||
        error.message ||
        'Unable to look up this barcode. Please try again.'
      );
    }
  }, []);

  const clearResult = () => {
    setMedicine(null);
    setStatus('idle');
    setErrorMessage('');
  };

  const details = medicineDetails
    .map(([label, key]) => [label, medicine?.[key]])
    .filter(([, value]) => value !== undefined && value !== null && value !== '');

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-primary/10 p-3 text-primary">
              <ScanBarcode className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Barcode Scanner</h1>
              <p className="mt-1 text-sm text-muted-foreground">Identify medicines instantly using a scanner or camera.</p>
            </div>
          </div>
          <Badge variant="outline" className="w-fit">Medicine lookup</Badge>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>Scan a medicine</CardTitle>
            <CardDescription>
              Use a keyboard-emulating scanner or your device camera to search the current pharmacy catalog.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <BarcodeScanner onScan={lookupBarcode} onClear={clearResult} loading={status === 'loading'} />
          </CardContent>
        </Card>

        {status === 'found' && medicine && (
          <Card className="border-emerald-200 dark:border-emerald-900">
            <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-xl">{getMedicineName(medicine)}</CardTitle>
                  <CardDescription className="mt-1">Medicine found in your catalog</CardDescription>
                </div>
              </div>
              <Badge className="bg-emerald-600 hover:bg-emerald-600">Found</Badge>
            </CardHeader>
            {details.length > 0 && (
              <CardContent>
                <dl className="grid grid-cols-1 gap-4 border-t pt-5 sm:grid-cols-2 lg:grid-cols-3">
                  {details.map(([label, value]) => (
                    <div key={label} className="min-w-0">
                      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
                      <dd className="mt-1 break-words text-sm font-medium">
                        {label === 'Selling price' && !Number.isNaN(Number(value))
                          ? Number(value).toLocaleString(undefined, { style: 'currency', currency: 'USD' })
                          : value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </CardContent>
            )}
          </Card>
        )}

        {status === 'notFound' && (
          <div role="status" className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-5 text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
            <PackageSearch className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">Medicine not found</p>
              <p className="mt-1 text-sm opacity-80">No medicine matched this barcode in your pharmacy catalog.</p>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div role="alert" className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-5 text-destructive">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">Barcode lookup failed</p>
              <p className="mt-1 text-sm">{errorMessage}</p>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
