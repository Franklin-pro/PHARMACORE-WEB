import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { ownerService } from '../../../services/owner.service';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../../components/ui/dialog';
import { Label } from '../../../components/ui/label';
import { Skeleton } from '../../../components/ui/skeleton';
import { Package, AlertCircle, Plus, Search, Edit, Trash2, AlertTriangle, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { useCurrency } from '../../../hooks/useCurrency';
import { useTenantData } from '../../../hooks/useTenantData';
import { useAuth } from '../../../hooks/useAuth';
import { hasPermission } from '../../../utils/permissions';
import { MedicineImportDialog } from '../../../components/forms/MedicineImportDialog';
import useAuthStore from '../../../store/auth.store';

export const InventoryPage = () => {
  const [medicines, setMedicines] = useState([]);
  const [summary, setSummary] = useState({ totalItems: 0, lowStock: 0, totalValue: '0' });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState(null);
  const [medicineToDelete, setMedicineToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '', 
    generic_name: '', 
    manufacturer: '', 
    category: '', 
    unit: '', 
    description: '',
    batch_number: '',
    quantity: '',
    purchase_price: '',
    selling_price: '',
    expiry_date: '',
    manufacture_date: ''
  });

  const { formatCurrency } = useCurrency();
  const tenantId = useAuthStore((state) => state.tenantId);
  const { user } = useAuth();
  const canImportMedicine = hasPermission(user, 'medicine.import');

  const loadMedicines = async () => {
    try {
      setLoading(true);
      const response = await ownerService.getInventory();
      
      // Set summary from response
      if (response?.summary) {
        setSummary(response.summary);
      }
      
      // Set medicines from response
      const medicinesArray = response?.medicineList?.results || response?.results || [];
      setMedicines(Array.isArray(medicinesArray) ? medicinesArray : []);
      
    } catch (error) {
      if (error.code !== 'ECONNABORTED' && error.code !== 'ERR_CANCELED') {
        console.error('Failed to load medicines:', error);
        toast.error('Failed to load inventory');
      }
    } finally {
      setLoading(false);
    }
  };

  // Auto-refetch when tenant switches
  useTenantData(loadMedicines);

  useEffect(() => {
    loadMedicines();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    toast.info('Medicine management is not available in owner view');
    setDialogOpen(false);
    resetForm();
  };

  const handleDeleteClick = (medicine) => {
    setMedicineToDelete(medicine);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!medicineToDelete) return;
    
    setDeleting(true);
    try {
      const medicineId = medicineToDelete.medicineId || medicineToDelete.id;
      const res = await ownerService.deleteMedicine(medicineId);
      
      if (res.success) {
        toast.success('Medicine deleted successfully');
        setDeleteDialogOpen(false);
        setMedicineToDelete(null);
        // Refresh the list
        await loadMedicines();
      } else {
        toast.error(res.message || 'Failed to delete medicine');
      }
    } catch (error) {
      console.error('Delete error:', error);
      toast.error(error.response?.data?.message || error.message || 'Failed to delete medicine');
    } finally {
      setDeleting(false);
    }
  };

  const handleCancelDelete = () => {
    setDeleteDialogOpen(false);
    setMedicineToDelete(null);
  };

  const handleEdit = (medicine) => {
    setEditingMedicine(medicine);
    setFormData({
      name: medicine.name || '',
      generic_name: medicine.genericName || medicine.generic_name || '',
      manufacturer: medicine.manufacturer || '',
      category: medicine.category || '',
      unit: medicine.unit || '',
      description: medicine.description || '',
      batch_number: '',
      quantity: '',
      purchase_price: '',
      selling_price: '',
      expiry_date: '',
      manufacture_date: ''
    });
    setDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({ 
      name: '', 
      generic_name: '', 
      manufacturer: '', 
      category: '', 
      unit: '', 
      description: '',
      batch_number: '',
      quantity: '',
      purchase_price: '',
      selling_price: '',
      expiry_date: '',
      manufacture_date: ''
    });
    setEditingMedicine(null);
  };

  const filteredMedicines = medicines.filter(med =>
    med.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    med.genericName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    med.generic_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    med.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold">Inventory Management</h1>
          <div className="flex flex-wrap gap-2">
          {canImportMedicine && (
            <Button variant="outline" onClick={() => setImportDialogOpen(true)}>
              <Upload className="mr-2 h-4 w-4" />
              Smart Import
            </Button>
          )}
          <Dialog open={dialogOpen} onOpenChange={(open) => { 
            setDialogOpen(open); 
            if (!open) resetForm(); 
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Medicine
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingMedicine ? 'Edit Medicine' : 'Add New Medicine'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="name">Name *</Label>
                  <Input 
                    id="name"
                    value={formData.name} 
                    onChange={(e) => setFormData({...formData, name: e.target.value})} 
                    required 
                  />
                </div>
                
                <div>
                  <Label htmlFor="generic_name">Generic Name *</Label>
                  <Input 
                    id="generic_name"
                    value={formData.generic_name} 
                    onChange={(e) => setFormData({...formData, generic_name: e.target.value})} 
                    required 
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="manufacturer">Manufacturer *</Label>
                    <Input 
                      id="manufacturer"
                      value={formData.manufacturer} 
                      onChange={(e) => setFormData({...formData, manufacturer: e.target.value})} 
                      required 
                    />
                  </div>
                  <div>
                    <Label htmlFor="category">Category *</Label>
                    <Input 
                      id="category"
                      value={formData.category} 
                      onChange={(e) => setFormData({...formData, category: e.target.value})} 
                      required 
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="unit">Unit *</Label>
                  <Input 
                    id="unit"
                    value={formData.unit} 
                    onChange={(e) => setFormData({...formData, unit: e.target.value})} 
                    placeholder="e.g., tablets, ml, mg" 
                    required 
                  />
                </div>
                
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Input 
                    id="description"
                    value={formData.description} 
                    onChange={(e) => setFormData({...formData, description: e.target.value})} 
                  />
                </div>

                <Button type="submit" className="w-full">
                  {editingMedicine ? 'Update' : 'Add'} Medicine
                </Button>
              </form>
            </DialogContent>
          </Dialog>
          </div>
        </div>

        <MedicineImportDialog
          open={importDialogOpen}
          onOpenChange={setImportDialogOpen}
          tenantId={tenantId}
          onImported={loadMedicines}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Items</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.totalItems || medicines.length}</div>
              <p className="text-xs text-muted-foreground">Unique medicines</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
              <AlertCircle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">{summary.lowStock || 0}</div>
              <p className="text-xs text-muted-foreground">Below {summary.lowStockThreshold || 10} units</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Value</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(parseFloat(summary.totalValue || 0))}
              </div>
              <p className="text-xs text-muted-foreground">Inventory worth</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Medicine List</CardTitle>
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
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : filteredMedicines.length === 0 ? (
              <div className="text-center py-8">
                <Package className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
                <h3 className="mt-4 text-lg font-semibold">No medicines found</h3>
                <p className="text-sm text-muted-foreground">
                  {searchTerm ? 'Try adjusting your search' : 'Add your first medicine to get started'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Generic Name</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Manufacturer</TableHead>
                      <TableHead>Unit</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredMedicines.map((medicine) => (
                      <TableRow key={medicine.medicineId || medicine.id}>
                        <TableCell className="font-medium">{medicine.name}</TableCell>
                        <TableCell>{medicine.genericName || medicine.generic_name}</TableCell>
                        <TableCell>{medicine.category}</TableCell>
                        <TableCell>{medicine.manufacturer}</TableCell>
                        <TableCell>{medicine.unit}</TableCell>
                        <TableCell>
                          <span className={(medicine.stock || 0) < (summary.lowStockThreshold || 10) ? 'text-destructive font-medium' : ''}>
                            {medicine.stock || 0}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleEdit(medicine)}
                            title="Edit medicine"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleDeleteClick(medicine)}
                            title="Delete medicine"
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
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
              Are you sure you want to delete <span className="font-semibold">{medicineToDelete?.name}</span>?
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
                  Deleting...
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