import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { retailsService } from '../../../services/retails.service';
import { Plus, AlertTriangle } from 'lucide-react';
import { RetailDashboardLayout } from '../../../components/layout/RetailDashboardLayout';
import StockForm from './StockForm';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../components/ui/table';
import MedicineForm from './MedicineForm';

const RetailStock = () => {
  const [medicines, setMedicines] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [expiringMedicines, setExpiringMedicines] = useState([]);
  const [loading, setLoading] = useState({
    medicines: false,
    lowStock: false,
    expiring: false
  });
  const [showForm, setShowForm] = useState(false);
  const [expiringDaysThreshold] = useState(30); // Medicines expiring within 30 days

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading({ medicines: true, lowStock: true, expiring: true });
      
      const [medicinesData, lowStockData, expiringData] = await Promise.all([
        retailsService.getMedicines(),
        retailsService.getLowStock(),
        retailsService.getExpiringMedicines(expiringDaysThreshold)
      ]);

      setMedicines(Array.isArray(medicinesData?.data) ? medicinesData.data : Array.isArray(medicinesData) ? medicinesData : []);
      setLowStock(Array.isArray(lowStockData?.data) ? lowStockData.data : Array.isArray(lowStockData) ? lowStockData : []);
      
      // Handle expiring medicines from API response
      if (expiringData?.success && Array.isArray(expiringData.data)) {
        setExpiringMedicines(expiringData.data);
      } else {
        setExpiringMedicines([]);
      }
      
    } catch (error) {
      console.error('Error loading stock data:', error);
      setMedicines([]);
      setLowStock([]);
      setExpiringMedicines([]);
    } finally {
      setLoading({ medicines: false, lowStock: false, expiring: false });
    }
  };

  // Function to calculate days until expiry
  const getDaysUntilExpiry = (expiryDate) => {
    const expiry = new Date(expiryDate);
    const today = new Date();
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Function to get expiry status badge
  const getExpiryStatusBadge = (expiryDate) => {
    const daysUntilExpiry = getDaysUntilExpiry(expiryDate);
    
    if (daysUntilExpiry < 0) {
      return <Badge variant="destructive" className="flex items-center gap-1">
        <AlertTriangle className="w-3 h-3" />
        Expired
      </Badge>;
    } else if (daysUntilExpiry <= 7) {
      return <Badge variant="destructive" className="bg-red-100 text-red-800 hover:bg-red-100">
        {daysUntilExpiry} days
      </Badge>;
    } else if (daysUntilExpiry <= 30) {
      return <Badge variant="outline" className="bg-orange-100 text-orange-800 hover:bg-orange-100 border-orange-200">
        {daysUntilExpiry} days
      </Badge>;
    } else {
      return <Badge variant="outline" className="bg-green-100 text-green-800 hover:bg-green-100 border-green-200">
        {daysUntilExpiry} days
      </Badge>;
    }
  };

  // Function to format currency
  const formatCurrency = (amount, currency = 'KES') => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2
    }).format(amount);
  };

  return (
    <RetailDashboardLayout>
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Stock Management</h1>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Stock
          </Button>
        </div>

        {/* Expiring Medicines Card - Enhanced */}
        <Card className="border-orange-200">
          <CardHeader className="bg-orange-50 rounded-t-lg">
            <div className="flex justify-between items-center">
              <CardTitle className="text-orange-700 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Expiring Medicines (Next {expiringDaysThreshold} days)
              </CardTitle>
              <Badge variant="outline" className="bg-orange-100 text-orange-700">
                {expiringMedicines.length} items
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            {loading.expiring ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 mx-auto"></div>
                <p className="mt-2 text-gray-500">Loading expiring medicines...</p>
              </div>
            ) : expiringMedicines.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Medicine Name</TableHead>
                      <TableHead>Generic Name</TableHead>
                      <TableHead>Batch Number</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Purchase Price</TableHead>
                      <TableHead>Selling Price</TableHead>
                      <TableHead>Expiry Date</TableHead>
                      <TableHead>Days Until Expiry</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {expiringMedicines.map((item) => (
                      <TableRow key={item.id} className="hover:bg-orange-50/50">
                        <TableCell className="font-medium">
                          {item.Medicine?.name || 'N/A'}
                        </TableCell>
                        <TableCell className="text-gray-600">
                          {item.Medicine?.generic_name || 'N/A'}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-mono">
                            {item.batch_number}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="font-semibold">{item.quantity}</span>
                        </TableCell>
                        <TableCell className="text-gray-600">
                          {formatCurrency(item.purchase_price)}
                        </TableCell>
                        <TableCell className="text-green-600 font-semibold">
                          {formatCurrency(item.selling_price)}
                        </TableCell>
                        <TableCell>
                          {new Date(item.expiry_date).toLocaleDateString('en-KE', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </TableCell>
                        <TableCell>
                          {getDaysUntilExpiry(item.expiry_date)} days
                        </TableCell>
                        <TableCell>
                          {getExpiryStatusBadge(item.expiry_date)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-8">
                <AlertTriangle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No medicines expiring in the next {expiringDaysThreshold} days</p>
                <p className="text-sm text-gray-400 mt-1">All medicines are well-stocked and not expiring soon</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Low Stock Items Card */}
          <Card>
            <CardHeader className="bg-red-50">
              <CardTitle className="text-red-700">Low Stock Items</CardTitle>
            </CardHeader>
            <CardContent>
              {loading.lowStock ? (
                <div className="text-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-red-600 mx-auto"></div>
                </div>
              ) : lowStock.length > 0 ? (
                <div className="space-y-2">
                  {lowStock.map((item, index) => (
                    <div key={index} className="flex justify-between items-center p-3 border border-red-100 rounded-lg hover:bg-red-50 transition-colors">
                      <div>
                        <span className="font-medium">{item.name}</span>
                        <p className="text-sm text-gray-500">{item.category}</p>
                      </div>
                      <Badge variant="destructive">
                        {item.quantity} left
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">No low stock items</p>
              )}
            </CardContent>
          </Card>

          {/* Stock Summary Card */}
          <Card>
            <CardHeader>
              <CardTitle>Stock Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Medicines:</span>
                  <span className="font-bold">{medicines.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Expiring Soon:</span>
                  <span className="font-bold text-orange-600">{expiringMedicines.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Low Stock Items:</span>
                  <span className="font-bold text-red-600">{lowStock.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Currency:</span>
                  <span className="font-mono font-bold">KES</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* All Stock Items Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Stock Items</CardTitle>
          </CardHeader>
          <CardContent>
            {loading.medicines ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-gray-500">Loading all stock items...</p>
              </div>
            ) : medicines.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Batch Number</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Expiry Date</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
  {medicines.map((medicine, index) => {
    const stock = medicine.RetailStocks?.[0] || {};
    
    return (
      <TableRow key={medicine.id || index}>
        <TableCell className="font-medium">{stock.batch_number || 'N/A'}</TableCell>
        <TableCell className="font-medium">{medicine.name}</TableCell>
        <TableCell>{medicine.category}</TableCell>
        <TableCell>
          <span className={`font-semibold ${medicine.quantity < 10 ? 'text-red-600' : 'text-green-600'}`}>
            {medicine.quantity}
          </span>
        </TableCell>
        <TableCell>
          {formatCurrency(stock.selling_price || 0)}
        </TableCell>
        <TableCell>
          {stock.expiry_date 
            ? new Date(stock.expiry_date).toLocaleDateString('en-KE', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              })
            : 'N/A'}
        </TableCell>
        <TableCell>
          {medicine.quantity < 10 ? (
            <Badge variant="destructive">Low Stock</Badge>
          ) : medicine.has_stock ? (
            <Badge variant="default">In Stock</Badge>
          ) : (
            <Badge variant="secondary">Out of Stock</Badge>
          )}
        </TableCell>
      </TableRow>
    );
  })}
</TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                No stock items found
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stock Form Modal */}
        {showForm && (
          <MedicineForm
            medicines={medicines}
            onClose={() => setShowForm(false)}
            onSuccess={() => {
              setShowForm(false);
              loadData();
            }}
          />
        )}
      </div>
    </RetailDashboardLayout>
  );
};

export default RetailStock;