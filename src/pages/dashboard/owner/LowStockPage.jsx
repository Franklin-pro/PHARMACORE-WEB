import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Badge } from '../../../components/ui/badge';
import { ownerService } from '../../../services/owner.service';
import { Package, Search, Download, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export const LowStockPage = () => {
  const [lowStockMedicines, setLowStockMedicines] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [thresholdFilter, setThresholdFilter] = useState(10);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLowStockMedicines();
  }, [thresholdFilter]);

  const loadLowStockMedicines = async () => {
    try {
      setLoading(true);
      const response = await ownerService.getInventory();
      const allMedicines = response.data || response || [];
      // Filter medicines with quantity below threshold
      const lowStock = allMedicines.filter(med => (med.quantity || 0) <= thresholdFilter);
      setLowStockMedicines(lowStock);
    } catch (error) {
      console.error('Failed to load low stock medicines:', error);
      toast.error('Failed to load low stock medicines');
    } finally {
      setLoading(false);
    }
  };

  const filteredMedicines = lowStockMedicines.filter(medicine =>
    medicine.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    medicine.generic_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStockStatus = (quantity) => {
    if (quantity === 0) return { status: 'out-of-stock', label: 'Out of Stock' };
    if (quantity <= 5) return { status: 'critical', label: 'Critical' };
    if (quantity <= 10) return { status: 'low', label: 'Low Stock' };
    return { status: 'normal', label: 'Normal' };
  };

  const exportData = () => {
    const csvContent = [
      ['Medicine Name', 'Generic Name', 'Category', 'Current Stock', 'Unit', 'Status', 'Selling Price'],
      ...filteredMedicines.map(medicine => {
        const { label } = getStockStatus(medicine.quantity);
        return [
          medicine.name,
          medicine.generic_name,
          medicine.category,
          medicine.quantity,
          medicine.unit,
          label,
          medicine.selling_price || '0.00'
        ];
      })
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `low-stock-medicines-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Package className="h-8 w-8 text-red-500" />
            <div>
              <h1 className="text-3xl font-bold">Low Stock Management</h1>
              <p className="text-muted-foreground">Monitor medicines with low inventory</p>
            </div>
          </div>
          <Button onClick={exportData}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Out of Stock</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {filteredMedicines.filter(m => m.quantity === 0).length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Critical (≤5)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-500">
                {filteredMedicines.filter(m => m.quantity > 0 && m.quantity <= 5).length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Low Stock (≤10)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-500">
                {filteredMedicines.filter(m => m.quantity > 5 && m.quantity <= 10).length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {filteredMedicines.length}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Low Stock Medicines</CardTitle>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <AlertCircle className="h-4 w-4 text-muted-foreground" />
                  <select
                    value={thresholdFilter}
                    onChange={(e) => setThresholdFilter(Number(e.target.value))}
                    className="px-3 py-2 border rounded-md"
                  >
                    <option value={5}>Threshold: 5</option>
                    <option value={10}>Threshold: 10</option>
                    <option value={20}>Threshold: 20</option>
                    <option value={50}>Threshold: 50</option>
                  </select>
                </div>
                <div className="flex items-center space-x-2">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search medicines..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-64"
                  />
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Medicine Name</TableHead>
                    <TableHead>Generic Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Current Stock</TableHead>
                    <TableHead>Unit</TableHead>
                    <TableHead>Selling Price</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMedicines.map((medicine) => {
                    const { status, label } = getStockStatus(medicine.quantity);
                    return (
                      <TableRow key={medicine.id}>
                        <TableCell className="font-medium">{medicine.name}</TableCell>
                        <TableCell>{medicine.generic_name}</TableCell>
                        <TableCell>{medicine.category}</TableCell>
                        <TableCell>
                          <span className={`font-bold ${
                            medicine.quantity === 0 ? 'text-red-600' :
                            medicine.quantity <= 5 ? 'text-red-500' :
                            'text-orange-500'
                          }`}>
                            {medicine.quantity}
                          </span>
                        </TableCell>
                        <TableCell>{medicine.unit}</TableCell>
                        <TableCell>${(medicine.selling_price || 0).toFixed(2)}</TableCell>
                        <TableCell>
                          <Badge variant={
                            status === 'out-of-stock' ? 'destructive' :
                            status === 'critical' ? 'destructive' :
                            status === 'low' ? 'secondary' : 'outline'
                          }>
                            {label}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};