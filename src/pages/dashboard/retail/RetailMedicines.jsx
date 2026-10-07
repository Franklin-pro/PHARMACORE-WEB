import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { retailsService } from '../../../services/retails.service';
import { 
  Plus, 
  AlertCircle, 
  Edit, 
  Trash2, 
  Search, 
  Filter,
  Package,
  Pill,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  MoreVertical,
  Eye,
  RefreshCw,
  Download,
  Printer
} from 'lucide-react';
import { RetailDashboardLayout } from '../../../components/layout/RetailDashboardLayout';
import MedicineForm from './MedicineForm';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../components/ui/table';
import { Alert, AlertDescription } from '../../../components/ui/alert';
import { Badge } from '../../../components/ui/badge';
import { formatCurrency as formatCurrencyAmount } from '../../../utils/currency';
import { useCurrency } from '../../../hooks/useCurrency';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../../components/ui/dialog';
import { Input } from '../../../components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../../components/ui/dropdown-menu';
import { toast } from 'sonner';
import { useAuth } from '../../../hooks/useAuth';
import { hasPermission } from '../../../utils/permissions';

const RetailMedicines = () => {
  const { user } = useAuth();
  const canAddMedicine = hasPermission(user, 'medicine.add') &&
    hasPermission(user, 'inventory.receive');
  const canEditMedicine = hasPermission(user, 'medicine.edit');
  const canDeleteMedicine = hasPermission(user, 'medicine.delete');
  const { currency, resolveCurrencyFromApi } = useCurrency();
  const [medicines, setMedicines] = useState([]);
  const [filteredMedicines, setFilteredMedicines] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState(null);

  useEffect(() => {
    loadMedicines();
  }, []);

  useEffect(() => {
    filterMedicines();
  }, [searchTerm, statusFilter, medicines]);

  const loadMedicines = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await retailsService.getMedicines();
      
      let medicinesData = [];
      if (response?.success) {
        medicinesData = Array.isArray(response.data) ? response.data : [];
        resolveCurrencyFromApi(response, 'RWF');
      } else if (Array.isArray(response)) {
        medicinesData = response;
      } else if (Array.isArray(response?.data)) {
        medicinesData = response.data;
      }
      
      setMedicines(medicinesData);
      setFilteredMedicines(medicinesData);
    } catch (error) {
      console.error('Error loading medicines:', error);
      setError('Failed to load medicines. Please try again.');
      setMedicines([]);
      setFilteredMedicines([]);
    } finally {
      setLoading(false);
    }
  };

  const filterMedicines = () => {
    let filtered = [...medicines];

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(medicine => 
        medicine.name?.toLowerCase().includes(term) ||
        medicine.generic_name?.toLowerCase().includes(term) ||
        medicine.wholesale_name?.toLowerCase().includes(term) ||
        medicine.category?.toLowerCase().includes(term) ||
        medicine.manufacturer?.toLowerCase().includes(term)
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(medicine => {
        const stock = medicine.RetailStocks?.[0] || {};
        const isExpired = stock.expiry_date && new Date(stock.expiry_date) < new Date();
        const isExpiringSoon = stock.expiry_date && !isExpired && 
          new Date(stock.expiry_date) <= new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        
        switch (statusFilter) {
          case 'in-stock':
            return medicine.has_stock && !isExpired;
          case 'out-of-stock':
            return !medicine.has_stock;
          case 'expired':
            return isExpired;
          case 'expiring-soon':
            return isExpiringSoon;
          default:
            return true;
        }
      });
    }

    setFilteredMedicines(filtered);
  };

  const handleDelete = async () => {
    if (!canDeleteMedicine) return;
    if (!selectedMedicine) return;
    
    setDeleting(true);
    try {
      await retailsService.deleteMedicine(selectedMedicine.id);
      toast.success(`${selectedMedicine.name} deleted successfully`);
      setShowDeleteDialog(false);
      setSelectedMedicine(null);
      loadMedicines();
    } catch (error) {
      console.error('Error deleting medicine:', error);
      toast.error('Failed to delete medicine. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const handleEdit = (medicine) => {
    if (!canEditMedicine) return;
    setEditingMedicine(medicine);
    setShowForm(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingMedicine(null);
  };

  const handleFormSuccess = () => {
    handleFormClose();
    loadMedicines();
    toast.success(editingMedicine ? 'Medicine updated successfully' : 'Medicine added successfully');
  };

  const formatCurrency = (amount) => {
    return formatCurrencyAmount(amount, currency);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getMedicineStatus = (medicine) => {
    const stock = medicine.RetailStocks?.[0] || {};
    const isExpired = stock.expiry_date && new Date(stock.expiry_date) < new Date();
    const isExpiringSoon = stock.expiry_date && !isExpired && 
      new Date(stock.expiry_date) <= new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    if (!medicine.has_stock || (stock.quantity || 0) === 0) {
      return { label: 'Out of Stock', variant: 'destructive', icon: XCircle };
    }
    if (isExpired) {
      return { label: 'Expired', variant: 'destructive', icon: AlertTriangle };
    }
    if (isExpiringSoon) {
      return { label: 'Expiring Soon', variant: 'outline', icon: Clock, className: 'text-amber-600 border-amber-300' };
    }
    return { label: 'In Stock', variant: 'outline', icon: CheckCircle, className: 'text-green-600 border-green-300' };
  };

  const getStockLevel = (medicine) => {
    const stock = medicine.RetailStocks?.[0] || {};
    const quantity = stock.quantity || 0;
    if (quantity === 0) return { level: 'empty', color: 'text-red-600', label: 'Out of Stock' };
    if (quantity <= 10) return { level: 'low', color: 'text-amber-600', label: 'Low Stock' };
    if (quantity <= 30) return { level: 'medium', color: 'text-blue-600', label: 'Medium Stock' };
    return { level: 'high', color: 'text-green-600', label: 'Well Stocked' };
  };

  // Summary statistics
  const summaryStats = {
    total: medicines.length,
    inStock: medicines.filter(m => m.has_stock).length,
    outOfStock: medicines.filter(m => !m.has_stock).length,
    expiring: medicines.filter(m => {
      const stock = m.RetailStocks?.[0] || {};
      return stock.expiry_date && 
        new Date(stock.expiry_date) <= new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) &&
        new Date(stock.expiry_date) >= new Date();
    }).length,
    expired: medicines.filter(m => {
      const stock = m.RetailStocks?.[0] || {};
      return stock.expiry_date && new Date(stock.expiry_date) < new Date();
    }).length,
  };

  return (
    <RetailDashboardLayout>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Medicines Inventory</h1>
            <p className="text-gray-500 mt-1">Manage your pharmacy stock efficiently</p>
          </div>
          <div className="flex items-center gap-3">
            <Button 
              variant="outline" 
              size="sm"
              onClick={loadMedicines}
              className="flex items-center gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
            {canAddMedicine && (
              <Button
                onClick={() => setShowForm(true)}
                className="flex items-center gap-2 shadow-md shadow-primary/20"
              >
                <Plus className="h-4 w-4" />
                Add New Medicine
              </Button>
            )}
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive" className="rounded-xl">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">Total</p>
                <p className="text-2xl font-bold text-gray-900">{summaryStats.total}</p>
              </div>
              <div className="p-2 bg-blue-50 rounded-lg">
                <Package className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">In Stock</p>
                <p className="text-2xl font-bold text-green-600">{summaryStats.inStock}</p>
              </div>
              <div className="p-2 bg-green-50 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">Out of Stock</p>
                <p className="text-2xl font-bold text-red-600">{summaryStats.outOfStock}</p>
              </div>
              <div className="p-2 bg-red-50 rounded-lg">
                <XCircle className="h-5 w-5 text-red-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">Expiring Soon</p>
                <p className="text-2xl font-bold text-amber-600">{summaryStats.expiring}</p>
              </div>
              <div className="p-2 bg-amber-50 rounded-lg">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">Expired</p>
                <p className="text-2xl font-bold text-red-600">{summaryStats.expired}</p>
              </div>
              <div className="p-2 bg-red-50 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-red-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Main Table Card */}
        <Card className="border-0 shadow-sm rounded-xl overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-gray-50/50 to-white border-b border-gray-100/80 pb-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-primary/10 rounded-xl">
                  <Pill className="h-5 w-5 text-primary" />
                </div>
                <CardTitle className="text-lg font-semibold text-gray-900">
                  All Medicines
                </CardTitle>
                <Badge variant="outline" className="ml-2">
                  {filteredMedicines.length} items
                </Badge>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search medicines..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 w-full md:w-64 h-10 bg-white border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-10 px-3 border border-gray-200 rounded-lg bg-white text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                >
                  <option value="all">All Status</option>
                  <option value="in-stock">In Stock</option>
                  <option value="out-of-stock">Out of Stock</option>
                  <option value="expiring-soon">Expiring Soon</option>
                  <option value="expired">Expired</option>
                </select>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="text-center py-16">
                <div className="inline-block animate-spin rounded-full h-10 w-10 border-4 border-primary/20 border-t-primary"></div>
                <p className="mt-4 text-gray-500 font-medium">Loading medicines...</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50/50">
                      <TableHead className="w-[200px] font-semibold text-gray-700">Medicine</TableHead>
                      <TableHead className="font-semibold text-gray-700">Wholesale</TableHead>
                      <TableHead className="font-semibold text-gray-700">Category</TableHead>
                      <TableHead className="font-semibold text-gray-700">Stock</TableHead>
                      <TableHead className="font-semibold text-gray-700">Purchase Price</TableHead>
                      <TableHead className="font-semibold text-gray-700">Selling Price</TableHead>
                      <TableHead className="font-semibold text-gray-700">Expiry</TableHead>
                      <TableHead className="font-semibold text-gray-700">Status</TableHead>
                      <TableHead className="text-right font-semibold text-gray-700">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredMedicines.length > 0 ? (
                      filteredMedicines.map((medicine) => {
                        const stock = medicine.RetailStocks?.[0] || {};
                        const status = getMedicineStatus(medicine);
                        const stockLevel = getStockLevel(medicine);
                        const isExpired = stock.expiry_date && new Date(stock.expiry_date) < new Date();
                        
                        return (
                          <TableRow 
                            key={medicine.id} 
                            className={`hover:bg-gray-50/50 transition-colors ${isExpired ? 'bg-red-50/30' : ''}`}
                          >
                            <TableCell>
                              <div className="space-y-1">
                                <div className="font-semibold text-gray-900">{medicine.name}</div>
                                {medicine.generic_name && (
                                  <div className="text-xs text-gray-500">{medicine.generic_name}</div>
                                )}
                                {medicine.manufacturer && (
                                  <div className="text-xs text-gray-400">{medicine.manufacturer}</div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <span className="text-sm text-gray-700">
                                {medicine.wholesale_name || medicine.supplier_name || 'N/A'}
                              </span>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="bg-gray-50">
                                {medicine.category || 'Uncategorized'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="space-y-1">
                                <div className={`font-semibold ${stockLevel.color}`}>
                                  {stock.quantity || 0} {medicine.unit || ''}
                                </div>
                                <div className="text-xs text-gray-500">
                                  Batch: {stock.batch_number || 'N/A'}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="font-medium text-gray-700">
                              {formatCurrency(parseFloat(stock.purchase_price) || 0)}
                            </TableCell>
                            <TableCell className="font-semibold text-green-600">
                              {formatCurrency(medicine.selling_price || parseFloat(stock.selling_price) || 0)}
                            </TableCell>
                            <TableCell>
                              <div className="space-y-1">
                                <div className={isExpired ? 'text-red-600 font-medium' : 'text-gray-700'}>
                                  {formatDate(stock.expiry_date)}
                                </div>
                                {stock.manufacture_date && (
                                  <div className="text-xs text-gray-400">
                                    Mfd: {formatDate(stock.manufacture_date)}
                                  </div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge 
                                variant={status.variant} 
                                className={`flex items-center gap-1.5 w-fit ${status.className || ''}`}
                              >
                                <status.icon className="h-3 w-3" />
                                {status.label}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              {(canEditMedicine || canDeleteMedicine) && <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                    <MoreVertical className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-48">
                                  {canEditMedicine && (
                                    <DropdownMenuItem
                                      onClick={() => handleEdit(medicine)}
                                      className="flex items-center gap-2 cursor-pointer"
                                    >
                                      <Edit className="h-4 w-4" />
                                      Edit Medicine
                                    </DropdownMenuItem>
                                  )}
                                  {canDeleteMedicine && (
                                    <DropdownMenuItem
                                      onClick={() => {
                                        setSelectedMedicine(medicine);
                                        setShowDeleteDialog(true);
                                      }}
                                      className="flex items-center gap-2 text-red-600 cursor-pointer hover:text-red-700"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                      Delete Medicine
                                    </DropdownMenuItem>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>}
                            </TableCell>
                          </TableRow>
                        );
                      })
                    ) : (
                      <TableRow>
                        <TableCell colSpan={9} className="text-center py-16 text-gray-500">
                          <div className="space-y-3">
                            <div className="w-16 h-16 mx-auto bg-gray-100 rounded-2xl flex items-center justify-center">
                              <Package className="h-8 w-8 text-gray-300" />
                            </div>
                            <p className="font-medium text-gray-600">No medicines found</p>
                            <p className="text-sm text-gray-400">
                              {searchTerm || statusFilter !== 'all' 
                                ? 'Try adjusting your search or filters' 
                                : 'Start by adding your first medicine'}
                            </p>
                            {!searchTerm && statusFilter === 'all' && canAddMedicine && (
                              <Button 
                                onClick={() => setShowForm(true)}
                                className="mt-2"
                              >
                                <Plus className="h-4 w-4 mr-2" />
                                Add Medicine
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Delete Confirmation Dialog */}
        {canDeleteMedicine && <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
          <DialogContent className="sm:max-w-[425px] rounded-xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-red-600">
                <AlertTriangle className="h-5 w-5" />
                Delete Medicine
              </DialogTitle>
              <DialogDescription>
                Are you sure you want to delete <span className="font-semibold text-gray-900">{selectedMedicine?.name}</span>?
                This action cannot be undone and will remove all associated stock records.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="gap-2 sm:gap-0">
              <Button 
                variant="outline" 
                onClick={() => setShowDeleteDialog(false)}
                disabled={deleting}
              >
                Cancel
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleDelete}
                disabled={deleting}
                className="flex items-center gap-2"
              >
                {deleting ? (
                  <>
                    <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>}

        {/* Medicine Form Modal */}
        {showForm && (canAddMedicine || canEditMedicine) && (
          <MedicineForm
            medicine={editingMedicine}
            onClose={handleFormClose}
            onSuccess={handleFormSuccess}
          />
        )}
      </div>
    </RetailDashboardLayout>
  );
};

export default RetailMedicines;