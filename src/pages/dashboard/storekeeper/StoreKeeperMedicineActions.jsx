import { useState } from 'react';
import { Building, Calendar, DollarSign, Hash, Mail, MapPin, Phone, Plus, ScanBarcode, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { MedicineImportDialog } from '../../../components/forms/MedicineImportDialog';
import { Button } from '../../../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../../components/ui/dialog';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { SearchableSelect } from '../../../components/ui/searchable-select';
import { useAuth } from '../../../hooks/useAuth';
import { storekeeperService } from '../../../services/storekeeper.service';
import { hasPermission } from '../../../utils/permissions';
import { MEDICINE_CATEGORIES, MEDICINE_UNITS } from './medicineOptions';

const initialMedicineForm = {
  brand_name: '',
  generic_name: '',
  manufacturer: '',
  category: '',
  unit: '',
  description: '',
};

const initialStockForm = {
  batch_number: '',
  quantity: '',
  purchase_price: '',
  selling_price: '',
  expiry_date: '',
  manufacture_date: '',
  supplier_name: '',
  supplier_phone: '',
  supplier_address: '',
  supplier_email: '',
};

export const StoreKeeperMedicineActions = ({ medicines, onImported }) => {
  const { user, tenantId } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [medicineFormData, setMedicineFormData] = useState(initialMedicineForm);
  const [stockFormData, setStockFormData] = useState(initialStockForm);
  const canAddMedicine = hasPermission(user, 'medicine.add');
  const canReceiveStock = hasPermission(user, 'inventory.receive');
  const canImportMedicine = hasPermission(user, 'medicine.import');

  const resetForm = () => {
    setMedicineFormData(initialMedicineForm);
    setStockFormData(initialStockForm);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canAddMedicine || !canReceiveStock) return;

    const normalizeMedicineName = (value) => String(value || '').trim().toLocaleLowerCase();
    const normalizedBrand = normalizeMedicineName(medicineFormData.brand_name);
    const normalizedGeneric = normalizeMedicineName(medicineFormData.generic_name);
    const duplicateMedicine = medicines.find((medicine) => {
      const brand = normalizeMedicineName(medicine.brand_name || medicine.brandName || medicine.name);
      const generic = normalizeMedicineName(medicine.generic_name || medicine.genericName);
      return normalizedBrand && brand === normalizedBrand &&
        (!normalizedGeneric || !generic || generic === normalizedGeneric);
    });

    if (duplicateMedicine) {
      toast.error('This medicine already exists. Receive its stock as a new batch instead.');
      return;
    }

    setSubmitting(true);
    try {
      await storekeeperService.recordMedicine({
        tenantId,
        medicine: {
          brandName: medicineFormData.brand_name,
          genericName: medicineFormData.generic_name,
          manufacturer: medicineFormData.manufacturer,
          category: medicineFormData.category,
          unit: medicineFormData.unit,
          description: medicineFormData.description,
        },
        stock: {
          batchNumber: stockFormData.batch_number,
          quantity: parseInt(stockFormData.quantity, 10),
          purchasePrice: stockFormData.purchase_price,
          sellingPrice: stockFormData.selling_price,
          manufactureDate: stockFormData.manufacture_date,
          expiryDate: stockFormData.expiry_date,
          supplierName: stockFormData.supplier_name,
          supplierPhone: stockFormData.supplier_phone,
          supplierAddress: stockFormData.supplier_address,
        },
      });
      toast.success('Medicine created successfully with initial stock');
      setDialogOpen(false);
      resetForm();
      await onImported();
    } catch (error) {
      console.error('Failed to create medicine with initial stock:', error);
      toast.error(error.response?.data?.error || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {canImportMedicine && (
        <>
          <Button variant="outline" onClick={() => setImportDialogOpen(true)}>
            <Upload className="mr-2 h-4 w-4" />
            Smart Import
          </Button>
          <Button variant="outline" onClick={() => window.location.href = '/barcode-scanner'}>
            <ScanBarcode className="mr-2 h-4 w-4" />
            Barcode Scanner
          </Button>
        </>
      )}
      {canAddMedicine && canReceiveStock && (
        <Dialog
          open={dialogOpen}
          onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) resetForm();
          }}
        >
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Medicine
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Medicine with Initial Stock</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-4">
                <h3 className="font-medium">Medicine Information</h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <Label htmlFor="new_brand_name">Brand Name *</Label>
                    <Input id="new_brand_name" value={medicineFormData.brand_name} onChange={(event) => setMedicineFormData({ ...medicineFormData, brand_name: event.target.value })} required placeholder="e.g., Panadol" />
                  </div>
                  <div>
                    <Label htmlFor="new_generic_name">Generic Name *</Label>
                    <Input id="new_generic_name" value={medicineFormData.generic_name} onChange={(event) => setMedicineFormData({ ...medicineFormData, generic_name: event.target.value })} required placeholder="e.g., Paracetamol" />
                  </div>
                  <div>
                    <Label htmlFor="new_manufacturer">Manufacturer *</Label>
                    <Input id="new_manufacturer" value={medicineFormData.manufacturer} onChange={(event) => setMedicineFormData({ ...medicineFormData, manufacturer: event.target.value })} required placeholder="e.g., GSK Pharmaceuticals" />
                  </div>
                  <div>
                    <Label htmlFor="new_category">Category *</Label>
                    <SearchableSelect id="new_category" options={MEDICINE_CATEGORIES} value={medicineFormData.category} onValueChange={(value) => setMedicineFormData({ ...medicineFormData, category: value })} placeholder="Select category..." searchPlaceholder="Search categories..." />
                  </div>
                  <div>
                    <Label htmlFor="new_unit">Unit *</Label>
                    <SearchableSelect id="new_unit" options={MEDICINE_UNITS} value={medicineFormData.unit} onValueChange={(value) => setMedicineFormData({ ...medicineFormData, unit: value })} placeholder="Select unit..." searchPlaceholder="Search units..." />
                  </div>
                  <div>
                    <Label htmlFor="new_description">Description</Label>
                    <Input id="new_description" value={medicineFormData.description} onChange={(event) => setMedicineFormData({ ...medicineFormData, description: event.target.value })} placeholder="Optional description" />
                  </div>
                </div>
              </div>

              <div className="space-y-4 border-t pt-4">
                <h3 className="font-medium">Initial Stock Information</h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <Label htmlFor="new_batch_number">Batch Number *</Label>
                    <div className="flex items-center gap-2">
                      <Hash className="h-4 w-4 text-muted-foreground" />
                      <Input id="new_batch_number" value={stockFormData.batch_number} onChange={(event) => setStockFormData({ ...stockFormData, batch_number: event.target.value })} required placeholder="e.g., BATCH-2024-001" />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="new_quantity">Quantity *</Label>
                    <Input id="new_quantity" type="number" min="1" value={stockFormData.quantity} onChange={(event) => setStockFormData({ ...stockFormData, quantity: event.target.value })} required placeholder="e.g., 100" />
                  </div>
                  <div>
                    <Label htmlFor="new_purchase_price">Purchase Price *</Label>
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      <Input id="new_purchase_price" type="number" step="0.01" min="0" value={stockFormData.purchase_price} onChange={(event) => setStockFormData({ ...stockFormData, purchase_price: event.target.value })} required placeholder="e.g., 5.50" />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="new_selling_price">Selling Price *</Label>
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      <Input id="new_selling_price" type="number" step="0.01" min="0" value={stockFormData.selling_price} onChange={(event) => setStockFormData({ ...stockFormData, selling_price: event.target.value })} required placeholder="e.g., 7.00" />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="new_manufacture_date">Manufacture Date *</Label>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <Input id="new_manufacture_date" type="date" value={stockFormData.manufacture_date} onChange={(event) => setStockFormData({ ...stockFormData, manufacture_date: event.target.value })} required />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="new_expiry_date">Expiry Date *</Label>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <Input id="new_expiry_date" type="date" value={stockFormData.expiry_date} onChange={(event) => setStockFormData({ ...stockFormData, expiry_date: event.target.value })} required />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4 border-t pt-4">
                <h3 className="font-medium">Supplier Information (Optional)</h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <Label htmlFor="new_supplier_name">Supplier Name</Label>
                    <div className="flex items-center gap-2">
                      <Building className="h-4 w-4 text-muted-foreground" />
                      <Input id="new_supplier_name" value={stockFormData.supplier_name} onChange={(event) => setStockFormData({ ...stockFormData, supplier_name: event.target.value })} placeholder="Supplier company name" />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="new_supplier_phone">Supplier Phone</Label>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <Input id="new_supplier_phone" value={stockFormData.supplier_phone} onChange={(event) => setStockFormData({ ...stockFormData, supplier_phone: event.target.value })} placeholder="e.g., +1234567890" />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="new_supplier_address">Supplier Address</Label>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <Input id="new_supplier_address" value={stockFormData.supplier_address} onChange={(event) => setStockFormData({ ...stockFormData, supplier_address: event.target.value })} placeholder="Full address" />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="new_supplier_email">Supplier Email</Label>
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <Input id="new_supplier_email" type="email" value={stockFormData.supplier_email} onChange={(event) => setStockFormData({ ...stockFormData, supplier_email: event.target.value })} placeholder="supplier@example.com" />
                    </div>
                  </div>
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? 'Adding...' : 'Create Medicine with Stock'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      )}
      <MedicineImportDialog
        open={importDialogOpen}
        onOpenChange={setImportDialogOpen}
        tenantId={tenantId}
        onImported={onImported}
      />
    </>
  );
};
