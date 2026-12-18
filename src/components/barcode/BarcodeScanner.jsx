import { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader } from '@zxing/browser';
import { BarcodeFormat, DecodeHintType } from '@zxing/library';
import { AlertCircle, Camera, CameraOff, Keyboard, Loader2, Pill, RotateCcw, ScanBarcode, X } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

const supportedFormats = [
  BarcodeFormat.EAN_13,
  BarcodeFormat.EAN_8,
  BarcodeFormat.UPC_A,
  BarcodeFormat.UPC_E,
  BarcodeFormat.CODE_128,
  BarcodeFormat.QR_CODE,
  BarcodeFormat.DATA_MATRIX,
];

const TEST_BARCODE = '1234567890128';
const MAX_HID_KEY_INTERVAL_MS = 80;
const MAX_HID_AVERAGE_INTERVAL_MS = 60;
const MAX_HID_ENTER_DELAY_MS = 150;
const MIN_HID_BARCODE_LENGTH = 6;

const isRapidScannerInput = (keyTimes, value, enterTime) => {
  if (value.length < MIN_HID_BARCODE_LENGTH || keyTimes.length !== value.length) {
    return false;
  }

  const intervals = keyTimes.slice(1).map((time, index) => time - keyTimes[index]);
  const lastKeyTime = keyTimes[keyTimes.length - 1];
  const averageInterval = intervals.length
    ? intervals.reduce((total, interval) => total + interval, 0) / intervals.length
    : Infinity;

  return (
    intervals.every((interval) => interval > 0 && interval <= MAX_HID_KEY_INTERVAL_MS) &&
    averageInterval <= MAX_HID_AVERAGE_INTERVAL_MS &&
    enterTime - lastKeyTime >= 0 &&
    enterTime - lastKeyTime <= MAX_HID_ENTER_DELAY_MS
  );
};

