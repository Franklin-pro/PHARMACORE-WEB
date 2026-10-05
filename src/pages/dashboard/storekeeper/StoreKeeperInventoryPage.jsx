import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { medicineService } from '../../../services/medicine.service';
import { storekeeperService } from '../../../services/storekeeper.service';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../../components/ui/dialog';
import { Label } from '../../../components/ui/label';
import { Skeleton } from '../../../components/ui/skeleton';
import { SearchableSelect } from '../../../components/ui/searchable-select';
import { Package, AlertCircle, Plus, Search, Edit, Trash2, Eye, Calendar, Hash, DollarSign, Building, Phone, Mail, MapPin, AlertTriangle, Layers, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency } from '../../../utils/currency';
import { format } from 'date-fns';
import useAuthStore from '../../../store/auth.store';
import { MedicineImportDialog } from '../../../components/forms/MedicineImportDialog';
import { useAuth } from '../../../hooks/useAuth';
import { hasPermission } from '../../../utils/permissions';
import {
  getBatchExpiryStatus,
  getBatchQuantity,
  getMedicineBatches,
  getMedicineEarliestExpiry,
  getMedicineExpiryStatus,
  getMedicineTotalQuantity,
  sortBatchesByFefo,
} from '../../../utils/inventoryBatches';

const MEDICINE_CATEGORIES = [
  'Analgesics (Pain Relievers)',
  'Antibiotics',
  'Antimalarials',
  'Antivirals',
  'Antifungals',
  'Antihistamines',
  'Anti-inflammatory',
  'Antipyretics (Fever)',
  'Antidiabetics',
  'Antihypertensives',
  'Cardiovascular',
  'Respiratory',
  'Gastrointestinal',
  'Neurological',
  'Psychiatric',
  'Endocrine',
  'Dermatological',
  'Ophthalmic (Eye)',
  'Otic (Ear)',
  'Urological',
  'Gynecological',
  'Pediatric',
  'Geriatric',
  'Oncology',
  'Immunological',
  'Vaccines'
];

const MEDICINE_UNITS = [
  'tablet',
  'capsule',
  'bottle',
  'vial',
  'sachet',
  'ml',
  'tube',
  'strip',
  'box'
];

