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
import { EmptyState } from '../../../components/ui/empty-state';
import { Package, AlertCircle, Plus, Search, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useCurrency } from '../../../hooks/useCurrency';
import { useTenantData } from '../../../hooks/useTenantData';

export const InventoryPage = () => {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState(null);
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


  const loadMedicines = async () => {
    try {
      setLoading(true);
      const response = await ownerService.getInventory();
      const medicinesArray = response?.medicineList.results || response || [];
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


  const handleSubmit = async (e) => {
    e.preventDefault();
    toast.info('Medicine management is not available in owner view');
    setDialogOpen(false);
  };

  const handleDelete = async (id) => {
    toast.info('Medicine deletion is not available in owner view');
  };

  const handleEdit = (medicine) => {
    setEditingMedicine(medicine);
    setFormData({
      name: medicine.name,
      generic_name: medicine.generic_name || '',
      manufacturer: medicine.manufacturer || '',
      category: medicine.category,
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
    med.generic_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    med.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const lowStockCount = medicines.filter(m => (m.stock || 0) < 10).length;
  const totalValue = medicines.reduce((sum, m) => sum + ((m.selling_price || 0) * (m.stock || 0)), 0);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Inventory Management</h1>
          <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Medicine
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingMedicine ? 'Edit Medicine' : 'Add New Medicine'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label>Name *</Label>
                  <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
                </div>
                <div>
                  <Label>Generic Name *</Label>
                  <Input value={formData.generic_name} onChange={(e) => setFormData({...formData, generic_name: e.target.value})} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Manufacturer *</Label>
                    <Input value={formData.manufacturer} onChange={(e) => setFormData({...formData, manufacturer: e.target.value})} required />
                  </div>
                  <div>
                    <Label>Category *</Label>
                    <Input value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} required />
                  </div>
                </div>
                <div>
                  <Label>Unit *</Label>
                  <Input value={formData.unit} onChange={(e) => setFormData({...formData, unit: e.target.value})} placeholder="e.g., tablets, ml, mg" required />
                </div>
                <div>
                  <Label>Description</Label>
                  <Input value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
                </div>
                <Button type="submit" className="w-full">{editingMedicine ? 'Update' : 'Add'} Medicine</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Items</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{medicines.length}</div>
              <p className="text-xs text-muted-foreground">Unique medicines</p>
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
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(totalValue.toFixed(2)) }</div>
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
                {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : filteredMedicines.length === 0 ? (
              <h1>not found</h1>
            ) : (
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
                    <TableRow key={medicine.id}>
                      <TableCell className="font-medium">{medicine.name}</TableCell>
                      <TableCell>{medicine.genericName}</TableCell>
                      <TableCell>{medicine.category}</TableCell>
                      <TableCell>{medicine.manufacturer}</TableCell>
                      <TableCell>{medicine.unit}</TableCell>
                      <TableCell>
                        <span className={(medicine.stock || 0) < 10 ? 'text-destructive font-medium' : ''}>
                          {medicine.stock || 0}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(medicine)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(medicine.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};