export const BarcodeScanner = ({ onScan, onClear, loading = false }) => {
  const [mode, setMode] = useState('keyboard');
  const [barcode, setBarcode] = useState('');
  const [lastScannedBarcode, setLastScannedBarcode] = useState('');
  const [scannerStatus, setScannerStatus] = useState('ready');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [scanError, setScanError] = useState('');
  const [testScan, setTestScan] = useState(false);
  const [showRegistrationDemo, setShowRegistrationDemo] = useState(false);
  const videoRef = useRef(null);
  const inputRef = useRef(null);
  const scanInProgressRef = useRef(false);
  const lastScannedRef = useRef('');
  const hidKeyTimesRef = useRef([]);
  const onScanRef = useRef(onScan);
  const onClearRef = useRef(onClear);
  const loadingRef = useRef(loading);

  onScanRef.current = onScan;
  onClearRef.current = onClear;
  loadingRef.current = loading;

  const submitScan = async (value, source = 'manual') => {
    const valueToScan = value.trim();
    if (!valueToScan || loadingRef.current || scanInProgressRef.current || lastScannedRef.current === valueToScan) {
      return false;
    }

    scanInProgressRef.current = true;
    setShowRegistrationDemo(false);
    setTestScan(false);
    setLastScannedBarcode(valueToScan);
    setBarcode('');
    setScanError('');
    if (source !== 'manual') {
      setScannerStatus('detected');
    }

    try {
      await onScanRef.current(valueToScan);
      lastScannedRef.current = valueToScan;
    } catch (error) {
      setScanError(error.message || 'Unable to submit this barcode.');
    } finally {
      scanInProgressRef.current = false;
    }

    return true;
  };
  const submitScanRef = useRef(submitScan);
  submitScanRef.current = submitScan;

  useEffect(() => {
    if (mode === 'keyboard') {
      inputRef.current?.focus();
      setScannerStatus('ready');
    }
  }, [mode]);

  useEffect(() => {
    if (!cameraActive || mode !== 'camera') {
      return undefined;
    }

    let cancelled = false;
    let controls;
    const hints = new Map([
      [DecodeHintType.POSSIBLE_FORMATS, supportedFormats],
    ]);
    const reader = new BrowserMultiFormatReader(hints);

    reader.decodeFromVideoDevice(undefined, videoRef.current, (result, error) => {
      if (result) {
        submitScanRef.current(result.getText(), 'camera');
      } else if (
        error &&
        !['NotFoundException', 'ChecksumException', 'FormatException'].includes(error.name)
      ) {
        setCameraError(error.message || 'The camera could not read this barcode.');
      }
    }).then((readerControls) => {
      if (cancelled) {
        readerControls.stop();
      } else {
        controls = readerControls;
        setScannerStatus('ready');
      }
    }).catch((error) => {
      if (!cancelled) {
        setCameraError(error.message || 'Unable to start the camera. Check camera permissions and try again.');
        setCameraActive(false);
      }
    });

    return () => {
      cancelled = true;
      controls?.stop();
      const stream = videoRef.current?.srcObject;
      stream?.getTracks().forEach((track) => track.stop());
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };
  }, [cameraActive, mode]);

  const handleClear = () => {
    setBarcode('');
    setLastScannedBarcode('');
    setScanError('');
    setTestScan(false);
    setShowRegistrationDemo(false);
    lastScannedRef.current = '';
    hidKeyTimesRef.current = [];
    onClearRef.current?.();
    setScannerStatus(mode === 'keyboard' || cameraActive ? 'ready' : 'waiting');
    if (mode === 'keyboard') {
      inputRef.current?.focus();
    }
  };

  const selectMode = (nextMode) => {
    if (nextMode !== mode) {
      setCameraActive(false);
      setCameraError('');
      setTestScan(false);
      setScannerStatus(nextMode === 'keyboard' ? 'ready' : 'waiting');
      setMode(nextMode);
    }
  };

  const startCamera = () => {
    setCameraError('');
    setScannerStatus('waiting');
    setCameraActive(true);
  };

  const stopCamera = () => {
    setCameraActive(false);
    setScannerStatus('waiting');
  };

  const handleKeyboardKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      const currentBarcode = barcode.trim();
      const scannerInput = isRapidScannerInput(
        hidKeyTimesRef.current,
        currentBarcode,
        event.timeStamp
      );
      hidKeyTimesRef.current = [];

      if (scannerInput) {
        setTestScan(false);
        setScanError('');
        submitScanRef.current(currentBarcode, 'hid');
      } else if (currentBarcode) {
        setScannerStatus('ready');
        setScanError('This was not detected as rapid scanner input. Select Look up to submit manually.');
      }
      return;
    }

    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      setTestScan(false);
      const now = event.timeStamp;
      const keyTimes = hidKeyTimesRef.current;
      const previousTime = keyTimes[keyTimes.length - 1];
      hidKeyTimesRef.current = previousTime != null && now - previousTime > MAX_HID_KEY_INTERVAL_MS
        ? [now]
        : [...keyTimes, now];
    } else if (event.key === 'Backspace' || event.key === 'Delete') {
      hidKeyTimesRef.current = [];
    }
  };

  const runTestScan = () => {
    hidKeyTimesRef.current = [];
    setScannerStatus('detected');
    setTestScan(true);
    setBarcode('');
    setLastScannedBarcode(TEST_BARCODE);
    setScanError('');
    onClearRef.current?.();
    setShowRegistrationDemo(true);
  };

  const scannerStatusLabel = {
    ready: 'Ready to scan',
    detected: 'Scanner input detected',
    waiting: 'Waiting for scan',
  }[scannerStatus];
  const scannerStatusClass = {
    ready: 'bg-slate-400',
    detected: 'bg-emerald-500',
    waiting: 'bg-amber-500',
  }[scannerStatus];

  return (
    <section className="space-y-5">
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col gap-2 rounded-lg border bg-background px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${scannerStatusClass}`} />
          <span className="text-sm font-semibold">{scannerStatusLabel}</span>
          {testScan && <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground">Simulated test</span>}
        </div>
        <span className="text-xs text-muted-foreground">
          {mode === 'keyboard'
            ? 'HID keyboard mode · physical connection status is unavailable in the browser'
            : 'Camera scanning mode'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted p-1 sm:w-fit">
        <button
          type="button"
          onClick={() => selectMode('keyboard')}
          aria-pressed={mode === 'keyboard'}
          className={`flex items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium transition-colors ${
            mode === 'keyboard' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <Keyboard className="h-4 w-4" />
          Keyboard scanner
        </button>
        <button
          type="button"
          onClick={() => selectMode('camera')}
          aria-pressed={mode === 'camera'}
          className={`flex items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium transition-colors ${
            mode === 'camera' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <Camera className="h-4 w-4" />
          Camera
        </button>
      </div>

      {mode === 'keyboard' ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setTestScan(false);
            submitScan(barcode, 'manual');
          }}
          className="space-y-3"
        >
          <label htmlFor="medicine-barcode" className="block text-sm font-medium">
            Barcode
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              ref={inputRef}
              id="medicine-barcode"
              value={barcode}
              onChange={(event) => {
                setBarcode(event.target.value);
                setScanError('');
                setShowRegistrationDemo(false);
              }}
              onKeyDown={handleKeyboardKeyDown}
              onFocus={() => {
                setTestScan(false);
                setScannerStatus('ready');
              }}
              onBlur={() => {
                if (mode === 'keyboard') {
                  setScannerStatus('waiting');
                }
              }}
              placeholder="Scan using keyboard emulation or type a barcode"
              autoComplete="off"
              disabled={loading}
              className="h-12 flex-1 font-mono text-base"
              aria-describedby="scanner-help"
            />
            <Button type="submit" disabled={loading || !barcode.trim()} className="h-12 sm:min-w-32">
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ScanBarcode className="mr-2 h-4 w-4" />}
              {loading ? 'Looking up' : 'Look up'}
            </Button>
          </div>
          <p id="scanner-help" className="text-sm text-muted-foreground">
            Keep this field focused for a keyboard-emulating scanner. Rapid input followed by Enter is detected;
            ordinary typing is not submitted automatically. The browser cannot identify whether the keyboard input
            came from USB or Bluetooth.
          </p>
          <div className="flex flex-col gap-2 rounded-md border border-dashed p-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              Preview how a barcode can be used during medicine registration. This demo does not save anything.
              Sample EAN-13{' '}
              <span className="font-mono font-medium text-foreground">{TEST_BARCODE}</span>.
            </p>
            <Button type="button" variant="outline" onClick={runTestScan} disabled={loading}>
              <ScanBarcode className="mr-2 h-4 w-4" />
              Test scanner
            </Button>
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="relative aspect-video overflow-hidden rounded-xl bg-slate-950">
            <video
              ref={videoRef}
              className={`h-full w-full object-contain ${cameraActive ? '' : 'hidden'}`}
              muted
              playsInline
              aria-label="Camera barcode preview"
            />
            {!cameraActive && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-5 text-center text-slate-300">
                <CameraOff className="h-10 w-10" />
                <p className="text-sm">Camera is off. Start the camera and point it at a medicine barcode.</p>
              </div>
            )}
            {cameraActive && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="h-28 w-[min(80%,24rem)] rounded-lg border-2 border-emerald-400/90 shadow-[0_0_0_999px_rgba(2,6,23,0.22)]" />
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {!cameraActive ? (
              <Button type="button" onClick={startCamera} disabled={loading}>
                <Camera className="mr-2 h-4 w-4" />
                Start camera
              </Button>
            ) : (
              <Button type="button" variant="outline" onClick={stopCamera}>
                <CameraOff className="mr-2 h-4 w-4" />
                Stop camera
              </Button>
            )}
            {loading && (
              <span className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Looking up scanned barcode
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            Center the barcode in the frame. Supported formats: EAN-13, EAN-8, UPC, Code 128, QR Code, and DataMatrix.
          </p>
        </div>
      )}

      {showRegistrationDemo && (
        <div
          role="region"
          aria-label="Medicine registration demo"
          className="space-y-5 rounded-xl border border-primary/20 bg-primary/[0.03] p-4 sm:p-6"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-primary/10 p-2 text-primary">
                <Pill className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold">Medicine registration demo</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Example medicine and batch details to review after scanning.
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setShowRegistrationDemo(false)}
              aria-label="Close registration demo"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="rounded-lg border bg-background p-4">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-medium">Review medicine and batch information</h4>
              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
                Demo only · Not saved
              </span>
            </div>
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ['Medicine name', 'Paracetamol'],
                ['Generic name', 'Paracetamol'],
                ['Strength', '500 mg'],
                ['Dosage form', 'Tablet'],
                ['Category', 'Analgesic'],
                ['Manufacturer', 'Demo Pharma'],
                ['Barcode', TEST_BARCODE],
                ['Batch number', 'DEMO-BATCH-001'],
                // ['Manufacture date', '2025-01-15'],
                // ['Expiry date', '2027-01-15'],
                ['Opening stock', '100 tablets'],
                ['Purchase price', '$2.00 per pack'],
              ].map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
                  <dd className="mt-1 break-words text-sm font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <ol className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
            {[
              'Scan a barcode to identify the item.',
              'Review or enter medicine and stock details.',
              'Confirm registration to save it to the catalog.',
            ].map((step, index) => (
              <li key={step} className="flex gap-2 rounded-lg bg-background/70 p-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  {index + 1}
                </span>
                <span className="text-muted-foreground">{step}</span>
              </li>
            ))}
          </ol>
          <p className="text-xs text-muted-foreground">
            This is a visual example only. No medicine is registered and no data is sent to the server.
            Batch dates are usually read from the package; this scanner currently looks up the barcode value and
            does not extract manufacture or expiry dates from it.
          </p>
        </div>
      )}

      {(cameraError || scanError) && (
        <div role="alert" className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{cameraError || scanError}</span>
        </div>
      )}

      {barcode && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/40 px-4 py-3">
          <p className="text-sm text-muted-foreground">
            Barcode entered: <span className="font-mono font-medium text-foreground">{barcode}</span>
          </p>
        </div>
      )}

      {lastScannedBarcode && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/40 px-4 py-3">
          <p className="text-sm text-muted-foreground">
            Last scanned: <span className="font-mono font-medium text-foreground">{lastScannedBarcode}</span>
          </p>
          <Button type="button" variant="ghost" size="sm" onClick={handleClear} disabled={loading}>
            <RotateCcw className="mr-2 h-4 w-4" />
            Scan another
          </Button>
        </div>
      )}
    </section>
  );
};