export const StoreKeeperInventoryPage = () => {
  const tenantId = useAuthStore((state) => state.tenantId);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [stockDialogOpen, setStockDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [addQuantityDialogOpen, setAddQuantityDialogOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState(null);
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [detailMedicine, setDetailMedicine] = useState(null);
  const [detailBatch, setDetailBatch] = useState(null);
  const [batchMovements, setBatchMovements] = useState([]);
  const [batchMovementsLoading, setBatchMovementsLoading] = useState(false);
  const [medicineToDelete, setMedicineToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [addingQuantity, setAddingQuantity] = useState(false);
  const [addQuantityData, setAddQuantityData] = useState({
    quantity: '',
    batch_number: ''
  });
  const [medicineFormData, setMedicineFormData] = useState({
    brand_name: '', 
    generic_name: '', 
    manufacturer: '', 
    category: '', 
    unit: '', 
    description: ''
  });

  const [stockFormData, setStockFormData] = useState({
    batch_number: '',
    quantity: '',
    purchase_price: '',
    selling_price: '',
    expiry_date: '',
    manufacture_date: '',
    supplier_name: '',
    supplier_phone: '',
    supplier_address: '',
    supplier_email: ''
  });
  const canReceiveStock = hasPermission(user, 'inventory.receive');
  const canAdjustStock = hasPermission(user, 'inventory.adjust');
  const canTransferStock = hasPermission(user, 'inventory.transfer');
  const canViewBatches = hasPermission(user, 'inventory.view_batches');
  const canViewMovements = hasPermission(user, 'inventory.view_movements');
  const canImportMedicine = hasPermission(user, 'medicine.import');

  useEffect(() => {
    loadMedicines();
  }, []);

  const loadMedicines = async () => {
    try {
      setLoading(true);
      const data = await storekeeperService.getInventory();
      setMedicines(data.results || []);
    } catch (error) {
      console.error('Failed to load medicines:', error);
      toast.error('Failed to load inventory');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitMedicine = async (e) => {
    e.preventDefault();
    try {
      if (editingMedicine) {
        // Update existing medicine
        const updateData = {
          brandName: medicineFormData.brand_name,
          genericName: medicineFormData.generic_name,
          manufacturer: medicineFormData.manufacturer,
          category: medicineFormData.category,
          unit: medicineFormData.unit,
          description: medicineFormData.description
        };
        
        await medicineService.update(editingMedicine.id, updateData);
        toast.success('Medicine updated successfully');
        setEditDialogOpen(false);
        resetMedicineForm();
        loadMedicines();
      } else {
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

        // Create new medicine with stock
        const requestBody = {
          tenantId,
          medicine: {
            brandName: medicineFormData.brand_name,
            genericName: medicineFormData.generic_name,
            manufacturer: medicineFormData.manufacturer,
            category: medicineFormData.category,
            unit: medicineFormData.unit,
            description: medicineFormData.description
          },
          stock: {
            batchNumber: stockFormData.batch_number,
            quantity: parseInt(stockFormData.quantity),
            purchasePrice: stockFormData.purchase_price,
            sellingPrice: stockFormData.selling_price,
            manufactureDate: stockFormData.manufacture_date,
            expiryDate: stockFormData.expiry_date,
            supplierName: stockFormData.supplier_name,
            supplierPhone: stockFormData.supplier_phone,
            supplierAddress: stockFormData.supplier_address
          }
        };
        
        await storekeeperService.recordMedicine(requestBody);
        toast.success('Medicine created successfully with initial stock');
        setDialogOpen(false);
        resetForms();
        loadMedicines();
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Operation failed');
    }
  };

  const handleSubmitStock = async (e) => {
    e.preventDefault();
    try {
      // Add new stock batch to existing medicine
      await medicineService.addStock(selectedMedicine.id, stockFormData);
      toast.success('Stock added successfully');
      setStockDialogOpen(false);
      resetStockForm();
      loadMedicines();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to add stock');
    }
  };

  const handleAddQuantity = (medicine) => {
    setSelectedMedicine(medicine);
    // Find the most recent batch to add quantity to
    if (medicine.batches && medicine.batches.length > 0) {
      const sortedBatches = [...medicine.batches].sort((a, b) => 
        new Date(b.created_at) - new Date(a.created_at)
      );
      setSelectedBatch(sortedBatches[0]);
      setAddQuantityData({
        quantity: '',
        batch_number: sortedBatches[0].batch_number
      });
    } else {
      setSelectedBatch(null);
      setAddQuantityData({
        quantity: '',
        batch_number: ''
      });
    }
    setAddQuantityDialogOpen(true);
  };

  const handleConfirmAddQuantity = async () => {
    if (!selectedMedicine || !selectedBatch) {
      toast.error('No batch selected to add quantity');
      return;
    }

    if (!addQuantityData.quantity || parseInt(addQuantityData.quantity) <= 0) {
      toast.error('Please enter a valid quantity');
      return;
    }

    setAddingQuantity(true);
    try {
      // Call API to update batch quantity
      await medicineService.updateBatchQuantity(selectedBatch.id, {
        quantity: parseInt(addQuantityData.quantity),
        operation: 'add'
      });
      
      toast.success(`Added ${addQuantityData.quantity} units to batch ${selectedBatch.batch_number}`);
      setAddQuantityDialogOpen(false);
      setAddQuantityData({ quantity: '', batch_number: '' });
      setSelectedBatch(null);
      setSelectedMedicine(null);
      await loadMedicines(); // Refresh the list
    } catch (error) {
      console.error('Failed to add quantity:', error);
      toast.error(error.response?.data?.error || 'Failed to add quantity');
    } finally {
      setAddingQuantity(false);
    }
  };

  const handleDeleteClick = (medicine) => {
    setMedicineToDelete(medicine);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!medicineToDelete) return;
    
    setDeleting(true);
    try {
      await medicineService.delete(medicineToDelete.id);
      toast.success('Medicine deleted successfully');
      setDeleteDialogOpen(false);
      setMedicineToDelete(null);
      // Refresh the list
      await loadMedicines();
    } catch (error) {
      console.error('Delete error:', error);
      toast.error(error.response?.data?.error || 'Failed to delete medicine');
    } finally {
      setDeleting(false);
    }
  };

  const handleCancelDelete = () => {
    setDeleteDialogOpen(false);
    setMedicineToDelete(null);
  };

  const handleEditClick = (medicine) => {
    setEditingMedicine(medicine);
    setMedicineFormData({
      brand_name: medicine.brand_name || '',
      generic_name: medicine.generic_name || '',
      manufacturer: medicine.manufacturer || '',
      category: medicine.category || '',
      unit: medicine.unit || '',
      description: medicine.description || ''
    });
    setEditDialogOpen(true);
  };

  const handleUpdateMedicine = async (e) => {
    e.preventDefault();
    setEditing(true);
    try {
      // Update medicine basic information
      const updateData = {
        brandName: medicineFormData.brand_name,
        genericName: medicineFormData.generic_name,
        manufacturer: medicineFormData.manufacturer,
        category: medicineFormData.category,
        unit: medicineFormData.unit,
        description: medicineFormData.description
      };
      
      await medicineService.update(editingMedicine.id, updateData);
      toast.success('Medicine updated successfully');
      setEditDialogOpen(false);
      resetMedicineForm();
      await loadMedicines();
    } catch (error) {
      console.error('Update error:', error);
      toast.error(error.response?.data?.error || 'Failed to update medicine');
    } finally {
      setEditing(false);
    }
  };

  const handleAddStock = (medicine) => {
    setSelectedMedicine(medicine);
    setStockFormData({
      batch_number: '',
      quantity: '',
      purchase_price: '',
      selling_price: '',
      expiry_date: '',
      manufacture_date: '',
      supplier_name: '',
      supplier_phone: '',
      supplier_address: '',
      supplier_email: ''
    });
    setStockDialogOpen(true);
  };

  const handleViewDetails = (medicine) => {
    setDetailMedicine(medicine);
  };

  const handleViewBatch = async (medicine, batch) => {
    setDetailMedicine(medicine);
    setDetailBatch(batch);
    setBatchMovements([]);
    if (!canViewMovements) return;
    setBatchMovementsLoading(true);
    try {
      const response = await storekeeperService.getBatchMovements(batch.id);
      const result = Array.isArray(response) ? response : response?.results || response?.data?.results || response?.data || [];
      setBatchMovements(Array.isArray(result) ? result : []);
    } catch (error) {
      console.error('Failed to load batch movement history:', error);
      toast.error(error.response?.data?.detail || error.response?.data?.error || 'Failed to load batch movement history');
    } finally {
      setBatchMovementsLoading(false);
    }
  };

  const openStockManagement = (medicine, batch) => {
    const params = new URLSearchParams({ medicine: String(medicine.id) });
    if (batch?.id) params.set('batch', String(batch.id));
    navigate(`/dashboard/storekeeper/stock-management?${params.toString()}`);
  };

  const resetMedicineForm = () => {
    setMedicineFormData({ 
      brand_name: '', 
      generic_name: '', 
      manufacturer: '', 
      category: '', 
      unit: '', 
      description: ''
    });
    setEditingMedicine(null);
  };

  const resetStockForm = () => {
    setStockFormData({
      batch_number: '',
      quantity: '',
      purchase_price: '',
      selling_price: '',
      expiry_date: '',
      manufacture_date: '',
      supplier_name: '',
      supplier_phone: '',
      supplier_address: '',
      supplier_email: ''
    });
    setSelectedMedicine(null);
  };

  const resetForms = () => {
    resetMedicineForm();
    resetStockForm();
  };

  const filteredMedicines = medicines.filter(med =>
    med.brand_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    med.generic_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    med.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    med.manufacturer?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const calculateTotalQuantity = (medicine) => {
    return getMedicineTotalQuantity(medicine);
  };

  const calculateLowStock = (medicine) => {
    const totalQty = calculateTotalQuantity(medicine);
    return totalQty < 10;
  };

  const calculateTotalValue = (medicine) => {
    if (medicine.batches && Array.isArray(medicine.batches)) {
      return medicine.batches.reduce((sum, batch) => {
        return sum + ((parseFloat(batch.selling_price) || 0) * (batch.quantity || 0));
      }, 0);
    }
    return 0;
  };

  const getCurrentSellingPrice = (medicine) => {
    if (medicine.batches && medicine.batches.length > 0) {
      // Return the selling price from the most recent batch
      const sortedBatches = [...medicine.batches].sort((a, b) => 
        new Date(b.created_at) - new Date(a.created_at)
      );
      return sortedBatches[0].selling_price;
    }
    return null;
  };

  const getCurrentBatch = (medicine) => {
    return sortBatchesByFefo(getMedicineBatches(medicine))[0] || null;
  };

  const lowStockCount = medicines.filter(calculateLowStock).length;
  const totalValue = medicines.reduce((sum, m) => sum + calculateTotalValue(m), 0);
  const totalItems = medicines.reduce((sum, m) => sum + calculateTotalQuantity(m), 0);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Inventory Management</h1>
            <p className="text-muted-foreground">Manage medicines and stock batches</p>
          </div>
          <div className="flex gap-2">
            {canImportMedicine && (
              <Button variant="outline" onClick={() => setImportDialogOpen(true)}>
                <Upload className="mr-2 h-4 w-4" />
                Smart Import
              </Button>
            )}
            <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetMedicineForm(); }}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Medicine
                </Button>
              </DialogTrigger>
              <DialogContent className="max-h-[90vh] overflow-y-auto max-w-2xl">
                <DialogHeader>
                  <DialogTitle>
                    Add New Medicine with Initial Stock
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmitMedicine} className="space-y-4">
                  <div className="space-y-4">
                    <h3 className="font-medium">Medicine Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="brand_name">Brand Name *</Label>
                        <Input 
                          id="brand_name"
                          value={medicineFormData.brand_name} 
                          onChange={(e) => setMedicineFormData({...medicineFormData, brand_name: e.target.value})} 
                          required 
                          placeholder="e.g., Panadol"
                        />
                      </div>
                      <div>
                        <Label htmlFor="generic_name">Generic Name *</Label>
                        <Input 
                          id="generic_name"
                          value={medicineFormData.generic_name} 
                          onChange={(e) => setMedicineFormData({...medicineFormData, generic_name: e.target.value})} 
                          required 
                          placeholder="e.g., Paracetamol"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="manufacturer">Manufacturer *</Label>
                        <Input 
                          id="manufacturer"
                          value={medicineFormData.manufacturer} 
                          onChange={(e) => setMedicineFormData({...medicineFormData, manufacturer: e.target.value})} 
                          required 
                          placeholder="e.g., GSK Pharmaceuticals"
                        />
                      </div>
                      <div>
                        <Label htmlFor="category">Category *</Label>
                        <SearchableSelect
                          id="category"
                          options={MEDICINE_CATEGORIES}
                          value={medicineFormData.category}
                          onValueChange={(value) => setMedicineFormData({...medicineFormData, category: value})}
                          placeholder="Select category..."
                          searchPlaceholder="Search categories..."
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="unit">Unit *</Label>
                        <SearchableSelect
                          id="unit"
                          options={MEDICINE_UNITS}
                          value={medicineFormData.unit}
                          onValueChange={(value) => setMedicineFormData({...medicineFormData, unit: value})}
                          placeholder="Select unit..."
                          searchPlaceholder="Search units..."
                        />
                      </div>
                      <div>
                        <Label htmlFor="description">Description</Label>
                        <Input 
                          id="description"
                          value={medicineFormData.description} 
                          onChange={(e) => setMedicineFormData({...medicineFormData, description: e.target.value})} 
                          placeholder="Optional description"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4 pt-4 border-t">
                    <h3 className="font-medium">Initial Stock Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="batch_number">Batch Number *</Label>
                        <div className="flex items-center gap-2">
                          <Hash className="h-4 w-4 text-muted-foreground" />
                          <Input 
                            id="batch_number"
                            value={stockFormData.batch_number} 
                            onChange={(e) => setStockFormData({...stockFormData, batch_number: e.target.value})} 
                            required
                            placeholder="e.g., BATCH-2024-001"
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="quantity">Quantity *</Label>
                        <Input 
                          id="quantity"
                          type="number" 
                          min="1"
                          value={stockFormData.quantity} 
                          onChange={(e) => setStockFormData({...stockFormData, quantity: e.target.value})} 
                          required
                          placeholder="e.g., 100"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="purchase_price">Purchase Price *</Label>
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4 text-muted-foreground" />
                          <Input 
                            id="purchase_price"
                            type="number" 
                            step="0.01"
                            min="0"
                            value={stockFormData.purchase_price} 
                            onChange={(e) => setStockFormData({...stockFormData, purchase_price: e.target.value})} 
                            required
                            placeholder="e.g., 5.50"
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="selling_price">Selling Price *</Label>
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4 text-muted-foreground" />
                          <Input 
                            id="selling_price"
                            type="number" 
                            step="0.01"
                            min="0"
                            value={stockFormData.selling_price} 
                            onChange={(e) => setStockFormData({...stockFormData, selling_price: e.target.value})} 
                            required
                            placeholder="e.g., 7.00"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="manufacture_date">Manufacture Date *</Label>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <Input 
                            id="manufacture_date"
                            type="date" 
                            value={stockFormData.manufacture_date} 
                            onChange={(e) => setStockFormData({...stockFormData, manufacture_date: e.target.value})} 
                            required
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="expiry_date">Expiry Date *</Label>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <Input 
                            id="expiry_date"
                            type="date" 
                            value={stockFormData.expiry_date} 
                            onChange={(e) => setStockFormData({...stockFormData, expiry_date: e.target.value})} 
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t">
                      <h3 className="font-medium">Supplier Information (Optional)</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="supplier_name">Supplier Name</Label>
                          <div className="flex items-center gap-2">
                            <Building className="h-4 w-4 text-muted-foreground" />
                            <Input 
                              id="supplier_name"
                              value={stockFormData.supplier_name} 
                              onChange={(e) => setStockFormData({...stockFormData, supplier_name: e.target.value})} 
                              placeholder="Supplier company name"
                            />
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="supplier_phone">Supplier Phone</Label>
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4 text-muted-foreground" />
                            <Input 
                              id="supplier_phone"
                              value={stockFormData.supplier_phone} 
                              onChange={(e) => setStockFormData({...stockFormData, supplier_phone: e.target.value})} 
                              placeholder="e.g., +1234567890"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4">
                        <div>
                          <Label htmlFor="supplier_address">Supplier Address</Label>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            <Input 
                              id="supplier_address"
                              value={stockFormData.supplier_address} 
                              onChange={(e) => setStockFormData({...stockFormData, supplier_address: e.target.value})} 
                              placeholder="Full address"
                            />
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="supplier_email">Supplier Email</Label>
                          <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4 text-muted-foreground" />
                            <Input 
                              id="supplier_email"
                              type="email"
                              value={stockFormData.supplier_email} 
                              onChange={(e) => setStockFormData({...stockFormData, supplier_email: e.target.value})} 
                              placeholder="supplier@example.com"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Button type="submit" className="w-full">
                    Create Medicine with Stock
                  </Button>
                </form>
              </DialogContent>
            </Dialog>

            {/* Edit medicine metadata; batch pricing and quantity are managed on Stock Management. */}
            <Dialog open={editDialogOpen} onOpenChange={(open) => { 
              setEditDialogOpen(open); 
              if (!open) {
                resetMedicineForm();
              }
            }}>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Edit Medicine</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleUpdateMedicine} className="space-y-6">
                  {/* Medicine Information Section */}
                  <div className="space-y-4">
                    <h3 className="font-medium text-lg">Medicine Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="edit_brand_name">Brand Name *</Label>
                        <Input 
                          id="edit_brand_name"
                          value={medicineFormData.brand_name} 
                          onChange={(e) => setMedicineFormData({...medicineFormData, brand_name: e.target.value})} 
                          required 
                          placeholder="e.g., Panadol"
                        />
                      </div>
                      <div>
                        <Label htmlFor="edit_generic_name">Generic Name *</Label>
                        <Input 
                          id="edit_generic_name"
                          value={medicineFormData.generic_name} 
                          onChange={(e) => setMedicineFormData({...medicineFormData, generic_name: e.target.value})} 
                          required 
                          placeholder="e.g., Paracetamol"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="edit_manufacturer">Manufacturer *</Label>
                        <Input 
                          id="edit_manufacturer"
                          value={medicineFormData.manufacturer} 
                          onChange={(e) => setMedicineFormData({...medicineFormData, manufacturer: e.target.value})} 
                          required 
                          placeholder="e.g., GSK Pharmaceuticals"
                        />
                      </div>
                      <div>
                        <Label htmlFor="edit_category">Category *</Label>
                        <SearchableSelect
                          id="edit_category"
                          options={MEDICINE_CATEGORIES}
                          value={medicineFormData.category}
                          onValueChange={(value) => setMedicineFormData({...medicineFormData, category: value})}
                          placeholder="Select category..."
                          searchPlaceholder="Search categories..."
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="edit_unit">Unit *</Label>
                        <SearchableSelect
                          id="edit_unit"
                          options={MEDICINE_UNITS}
                          value={medicineFormData.unit}
                          onValueChange={(value) => setMedicineFormData({...medicineFormData, unit: value})}
                          placeholder="Select unit..."
                          searchPlaceholder="Search units..."
                        />
                      </div>
                      <div>
                        <Label htmlFor="edit_description">Description</Label>
                        <Input 
                          id="edit_description"
                          value={medicineFormData.description} 
                          onChange={(e) => setMedicineFormData({...medicineFormData, description: e.target.value})} 
                          placeholder="Optional description"
                        />
                      </div>
                    </div>
                  </div>

                  <Button type="submit" className="w-full" disabled={editing}>
                    {editing ? 'Updating...' : 'Update Medicine'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>

            <Dialog open={stockDialogOpen} onOpenChange={(open) => { setStockDialogOpen(open); if (!open) resetStockForm(); }}>
              <DialogContent className="max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Add Stock Batch</DialogTitle>
                  {selectedMedicine && (
                    <p className="text-sm text-muted-foreground">Adding stock for: {selectedMedicine.brand_name}</p>
                  )}
                </DialogHeader>
                <form onSubmit={handleSubmitStock} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Batch Number *</Label>
                      <Input 
                        value={stockFormData.batch_number} 
                        onChange={(e) => setStockFormData({...stockFormData, batch_number: e.target.value})} 
                        required
                      />
                    </div>
                    <div>
                      <Label>Quantity *</Label>
                      <Input 
                        type="number" 
                        min="1"
                        value={stockFormData.quantity} 
                        onChange={(e) => setStockFormData({...stockFormData, quantity: e.target.value})} 
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Purchase Price *</Label>
                      <Input 
                        type="number" 
                        step="0.01"
                        min="0"
                        value={stockFormData.purchase_price} 
                        onChange={(e) => setStockFormData({...stockFormData, purchase_price: e.target.value})} 
                        required
                      />
                    </div>
                    <div>
                      <Label>Selling Price *</Label>
                      <Input 
                        type="number" 
                        step="0.01"
                        min="0"
                        value={stockFormData.selling_price} 
                        onChange={(e) => setStockFormData({...stockFormData, selling_price: e.target.value})} 
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Manufacture Date *</Label>
                      <Input 
                        type="date" 
                        value={stockFormData.manufacture_date} 
                        onChange={(e) => setStockFormData({...stockFormData, manufacture_date: e.target.value})} 
                        required
                      />
                    </div>
                    <div>
                      <Label>Expiry Date *</Label>
                      <Input 
                        type="date" 
                        value={stockFormData.expiry_date} 
                        onChange={(e) => setStockFormData({...stockFormData, expiry_date: e.target.value})} 
                        required
                      />
                    </div>
                  </div>

                  <Button type="submit" className="w-full">Add Stock Batch</Button>
                </form>
              </DialogContent>
            </Dialog>

            {/* Add Quantity Dialog */}
            <Dialog open={addQuantityDialogOpen} onOpenChange={(open) => { 
              setAddQuantityDialogOpen(open); 
              if (!open) {
                setAddQuantityData({ quantity: '', batch_number: '' });
                setSelectedBatch(null);
                setSelectedMedicine(null);
              }
            }}>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Layers className="h-5 w-5" />
                    Add Quantity to Stock
                  </DialogTitle>
                  {selectedMedicine && selectedBatch && (
                    <p className="text-sm text-muted-foreground mt-2">
                      Medicine: <span className="font-medium">{selectedMedicine.brand_name}</span><br />
                      Batch: <span className="font-medium">{selectedBatch.batch_number}</span><br />
                      Current Quantity: <span className="font-medium">{selectedBatch.quantity} {selectedMedicine.unit}s</span>
                    </p>
                  )}
                </DialogHeader>
                <form onSubmit={(e) => { e.preventDefault(); handleConfirmAddQuantity(); }} className="space-y-4">
                  <div>
                    <Label htmlFor="quantity_to_add">Quantity to Add *</Label>
                    <Input 
                      id="quantity_to_add"
                      type="number" 
                      min="1"
                      value={addQuantityData.quantity} 
                      onChange={(e) => setAddQuantityData({...addQuantityData, quantity: e.target.value})} 
                      required
                      placeholder="Enter quantity to add"
                      autoFocus
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      This will increase the current stock by the specified amount
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="batch_number_display">Batch Number</Label>
                    <Input 
                      id="batch_number_display"
                      value={addQuantityData.batch_number} 
                      disabled
                      className="bg-gray-100"
                    />
                  </div>

                  <div className="flex gap-3 justify-end pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setAddQuantityDialogOpen(false)}
                      disabled={addingQuantity}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={addingQuantity || !addQuantityData.quantity}
                      className="gap-2"
                    >
                      {addingQuantity ? (
                        <>
                          <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                          Adding...
                        </>
                      ) : (
                        <>
                          <Layers className="h-4 w-4" />
                          Add Quantity
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>

            <Dialog open={Boolean(detailMedicine)} onOpenChange={(open) => !open && setDetailMedicine(null)}>
              <DialogContent className="max-h-[90vh] max-w-7xl overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {detailMedicine?.brand_name || detailMedicine?.brandName || detailMedicine?.name} · Medicine Inventory
                  </DialogTitle>
                </DialogHeader>

                {detailMedicine && (
                  <div className="space-y-6">
                    {(() => {
                      const currentBatch = getCurrentBatch(detailMedicine);
                      const detailBatches = sortBatchesByFefo(getMedicineBatches(detailMedicine));

                      return (
                        <>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm font-medium">Total Stock</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold">{calculateTotalQuantity(detailMedicine)}</div>
                          <p className="text-xs text-muted-foreground">Units across all batches</p>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm font-medium">Total Value</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold">{formatCurrency(calculateTotalValue(detailMedicine))}</div>
                          <p className="text-xs text-muted-foreground">Based on selling price</p>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm font-medium">Batches</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold">{detailMedicine.batches?.length || 0}</div>
                          <p className="text-xs text-muted-foreground">Stock batches recorded</p>
                        </CardContent>
                      </Card>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="rounded-md border p-4">
                        <h3 className="mb-3 font-medium">Medicine Information</h3>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between gap-4">
                            <span className="text-muted-foreground">Brand Name</span>
                            <span className="text-right font-medium">{detailMedicine.brand_name || '-'}</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-muted-foreground">Generic Name</span>
                            <span className="text-right">{detailMedicine.generic_name || '-'}</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-muted-foreground">Manufacturer</span>
                            <span className="text-right">{detailMedicine.manufacturer || '-'}</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-muted-foreground">Category</span>
                            <span className="text-right">{detailMedicine.category || '-'}</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-muted-foreground">Unit</span>
                            <span className="text-right">{detailMedicine.unit || '-'}</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-muted-foreground">Created At</span>
                            <span className="text-right">
                              {detailMedicine.created_at ? format(new Date(detailMedicine.created_at), 'PPP') : '-'}
                            </span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-muted-foreground">Current Selling Price</span>
                            <span className="text-right">
                              {getCurrentSellingPrice(detailMedicine)
                                ? formatCurrency(parseFloat(getCurrentSellingPrice(detailMedicine)))
                                : '-'}
                            </span>
                          </div>
                        </div>
                      </div>

                    </div>

                    {canViewBatches && currentBatch && (
                      <Card className="border-primary/30 bg-primary/5">
                        <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-6">
                          <div>
                            <p className="font-semibold">Recommended batch (FEFO): {currentBatch.batch_number || currentBatch.batchNumber || '—'}</p>
                            <p className="text-sm text-muted-foreground">
                              Expires {currentBatch.expiry_date || currentBatch.expiryDate || '—'} · Available {getBatchQuantity(currentBatch)}
                            </p>
                          </div>
                          <Badge variant="secondary">Earliest non-expired batch</Badge>
                        </CardContent>
                      </Card>
                    )}

                    {canViewBatches ? (
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <h3 className="font-semibold">Medicine batches</h3>
                            <p className="text-sm text-muted-foreground">One medicine record can contain multiple independent stock batches.</p>
                          </div>
                          {canReceiveStock && (
                            <Button size="sm" onClick={() => openStockManagement(detailMedicine)}>
                              <Layers className="mr-2 h-4 w-4" />Receive Stock
                            </Button>
                          )}
                        </div>
                        <div className="overflow-x-auto rounded-md border">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Batch Number</TableHead><TableHead>Expiry Date</TableHead><TableHead>Cost Price</TableHead>
                                <TableHead>Selling Price</TableHead><TableHead>Current Quantity</TableHead><TableHead>Supplier</TableHead>
                                <TableHead>Status</TableHead><TableHead>Details</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {detailBatches.length === 0 ? (
                                <TableRow><TableCell colSpan={8} className="py-8 text-center text-muted-foreground">No stock batches recorded for this medicine.</TableCell></TableRow>
                              ) : detailBatches.map((batch) => {
                                const batchStatus = getBatchExpiryStatus(batch);
                                return (
                                  <TableRow key={batch.id}>
                                    <TableCell className="font-medium">{batch.batch_number || batch.batchNumber || '—'}</TableCell>
                                    <TableCell>{batch.expiry_date || batch.expiryDate || '—'}</TableCell>
                                    <TableCell>{formatCurrency(batch.purchase_price || batch.purchasePrice || 0)}</TableCell>
                                    <TableCell>{formatCurrency(batch.selling_price || batch.sellingPrice || 0)}</TableCell>
                                    <TableCell>{getBatchQuantity(batch)}</TableCell>
                                    <TableCell>{batch.supplier_name || batch.supplierName || batch.supplier?.name || '—'}</TableCell>
                                    <TableCell><Badge variant={batchStatus === 'Expired' ? 'destructive' : batchStatus === 'Expiring Soon' ? 'warning' : 'success'}>{batchStatus}</Badge></TableCell>
                                    <TableCell><Button size="sm" variant="outline" onClick={() => handleViewBatch(detailMedicine, batch)}>View Batch</Button></TableCell>
                                  </TableRow>
                                );
                              })}
                            </TableBody>
                          </Table>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">You do not have permission to view individual batches.</p>
                    )}

                    {detailMedicine.description && (
                      <div className="rounded-md border bg-gray-50 p-4 text-sm">
                        <span className="font-medium">Description:</span> {detailMedicine.description}
                      </div>
                    )}

                        </>
                      );
                    })()}
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </div>
        <Dialog open={Boolean(detailBatch)} onOpenChange={(open) => { if (!open) setDetailBatch(null); }}>
          <DialogContent className="max-h-[90vh] max-w-5xl overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Batch {detailBatch?.batch_number || detailBatch?.batchNumber || ''} Details</DialogTitle>
            </DialogHeader>
            {detailBatch && (
              <div className="space-y-6">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {[
                    ['Batch Number', detailBatch.batch_number || detailBatch.batchNumber],
                    ['Medicine', detailMedicine?.brand_name || detailMedicine?.brandName || detailMedicine?.name],
                    ['Expiry', detailBatch.expiry_date || detailBatch.expiryDate],
                    ['Cost', formatCurrency(detailBatch.purchase_price || detailBatch.purchasePrice || 0)],
                    ['Selling Price', formatCurrency(detailBatch.selling_price || detailBatch.sellingPrice || 0)],
                    ['Initial Quantity', detailBatch.initial_quantity ?? detailBatch.initialQuantity ?? detailBatch.received_quantity ?? '—'],
                    ['Current Quantity', getBatchQuantity(detailBatch)],
                    ['Supplier', detailBatch.supplier_name || detailBatch.supplierName || detailBatch.supplier?.name || '—'],
                    ['Received Date', detailBatch.received_at || detailBatch.receivedAt || detailBatch.created_at || detailBatch.createdAt || '—'],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-md border p-3">
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <p className="mt-1 font-medium">{value || '—'}</p>
                    </div>
                  ))}
                </div>
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-semibold">Stock movement history</h3>
                    <div className="flex gap-2">
                      {canAdjustStock && <Button size="sm" variant="outline" onClick={() => openStockManagement(detailMedicine, detailBatch)}>Adjust Stock</Button>}
                      {canTransferStock && <Button size="sm" variant="outline" onClick={() => openStockManagement(detailMedicine, detailBatch)}>Transfer Stock</Button>}
                    </div>
                  </div>
                  {canViewMovements ? (
                    <div className="overflow-x-auto rounded-md border">
                      <Table>
                        <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Type</TableHead><TableHead>Quantity</TableHead><TableHead>Reference</TableHead><TableHead>User</TableHead></TableRow></TableHeader>
                        <TableBody>
                          {batchMovementsLoading ? (
                            <TableRow><TableCell colSpan={5} className="py-6 text-center">Loading movements…</TableCell></TableRow>
                          ) : batchMovements.length === 0 ? (
                            <TableRow><TableCell colSpan={5} className="py-6 text-center text-muted-foreground">No movement history recorded.</TableCell></TableRow>
                          ) : batchMovements.map((movement, index) => (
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
                  ) : <p className="text-sm text-muted-foreground">You do not have permission to view stock movements.</p>}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
        <MedicineImportDialog
          open={importDialogOpen}
          onOpenChange={setImportDialogOpen}
          tenantId={tenantId}
          onImported={loadMedicines}
        />

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Medicines</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{medicines.length}</div>
              <p className="text-xs text-muted-foreground">Unique medicine types</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Units</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalItems}</div>
              <p className="text-xs text-muted-foreground">All stock items</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
              <AlertCircle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">{lowStockCount}</div>
              <p className="text-xs text-muted-foreground">Below 10 units</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Value</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(totalValue)}</div>
              <p className="text-xs text-muted-foreground">Inventory worth</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Medicine Inventory</CardTitle>
              <div className="relative w-64">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search medicines..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : filteredMedicines.length === 0 ? (
              <div className="p-8 flex justify-center items-center flex-col">
                <img 
                  src="https://cdn.dribbble.com/userupload/41743791/file/original-d026ae16cb5f4fbbab99524ad8706ba6.png?resize=400x0" 
                  alt="No medicines found" 
                  className="max-w-xs mb-4"
                />
                <p className="text-muted-foreground">No medicines found</p>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Medicine</TableHead>
                      <TableHead>Total Quantity</TableHead>
                      <TableHead>Batches</TableHead>
                      <TableHead>Earliest Expiry</TableHead>
                      <TableHead>Stock Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredMedicines.map((medicine) => {
                      const totalQty = calculateTotalQuantity(medicine);
                      const isLowStock = calculateLowStock(medicine);
                      const batchCount = getMedicineBatches(medicine).length;
                      const earliestExpiry = getMedicineEarliestExpiry(medicine);
                      const expiryStatus = getMedicineExpiryStatus(medicine);
                      
                      return (
                        <TableRow key={medicine.id} className={isLowStock ? 'bg-red-50' : ''}>
                          <TableCell>
                            <button type="button" className="text-left font-medium hover:text-primary hover:underline" onClick={() => handleViewDetails(medicine)}>
                              {medicine.brand_name || medicine.brandName || medicine.name}
                            </button>
                            <div className="text-sm text-muted-foreground">{medicine.generic_name || medicine.genericName}</div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span className={isLowStock ? 'text-destructive font-bold' : 'font-medium'}>
                                {totalQty}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            {batchCount}
                          </TableCell>
                          <TableCell>{earliestExpiry ? format(earliestExpiry, 'dd/MM/yyyy') : '—'}</TableCell>
                          <TableCell>
                            <Badge variant={expiryStatus === 'Expired' ? 'destructive' : expiryStatus === 'Expiring Soon' ? 'warning' : 'success'}>
                              {expiryStatus}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              {canReceiveStock && (
                                <Button variant="ghost" size="icon" onClick={() => openStockManagement(medicine)} title="Receive Stock">
                                  <Layers className="h-4 w-4" />
                                </Button>
                              )}
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => handleViewDetails(medicine)}
                                title="View Details"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => handleEditClick(medicine)}
                                title="Edit Medicine"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => handleDeleteClick(medicine)}
                                title="Delete Medicine"
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation Modal */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Confirm Delete
            </DialogTitle>
          </DialogHeader>
          
          <div className="py-4">
            <p className="text-gray-700 dark:text-gray-300">
              Are you sure you want to delete <span className="font-semibold">{medicineToDelete?.brand_name}</span>?
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              This action cannot be undone. This will permanently delete the medicine and all associated stock records.
            </p>
          </div>

          <div className="flex gap-3 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancelDelete}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={deleting}
              className="gap-2"
            >
              {deleting ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Deleting....
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  Delete
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};