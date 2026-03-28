import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { retailsService } from '../../../services/retails.service';
import { Plus, AlertCircle } from 'lucide-react';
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

const RetailMedicines = () => {
  const { currency, resolveCurrencyFromApi } = useCurrency();
  const [medicines, setMedicines] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadMedicines();
  }, []);

  const loadMedicines = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await retailsService.getMedicines();
      
      // Handle different response structures
      let medicinesData = [];
      if (response?.success) {
        // Response from your API
        medicinesData = Array.isArray(response.data) ? response.data : [];
        resolveCurrencyFromApi(response, 'RWF');
      } else if (Array.isArray(response)) {
        // Direct array response
        medicinesData = response;
      } else if (Array.isArray(response?.data)) {
        // Response with data property
        medicinesData = response.data;
      }
      
      setMedicines(medicinesData);
    } catch (error) {
      console.error('Error loading medicines:', error);
      setError('Failed to load medicines. Please try again.');
      setMedicines([]);
    } finally {
      setLoading(false);
    }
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

  const isExpired = (expiryDate) => {
    if (!expiryDate) return false;
    return new Date(expiryDate) < new Date();
  };

  const isExpiringSoon = (expiryDate) => {
    if (!expiryDate) return false;
    const expiry = new Date(expiryDate);
    const today = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(today.getDate() + 30);
    return expiry <= thirtyDaysFromNow && expiry >= today;
  };

  return (
    <RetailDashboardLayout>
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Medicines Inventory</h1>
            <p className="text-gray-500 mt-1">Manage your pharmacy stock</p>
          </div>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add New Medicine
          </Button>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>All Medicines</CardTitle>
              <div className="text-sm text-gray-500">
                {medicines.length} items • Currency: {currency}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="mt-2 text-gray-500">Loading medicines...</p>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[200px]">Name & Details</TableHead>
                      <TableHead>Wholesale Name</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead>Purchase Price</TableHead>
                      <TableHead>Selling Price</TableHead>
                      <TableHead>Batch & Expiry</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {medicines.length > 0 ? (
                      medicines.map((medicine) => {
                        const stock = medicine.RetailStocks?.[0] || {};
                        const isExpiredFlag = isExpired(stock.expiry_date);
                        const isExpiringSoonFlag = isExpiringSoon(stock.expiry_date);
                        
                        return (
                          <TableRow key={medicine.id} className={isExpiredFlag ? 'bg-red-50' : ''}>
                            <TableCell>
                              <div>
                                <div className="font-medium">{medicine.name}</div>
                                {medicine.generic_name && (
                                  <div className="text-sm text-gray-500">
                                    {medicine.generic_name}
                                  </div>
                                )}
                                {medicine.manufacturer && (
                                  <div className="text-xs text-gray-400">
                                    {medicine.manufacturer}
                                  </div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <span className="text-sm text-gray-700">
                                {medicine.wholesale_name || medicine.wholesaleName || 'N/A'}
                              </span>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {medicine.category || 'Uncategorized'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="space-y-1">
                                <div className="font-medium">
                                  {medicine.quantity || stock.quantity || 0} {medicine.unit || ''}
                                </div>
                                <div className="text-xs text-gray-500">
                                  Batch: {stock.batch_number || 'N/A'}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="font-medium">
                              {formatCurrency(parseFloat(stock.purchase_price) || 0)}
                            </TableCell>
                            <TableCell className="font-medium text-green-600">
                              {formatCurrency(medicine.selling_price || parseFloat(stock.selling_price) || 0)}
                            </TableCell>
                            <TableCell>
                              <div className="space-y-1">
                                <div className={isExpiredFlag ? 'text-red-600' : ''}>
                                  {formatDate(stock.expiry_date)}
                                </div>
                                <div className="text-xs text-gray-500">
                                  Mfd: {formatDate(stock.manufacture_date)}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              {!medicine.has_stock ? (
                                <Badge variant="destructive">Out of Stock</Badge>
                              ) : isExpiredFlag ? (
                                <Badge variant="destructive">Expired</Badge>
                              ) : isExpiringSoonFlag ? (
                                <Badge variant="outline" className="text-amber-600 border-amber-300">
                                  Expiring Soon
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="text-green-600 border-green-300">
                                  In Stock
                                </Badge>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })
                    ) : (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                          <div className="space-y-2">
                            <AlertCircle className="h-8 w-8 mx-auto text-gray-300" />
                            <div>No medicines found</div>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => setShowForm(true)}
                              className="mt-2"
                            >
                              <Plus className="w-3 h-3 mr-1" />
                              Add your first medicine
                            </Button>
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

        {showForm && (
          <MedicineForm
            onClose={() => setShowForm(false)}
            onSuccess={() => {
              setShowForm(false);
              loadMedicines();
            }}
          />
        )}
      </div>
    </RetailDashboardLayout>
  );
};

export default RetailMedicines;
