import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Badge } from '../../../components/ui/badge';
import { ownerService } from '../../../services/owner.service';
import { AlertTriangle, Calendar, Search, Download } from 'lucide-react';
import { toast } from 'sonner';

// Define the medicine interface based on your API response


export const ExpiryPage = () => {
  const [expiringMedicines, setExpiringMedicines] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [daysFilter, setDaysFilter] = useState(30);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadExpiringMedicines();
  }, [daysFilter]);

  const loadExpiringMedicines = async () => {
    try {
      setLoading(true);
      const response = await ownerService.getInventory();
      
      // Handle different response structures
      let allMedicines = [];
      if (response.data && Array.isArray(response.data)) {
        allMedicines = response.data;
      } else if (response.results && Array.isArray(response.results)) {
        allMedicines = response.results;
      } else if (Array.isArray(response)) {
        allMedicines = response;
      } else {
        allMedicines = [];
      }
      
      // Filter medicines expiring within the specified days
      const today = new Date();
      const futureDate = new Date();
      futureDate.setDate(today.getDate() + daysFilter);
      
      const expiring = allMedicines.filter(med => {
        if (!med.expiryDate) return false;
        const expiryDate = new Date(med.expiryDate);
        return expiryDate >= today && expiryDate <= futureDate;
      });
      
      setExpiringMedicines(expiring);
    } catch (error) {
      console.error('Failed to load expiring medicines:', error);
      toast.error('Failed to load expiring medicines');
    } finally {
      setLoading(false);
    }
  };

  const filteredMedicines = expiringMedicines.filter(medicine =>
    (medicine.batch_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
     medicine.supplier_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
     medicine.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
     medicine.generic_name?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getExpiryStatus = (expiryDate) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const daysUntilExpiry = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilExpiry < 0) return { status: 'expired', days: Math.abs(daysUntilExpiry) };
    if (daysUntilExpiry <= 7) return { status: 'critical', days: daysUntilExpiry };
    if (daysUntilExpiry <= 30) return { status: 'warning', days: daysUntilExpiry };
    return { status: 'normal', days: daysUntilExpiry };
  };

  const exportData = () => {
    const csvContent = [
      ['Batch Number', 'Quantity', 'Manufacture Date', 'Expiry Date', 'Supplier', 'Days Until Expiry', 'Status'],
      ...filteredMedicines.map(medicine => {
        const { status, days } = getExpiryStatus(medicine.expiryDate);
        return [
          medicine.batch_number,
          medicine.quantity,
          new Date(medicine.manufactureDate).toLocaleDateString(),
          new Date(medicine.expiryDate).toLocaleDateString(),
          medicine.supplier_name,
          status === 'expired' ? `Expired ${days} days ago` : `${days} days`,
          status
        ];
      })
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expiring-medicines-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  // Calculate statistics based on filtered medicines
  const expiredCount = filteredMedicines.filter(m => getExpiryStatus(m.expiryDate).status === 'expired').length;
  const criticalCount = filteredMedicines.filter(m => getExpiryStatus(m.expiryDate).status === 'critical').length;
  const warningCount = filteredMedicines.filter(m => getExpiryStatus(m.expiryDate).status === 'warning').length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-8 w-8 text-orange-500" />
            <div>
              <h1 className="text-3xl font-bold">Expiry Management</h1>
              <p className="text-muted-foreground">Monitor medicines nearing expiry</p>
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
              <CardTitle className="text-sm font-medium">Expired</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {expiredCount}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Critical (≤7 days)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-500">
                {criticalCount}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Warning (≤30 days)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-500">
                {warningCount}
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
              <CardTitle>Expiring Medicines</CardTitle>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <select
                    value={daysFilter}
                    onChange={(e) => setDaysFilter(Number(e.target.value))}
                    className="px-3 py-2 border rounded-md"
                  >
                    <option value={7}>Next 7 days</option>
                    <option value={30}>Next 30 days</option>
                    <option value={60}>Next 60 days</option>
                    <option value={90}>Next 90 days</option>
                  </select>
                </div>
                <div className="flex items-center space-x-2">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by batch number or supplier..."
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
            ) : filteredMedicines.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No medicines found expiring within the selected timeframe
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Batch Number</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Manufacture Date</TableHead>
                    <TableHead>Expiry Date</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Days Until Expiry</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMedicines.map((medicine) => {
                    const { status, days } = getExpiryStatus(medicine.expiryDate);
                    return (
                      <TableRow key={medicine.id}>
                        <TableCell className="font-medium">{medicine.batch_number}</TableCell>
                        <TableCell>{medicine.quantity}</TableCell>
                        <TableCell>{new Date(medicine.manufactureDate).toLocaleDateString()}</TableCell>
                        <TableCell>{new Date(medicine.expiryDate).toLocaleDateString()}</TableCell>
                        <TableCell>{medicine.supplier_name}</TableCell>
                        <TableCell>{medicine.supplier_phone}</TableCell>
                        <TableCell>
                          {status === 'expired' ? `Expired ${days} days ago` : `${days} days`}
                        </TableCell>
                        <TableCell>
                          <Badge variant={
                            status === 'expired' ? 'destructive' :
                            status === 'critical' ? 'destructive' :
                            status === 'warning' ? 'secondary' : 'outline'
                          }>
                            {status === 'expired' ? 'Expired' :
                             status === 'critical' ? 'Critical' :
                             status === 'warning' ? 'Warning' : 'Normal'}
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