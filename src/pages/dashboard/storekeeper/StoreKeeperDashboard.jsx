import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { storekeeperService } from '../../../services/storekeeper.service';
import { medicineService } from '../../../services/medicine.service';
import { Package, AlertCircle, Clock, CheckCircle, XCircle, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { formatDate } from '../../../utils/dateFormat';
import { useCurrency } from '../../../hooks/useCurrency';
import { ApprovalDialog } from '../../../components/ui/ApprovalDialog';
import { Badge } from '../../../components/ui/badge';

export const StoreKeeperDashboard = () => {
  const { formatCurrency } = useCurrency();
  const [stats, setStats] = useState({
    totalStock: 0,
    lowStock: 0,
    expiring: 0,
    pendingSales: 0,
    pendingPayments: 0
  });
  const [pendingSales, setPendingSales] = useState([]);
  const [expiringItems, setExpiringItems] = useState([]);
  const [selectedSale, setSelectedSale] = useState(null);
  const [showApprovalDialog, setShowApprovalDialog] = useState(false);
  const [loading, setLoading] = useState(true);
  const [medicines, setMedicines] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load data from APIs
      const [salesRes, expiringRes, medicinesRes] = await Promise.all([
        storekeeperService.getPendingSales(), // This should return sales with status "PENDING"
        storekeeperService.getExpiryAlertsSummary(),
        storekeeperService.getInventory()
      ]);

      // Process pending sales - based on your actual API response structure
      // Your API returns { results: [...] } with sales data
      const salesData = salesRes?.results || (Array.isArray(salesRes) ? salesRes : []);
      
      const formattedSales = salesData.map(sale => {
        // Calculate total items and value from the items array
        const totalItems = sale.items?.length || 0;
        const totalValue = parseFloat(sale.totalAmount) || 0;
        
        return {
          id: sale.id,
          invoiceNumber: sale.invoiceNumber,
          cashier: sale.cashierId || 'Unknown', // You might want to fetch cashier name
          customerName: sale.customerName || 'Walk-in Customer',
          customerPhone: sale.customerPhone || '',
          items: sale.items || [],
          totalItems: totalItems,
          totalValue: totalValue,
          status: sale.status,
          paymentOption: sale.paymentOption,
          paymentMethod: sale.paymentMethod,
          createdAt: sale.createdAt,
          notes: sale.notes,
          // Keep original for approval
          original: sale
        };
      });

      // Filter only PENDING sales
      const pending = formattedSales.filter(sale => sale.status === 'PENDING');
      setPendingSales(pending);

      // Process expiring items
      const expiring = Array.isArray(expiringRes?.data) ? expiringRes.data : [];
      const formattedExpiring = expiring.map(item => ({
        id: item.id,
        name: item.Medicine?.name || item.medicine_name || 'Unknown',
        batchNumber: item.batch_number,
        quantity: item.quantity,
        expiryDate: new Date(item.expiry_date).toLocaleDateString(),
        daysToExpiry: Math.ceil((new Date(item.expiry_date) - new Date()) / (1000 * 60 * 60 * 24))
      }));

      // Process medicines for stats
      const medicinesData = medicinesRes?.results || (Array.isArray(medicinesRes) ? medicinesRes : []);
      setMedicines(medicinesData);

      // Filter low stock medicines (quantity < 10)
      const lowStockMedicines = medicinesData.filter(m => {
        // Check total stock from batches or direct quantity
        if (m.batches && Array.isArray(m.batches)) {
          const totalStock = m.batches.reduce((sum, batch) => sum + (batch.quantity || 0), 0);
          return totalStock < 10;
        }
        return (m.quantity || 0) < 10;
      });

      setExpiringItems(formattedExpiring);
      
      setStats({
        totalStock: medicinesData.length,
        lowStock: lowStockMedicines.length,
        expiring: formattedExpiring.length,
        pendingSales: pending.length
      });
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveSale = async (sale, comment) => {
    try {
      // Call your API to approve the sale
      await storekeeperService.approveSale(sale.id, { 
        comment,
        status: 'APPROVED' 
      });
      
      toast.success(`Sale #${sale.invoiceNumber} approved successfully`);
      setShowApprovalDialog(false);
      loadDashboardData(); // Refresh data
    } catch (error) {
      console.error('Approval error:', error);
      toast.error('Failed to approve sale');
    }
  };

  const handleRejectSale = async (sale, comment) => {
    try {
      // Call your API to reject the sale
      await storekeeperService.rejectSale(sale.id, { 
        comment,
        status: 'REJECTED' 
      });
      
      toast.success(`Sale #${sale.invoiceNumber} rejected`);
      setShowApprovalDialog(false);
      loadDashboardData(); // Refresh data
    } catch (error) {
      console.error('Rejection error:', error);
      toast.error('Failed to reject sale');
    }
  };

  const openApprovalDialog = (sale) => {
    setSelectedSale(sale);
    setShowApprovalDialog(true);
  };

  // Status badge component
  const StatusBadge = ({ status }) => {
    const variants = {
      PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      APPROVED: 'bg-green-100 text-green-800 border-green-200',
      REJECTED: 'bg-red-100 text-red-800 border-red-200',
      COMPLETED: 'bg-blue-100 text-blue-800 border-blue-200',
      CANCELLED: 'bg-gray-100 text-gray-800 border-gray-200'
    };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${variants[status] || variants.PENDING}`}>
        {status}
      </span>
    );
  };

  // Payment option badge
  const PaymentOptionBadge = ({ option }) => {
    const variants = {
      FULL: 'bg-green-100 text-green-800',
      PARTIAL: 'bg-amber-100 text-amber-800',
      CREDIT: 'bg-purple-100 text-purple-800'
    };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${variants[option] || ''}`}>
        {option}
      </span>
    );
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading store keeper dashboard...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 p-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Store Keeper Dashboard</h1>
          <Button onClick={() => window.location.href = '/dashboard/storekeeper/inventory'}>
            <Package className="h-4 w-4 mr-2" />
            Manage Inventory
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Stock Items</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalStock}</div>
              <p className="text-xs text-muted-foreground">Active inventory items</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Pending Sales</CardTitle>
              <Clock className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{stats.pendingSales}</div>
              <p className="text-xs text-muted-foreground">Awaiting approval</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Low Stock Alerts</CardTitle>
              <AlertCircle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">{stats.lowStock}</div>
              <p className="text-xs text-muted-foreground">Need restocking</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
              <AlertCircle className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{stats.expiring}</div>
              <p className="text-xs text-muted-foreground">Within 30 days</p>
            </CardContent>
          </Card>
        </div>

        {/* Pending Sales for Approval */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Pending Sales Approval</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {pendingSales.length} sales awaiting your review
                </p>
              </div>
              {pendingSales.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={loadDashboardData}
                >
                  <Clock className="h-4 w-4 mr-2" />
                  Refresh
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {pendingSales.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle className="h-12 w-12 mx-auto text-green-500 mb-4" />
                <h3 className="text-lg font-medium mb-2">All Caught Up!</h3>
                <p className="text-muted-foreground">
                  No pending sales require approval at this time.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingSales.slice(0,2).map((sale) => (
                  <Card key={sale.id} className="border-l-4 border-l-yellow-400">
                    <CardContent className="p-6">
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        {/* Left side - Sale Info */}
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold">
                              Invoice #{sale.invoiceNumber}
                            </h3>
                            <StatusBadge status={sale.status} />
                            <PaymentOptionBadge option={sale.paymentOption} />
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-3">
                            <div>
                              <p className="text-sm text-muted-foreground">Customer</p>
                              <p className="font-medium">{sale.customerName}</p>
                              {sale.customerPhone && (
                                <p className="text-sm">{sale.customerPhone}</p>
                              )}
                            </div>
                            
                            <div>
                              <p className="text-sm text-muted-foreground">Items</p>
                              <p className="font-medium">{sale.totalItems} item(s)</p>
                              <div className="text-sm space-y-1 mt-1">
                                {sale.items?.map((item, idx) => (
                                  <div key={idx} className="flex justify-between">
                                    <span>{item.medicineBrandName || 'Medicine'}</span>
                                    <span>{item.quantity} x {formatCurrency(parseFloat(item.unitPrice))}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                            
                            <div>
                              <p className="text-sm text-muted-foreground">Payment</p>
                              <p className="font-medium">{sale.paymentMethod}</p>
                              <div className="text-sm mt-1">
                                <div>Paid: {formatCurrency(parseFloat(sale.original?.paidAmount || 0))}</div>
                                <div>Due: {formatCurrency(parseFloat(sale.original?.dueAmount || 0))}</div>
                              </div>
                            </div>
                            
                            <div>
                              <p className="text-sm text-muted-foreground">Total Amount</p>
                              <p className="text-xl font-bold text-green-600">
                                {formatCurrency(sale.totalValue)}
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {formatDate(sale.createdAt)}
                              </p>
                            </div>
                          </div>

                          {sale.notes && (
                            <div className="mt-3 p-2 bg-gray-50 rounded text-sm">
                              <span className="font-medium">Notes:</span> {sale.notes}
                            </div>
                          )}
                        </div>

                        {/* Right side - Actions */}
                        <div className="flex flex-col gap-2 min-w-[120px]">
                          <Button
                            onClick={() => openApprovalDialog(sale)}
                            className="w-full"
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            Review
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              // View details in a modal or navigate to details page
                              console.log('View details for sale:', sale.id);
                            }}
                          >
                            View Details
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Expiry Alerts */}
        <Card>
          <CardHeader>
            <CardTitle>Expiry Alerts</CardTitle>
            <p className="text-sm text-muted-foreground">
              Items expiring within the next 30 days
            </p>
          </CardHeader>
          <CardContent>
            {expiringItems.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No expiring items found</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Medicine</TableHead>
                    <TableHead>Batch Number</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Expiry Date</TableHead>
                    <TableHead>Days Left</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {expiringItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell>{item.batchNumber}</TableCell>
                      <TableCell>
                        <span className={`font-bold ${
                          item.quantity < 10 ? 'text-destructive' : ''
                        }`}>
                          {item.quantity}
                        </span>
                      </TableCell>
                      <TableCell>{item.expiryDate}</TableCell>
                      <TableCell>
                        <span className={`font-bold ${
                          item.daysToExpiry <= 7 ? 'text-destructive' : 
                          item.daysToExpiry <= 30 ? 'text-orange-500' : ''
                        }`}>
                          {item.daysToExpiry} days
                        </span>
                      </TableCell>
                      <TableCell>
                        {item.daysToExpiry <= 0 ? (
                          <Badge variant="destructive">EXPIRED</Badge>
                        ) : item.daysToExpiry <= 7 ? (
                          <Badge variant="destructive">URGENT</Badge>
                        ) : item.daysToExpiry <= 30 ? (
                          <Badge variant="warning">WARNING</Badge>
                        ) : (
                          <Badge variant="success">OK</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Approval Dialog */}
        <ApprovalDialog
          isOpen={showApprovalDialog}
          onClose={() => setShowApprovalDialog(false)}
          onApprove={handleApproveSale}
          onReject={handleRejectSale}
          title="Review Sale"
          description={`Review sale #${selectedSale?.invoiceNumber}`}
          item={selectedSale}
        />
      </div>
    </DashboardLayout>
  );
};