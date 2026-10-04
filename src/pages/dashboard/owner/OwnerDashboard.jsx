import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { ownerService } from '../../../services/owner.service';
import { Package, ShoppingCart, TrendingUp, AlertCircle, Check, FileText, Calendar, Phone, X, AlertTriangle } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useCurrency } from '../../../hooks/useCurrency';
import { useAuth } from '../../../hooks/useAuth';
import { useTenantData } from '../../../hooks/useTenantData';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

export const OwnerDashboard = () => {
  const { formatCurrency } = useCurrency();
  const userAuth = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalMedicines: 0,
    lowStock: 0,
    totalSales: 0,
    expiring: 0,
  });
  const [salesData, setSalesData] = useState([]);
  const [partiallyPaidInvoices, setPartiallyPaidInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showLowStockModal, setShowLowStockModal] = useState(false);
  const [lowStockMedicines, setLowStockMedicines] = useState([]);
  const [expiringMedicines, setExpiringMedicines] = useState([]);

  const greeting = new Date().getHours() < 12 ? 'Good Morning' : (new Date()).getHours() < 18 ? 'Good Afternoon' : 'Good Evening';

  // Auto-refetch data when tenant switches
  useTenantData(() => {
    loadDashboardData();
    loadPartialPayment();
  });

  const formatNumberCompact = (value) => {
  if (value >= 1000000) {
    return (value / 1000000).toFixed(1) + 'M';
  }
  if (value >= 1000) {
    return (value / 1000).toFixed(1) + 'K';
  }
  return value.toFixed(0);
};

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      const response = await ownerService.getDashboard();
      const data = response || {};
      const summary = data.summary || {};
      
      setStats({
        totalMedicines: summary.totalMedicines || 0,
        lowStock: summary.lowStockItems || 0,
        totalSales: parseFloat(summary.totalSales) || 0,
        expiring: summary.expiringSoon || 0,
      });

      const salesTrend = data.salesTrend || {};
      const formattedSalesData = (salesTrend.points || []).map(point => ({
        date: point.date,
        total: parseFloat(point.sales) || 0
      }));
      
      setSalesData(formattedSalesData);

      // if (summary.lowStockItems > 0) {
      //   fetchLowStockMedicines();
      // }

      if (summary.expiringSoon > 0) {
        fetchExpiringMedicines();
      }

    } catch (error) {
      if (error.code !== 'ECONNABORTED' && error.code !== 'ERR_CANCELED') {
        console.error('Failed to load dashboard data:', error);
        setError('Failed to load dashboard data: ' + error.message);
        toast.error('Failed to load dashboard data');
      }
    } finally {
      setLoading(false);
    }
  };

  const loadPartialPayment = async () => {
    try {
      setLoading(true);
      const response = await ownerService.getDashboardPartialInvoices();
      setPartiallyPaidInvoices(response.results);
    } catch (error) {
      if (error.code !== 'ECONNABORTED' && error.code !== 'ERR_CANCELED') {
        console.error('Failed to load partial payments:', error);
      }
    } finally {
      setLoading(false);
    }
  }

  // const fetchLowStockMedicines = async () => {
  //   try {
  //     const response = await ownerService.getLowStockMedicines();
  //     setLowStockMedicines(response || []);
  //   } catch (error) {
  //     if (error.code !== 'ECONNABORTED' && error.code !== 'ERR_CANCELED') {
  //       console.error('Failed to fetch low stock medicines:', error);
  //     }
  //   }
  // };

  const fetchExpiringMedicines = async () => {
    try {
      const response = await ownerService.getInventory();
      setExpiringMedicines(response || []);
    } catch (error) {
      if (error.code !== 'ECONNABORTED' && error.code !== 'ERR_CANCELED') {
        console.error('Failed to fetch expiring medicines:', error);
      }
    }
  };

  const handleApprovePartialPayment = async (invoiceId) => {
    try {
      // You'll need to implement this service method
      await ownerService.approvePartialPayment(invoiceId);
      toast.success('Partial payment approved successfully');
      loadDashboardData(); // Refresh data
    } catch (error) {
      console.error('Failed to approve partial payment:', error);
      toast.error('Failed to approve partial payment');
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getDaysUntilExpiry = (expiryDate) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Calculate summary values safely
  const pendingAmount = Array.isArray(partiallyPaidInvoices) 
    ? partiallyPaidInvoices.reduce((sum, invoice) => 
        sum + parseFloat(invoice.remaining || 0), 0
      )
    : 0;

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading owner dashboard...</div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center h-64 space-y-4">
          <div className="text-lg text-red-600">{error}</div>
          <button 
            onClick={loadDashboardData}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-lg font-semibold">{greeting}, {userAuth?.user?.name || 'user'}</h1>
          <p className="text-muted-foreground text-sm">improve your pharmacy management with our intuitive tools.</p>
        </div>

        {/* Low Stock Modal */}
        {showLowStockModal && lowStockMedicines.length > 0 && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[80vh] overflow-hidden">
              <div className="bg-red-600 text-white px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="h-6 w-6" />
                  <h2 className="text-xl font-bold">Low Stock Alert!</h2>
                </div>
                <button
                  onClick={() => setShowLowStockModal(false)}
                  className="text-white hover:text-gray-200"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
              
              <div className="p-6 overflow-y-auto max-h-[calc(80vh-80px)]">
                <p className="text-gray-600 mb-4">
                  You have {lowStockMedicines.length} medicine(s) running low on stock. Please reorder soon.
                </p>
                
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Medicine Name</TableHead>
                        <TableHead>Generic Name</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Current Stock</TableHead>
                        <TableHead>Unit</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {lowStockMedicines.map((medicine, index) => (
                        <TableRow key={medicine.id ?? `${medicine.name ?? 'medicine'}-${index}`}>
                          <TableCell className="font-medium">{medicine.name}</TableCell>
                          <TableCell className="text-muted-foreground">{medicine.generic_name}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{medicine.category}</Badge>
                          </TableCell>
                          <TableCell>
                            <span className="text-red-600 font-bold">{medicine.total_quantity}</span>
                          </TableCell>
                          <TableCell className="text-muted-foreground capitalize">{medicine.unit}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="mt-6 flex justify-end gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setShowLowStockModal(false)}
                  >
                    Close
                  </Button>
                  <Button
                    onClick={() => {
                      setShowLowStockModal(false);
                      navigate('/dashboard/owner/medicines');
                    }}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    View Inventory
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Medicines</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalMedicines}</div>
              <p className="text-xs text-muted-foreground">Unique items in inventory</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
              <AlertCircle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">{stats.lowStock}</div>
              {stats.lowStock > 0 ? (
                <Button
                  variant="link"
                  className="text-xs p-0 h-auto mt-1"
                  onClick={() => setShowLowStockModal(true)}
                >
                  View details →
                </Button>
              ) : (
                <p className="text-xs text-muted-foreground">All items in stock</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(stats.totalSales)}</div>
              <p className="text-xs text-muted-foreground">All-time revenue</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.expiring}</div>
              {stats.expiring > 0 && (
                <p className="text-xs text-muted-foreground">Within 30 days</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Expiring Medicines Section */}
        {expiringMedicines.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-orange-600" />
                Medicines Expiring Soon ({expiringMedicines.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Medicine Name</TableHead>
                      <TableHead>Generic Name</TableHead>
                      <TableHead>Batch Number</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Expiry Date</TableHead>
                      <TableHead>Days Left</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {expiringMedicines.map((batch, index) => {
                      const daysLeft = getDaysUntilExpiry(batch.expiry_date);
                      const isUrgent = daysLeft <= 7;
                      const isWarning = daysLeft > 7 && daysLeft <= 30;
                      
                      return (
                        <TableRow
                          key={batch.id ?? `${batch.batch_number ?? 'batch'}-${batch.expiry_date ?? 'no-date'}-${index}`}
                          className={isUrgent ? 'bg-red-50' : isWarning ? 'bg-orange-50' : ''}
                        >
                          <TableCell className="font-medium">
                            {batch.Medicine?.name || 'Unknown'}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {batch.Medicine?.generic_name || 'N/A'}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{batch.batch_number}</Badge>
                          </TableCell>
                          <TableCell>
                            <span className="font-medium">{batch.quantity} {batch.Medicine?.unit || ''}</span>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1 text-sm">
                              <Calendar className="h-3 w-3" />
                              {formatDate(batch.expiry_date)}
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className={`font-bold ${isUrgent ? 'text-red-600' : isWarning ? 'text-orange-600' : 'text-gray-600'}`}>
                              {daysLeft} days
                            </span>
                          </TableCell>
                          <TableCell>
                            <Badge 
                              className={
                                isUrgent 
                                  ? 'bg-red-100 text-red-800 hover:bg-red-100' 
                                  : 'bg-orange-100 text-orange-800 hover:bg-orange-100'
                              }
                            >
                              {isUrgent ? 'Urgent' : 'Warning'}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Sales Trend (Last 7 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            {salesData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis tickFormatter={formatNumberCompact}/>
                  <Tooltip formatter={(value) => [formatCurrency(value), 'Sales']} />
                  <Line 
                    type="monotone" 
                    dataKey="total" 
                    stroke="#3b82f6" 
                    strokeWidth={2}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-64">
                <div className="text-muted-foreground">No sales data available</div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Partially Paid Invoices Table */}
        {partiallyPaidInvoices.length > 0 ? (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Recent Partial Payments Awaiting Approval ({partiallyPaidInvoices.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Invoice #</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Paid</TableHead>
                      <TableHead>Due</TableHead>
                      {/* <TableHead>Payment Method</TableHead> */}
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {partiallyPaidInvoices.map((invoice, index) => (
                      <TableRow
                        key={invoice.id ?? invoice.invoiceId ?? invoice.invoiceNumber ?? `partial-invoice-${index}`}
                        className="hover:bg-gray-50 dark:hover:bg-gray-800"
                      >
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-1">
                            <FileText className="h-3 w-3 text-gray-500" />
                            {invoice.invoiceNumber}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="font-medium">
                              {invoice.client || 'No Name'}
                            </div>
                            {invoice.customer_phone && (
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <Phone className="h-3 w-3" />
                                {invoice.clientPhone}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-sm">
                            <Calendar className="h-3 w-3" />
                            {formatDate(invoice.createdAt)}
                          </div>
                        </TableCell>
                        <TableCell className="font-bold">
                          {formatCurrency(invoice.totalAmount || 0)}
                        </TableCell>
                        <TableCell className="text-green-600 font-medium">
                          {formatCurrency(invoice.paidAmount || 0)}
                        </TableCell>
                        <TableCell className="text-orange-600 font-medium">
                          {formatCurrency(invoice.remaining || 0)}
                        </TableCell>
                        {/* <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {invoice.payment_method?.toLowerCase().replace('_', ' ') || 'Unknown'}
                          </Badge>
                        </TableCell> */}
                        <TableCell>
                          <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">
                           {invoice.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleApprovePartialPayment(invoice.invoiceId)}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <Check className="h-4 w-4 mr-1" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                navigate(`/dashboard/owner/invoices/${invoice.invoiceId}`);
                              }}
                            >
                              View
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              {partiallyPaidInvoices.length >= 3 && (
                <div className="mt-4 text-center">
                  <Button
                    variant="link"
                    onClick={() => {
                      navigate('/dashboard/owner/invoices');
                    }}
                  >
                    View all partial payments →
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Partial Payments
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                No partial payments awaiting approval
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Pending Approvals:</span>
                <span className={`font-medium ${partiallyPaidInvoices.length > 0 ? 'text-amber-600' : 'text-green-600'}`}>
                  {partiallyPaidInvoices.length} invoice(s)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Total Pending Amount:</span>
                <span className="font-medium">
                  {formatCurrency(pendingAmount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Average Daily Sales:</span>
                <span className="font-medium">
                  {formatCurrency(salesData.length > 0 
                    ? (salesData.reduce((sum, day) => sum + day.total, 0) / salesData.length)
                    : 0)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Stock Health:</span>
                <span className={`font-medium ${(stats.lowStockItems / (stats.totalMedicines || 1)) < 0.1 ? 'text-green-600' : 'text-red-600'}`}>
                  {stats.totalMedicines > 0 
                    ? `${((stats.lowStock / stats.totalMedicines) * 100).toFixed(1)}% low stock`
                    : 'N/A'}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};
