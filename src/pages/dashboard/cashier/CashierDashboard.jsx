import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { MultiMedicineRequest } from '../../../components/ui/MultiMedicineRequest';
import { MultiMedicineSale } from '../../../components/ui/MultiMedicineSale';
import { cashierService } from '../../../services/cashier.service';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Input } from '../../../components/ui/input';
import { Badge } from '../../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { Separator } from '../../../components/ui/separator';
import {
  ShoppingCart,
  Package,
  AlertCircle,
  Plus,
  Search,
  DollarSign,
  FileText,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  Filter,
  Download,
  RefreshCw,
  Users,
  BarChart3,
  MoreVertical,
  Menu,
  X,
  ChevronDown,
  Smartphone,
  Tablet,
  Monitor
} from 'lucide-react';
import { stockService } from '../../../services/stock.service';
import { medicineService } from '../../../services/medicine.service';
import { salesService } from '../../../services/sales.service';
import { toast } from 'sonner';
import { useCurrency } from '../../../hooks/useCurrency';
import { Skeleton } from '../../../components/ui/skeleton';
import useAuthStore from '../../../store/auth.store';
import { Navigate, useNavigate } from 'react-router-dom';
import { hasPermission } from '../../../utils/permissions';

export const CashierDashboard = () => {
  const { currency, resolveCurrencyFromApi } = useCurrency();
  const { user, getCurrentUser } = useAuthStore();
  const canCreateSales = hasPermission(user, 'sales.create');
  const [stats, setStats] = useState({
    todaySales: 0,
    todayTransactions: 0,
    availableMedicines: 0,
    pendingRequests: 0,
    averageSale: 0,
    totalCustomers: 0
  });
  const [medicineRequests, setMedicineRequests] = useState([]);
  const [availableMedicines, setAvailableMedicines] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
   const tenantId = useAuthStore((state) => state.tenantId);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showSaleForm, setShowSaleForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);

  const navigate = useNavigate()

  useEffect(() => {
    loadDashboardData();
  }, []);

const loadDashboardData = async () => {
  try {
    setLoading(true);
    
    // Get current user from auth store
    const currentUser = getCurrentUser();
    const currentUserId = currentUser?.id || user?.id;

    const [requestsRes, medicinesRes, salesRes, stockRes] = await Promise.all([
      cashierService.getPendingRequests(),
      cashierService.getMedicines({ page: 1, limit: 100 }),
      cashierService.getSalesList(),
      cashierService.getStockAlerts({ page: 1, limit: 100 })
    ]);

    resolveCurrencyFromApi(salesRes, 'RWF');
    // Process requests
    let requests = [];
    if (requestsRes?.data && Array.isArray(requestsRes.data)) {
      requests = requestsRes.data;
    } else if (Array.isArray(requestsRes)) {
      requests = requestsRes;
    }
    
    const formattedRequests = requests
      .filter(request => {
        return request.cashier_id === currentUserId;
      })
      .map(request => ({
        id: request.id,
        medicine: request.Medicine?.name || request.medicine_name || 'Unknown Medicine',
        medicineId: request.medicine_id,
        quantity: request.quantity || 0,
        priority: getPriorityFromNotes(request.notes),
        status: request.status || 'PENDING',
        requestDate: formatDate(request.createdAt),
        reason: request.notes,
        approvedBy: request.approved_by,
        approvedAt: formatDate(request.approved_at),
        totalValue: (request.quantity || 0) * (parseFloat(request.unit_price) || 0)
      }));

    // Process medicines
    let medicines = [];
    if (medicinesRes?.success && Array.isArray(medicinesRes.data)) {
      medicines = medicinesRes.data;
    } else if (Array.isArray(medicinesRes)) {
      medicines = medicinesRes;
    } else if (Array.isArray(medicinesRes?.data)) {
      medicines = medicinesRes.data;
    } else if (medicinesRes?.results && Array.isArray(medicinesRes.results)) {
      medicines = medicinesRes.results;
    }

    // Process stock alerts
    let stockAlerts = [];
    if (stockRes?.success && Array.isArray(stockRes.data)) {
      stockAlerts = stockRes.data;
    } else if (Array.isArray(stockRes)) {
      stockAlerts = stockRes;
    } else if (Array.isArray(stockRes?.data)) {
      stockAlerts = stockRes.data;
    } else if (stockRes?.results && Array.isArray(stockRes.results)) {
      stockAlerts = stockRes.results;
    }

    const formattedMedicines = medicines.map(medicine => {
      // Parse price as float, handling both string and number formats
      let price = 0;
      if (medicine.selling_price) {
        price = parseFloat(medicine.selling_price);
      } else if (medicine.price) {
        price = parseFloat(medicine.price);
      } else if (medicine.averagePrice) {
        price = parseFloat(medicine.averagePrice);
      } else if (medicine.unit_price) {
        price = parseFloat(medicine.unit_price);
      }
      
      // Ensure price is a valid number
      price = isNaN(price) ? 0 : price;
      
      // Calculate quantity - handle both quantity and totalStock
      let quantity = 0;
      if (medicine.quantity !== undefined) {
        quantity = parseInt(medicine.quantity) || 0;
      } else if (medicine.totalStock !== undefined) {
        quantity = parseInt(medicine.totalStock) || 0;
      } else if (medicine.stock_quantity !== undefined) {
        quantity = parseInt(medicine.stock_quantity) || 0;
      }
      
      // Check if this medicine has a stock alert
      const hasStockAlert = stockAlerts.some(alert => 
        alert.medicine_id === medicine.id || 
        alert.medicineId === medicine.id ||
        alert.Medicine?.id === medicine.id
      );
      
      // If there are batches, calculate total from batches
      if (medicine.batches && Array.isArray(medicine.batches) && medicine.batches.length > 0) {
        const batchQuantity = medicine.batches.reduce((sum, batch) => {
          return sum + (parseInt(batch.quantity) || 0);
        }, 0);
        if (batchQuantity > 0) quantity = batchQuantity;
      }
      
      return {
        id: medicine.id,
        name: medicine.name || medicine.brandName || 'Unknown Medicine',
        brandName: medicine.brandName,
        generic_name: medicine.generic_name || medicine.genericName || '-',
        genericName: medicine.genericName,
        category: medicine.category || 'Uncategorized',
        quantity: quantity,
        totalStock: quantity,
        selling_price: price,
        price: price,
        averagePrice: medicine.averagePrice,
        unit: medicine.unit || 'N/A',
        has_stock: quantity > 0,
        low_stock: quantity > 0 && quantity < 10,
        critical_stock: quantity > 0 && quantity < 5,
        has_alert: hasStockAlert, // Flag for medicines with active alerts
        batches: medicine.batches || []
      };
    });
    
    // Process sales data
    let salesData = [];
    if (salesRes?.data && Array.isArray(salesRes.data)) {
      salesData = salesRes.data;
    } else if (Array.isArray(salesRes)) {
      salesData = salesRes;
    } else if (salesRes?.results && Array.isArray(salesRes.results)) {
      salesData = salesRes.results;
    }

    // Calculate today's date
    const today = new Date().toISOString().split('T')[0];
    
    // Filter today's sales
    const todaySales = salesData.filter(sale => {
      if (!sale?.createdAt && !sale?.created_at && !sale?.sale_date) return false;
      const dateStr = sale.createdAt || sale.created_at || sale.sale_date;
      const saleDate = new Date(dateStr).toISOString().split('T')[0];
      return saleDate === today;
    });

    // Calculate statistics
    const todaySalesTotal = todaySales.reduce((sum, sale) => {
      const amount = parseFloat(sale.final_amount || sale.total_amount || sale.amount || 0);
      return sum + (isNaN(amount) ? 0 : amount);
    }, 0);
    
    const todayTransactions = todaySales.length;
    
    // Get unique customers today
    const uniqueCustomers = new Set(
      todaySales
        .map(sale => sale.customer_name || sale.customer_id || sale.customer?.name)
        .filter(name => name && name.trim() !== '')
    );
    
    // Calculate average sale
    const averageSale = todayTransactions > 0 ? todaySalesTotal / todayTransactions : 0;
    
    // Calculate pending requests (from your own requests)
    const pendingRequests = formattedRequests.filter(r => r.status === 'PENDING').length;

    // Count available medicines with stock
    const availableMedicinesCount = formattedMedicines.filter(m => m.has_stock).length;

    // Count active stock alerts
    const activeStockAlerts = stockAlerts.filter(alert => alert.status === 'ACTIVE' || !alert.status).length;

    // Set statistics
    setMedicineRequests(formattedRequests);
    setAvailableMedicines(formattedMedicines);
    setStats({
      todaySales: todaySalesTotal,
      todayTransactions: todayTransactions,
      availableMedicines: availableMedicinesCount,
      pendingRequests: pendingRequests,
      averageSale: averageSale,
      totalCustomers: uniqueCustomers.size,
      activeStockAlerts: activeStockAlerts // Add this to your stats state if needed
    });

    // Optionally store stock alerts in a separate state if you want to display them
    // setStockAlerts(stockAlerts);

  } catch (error) {
    console.error('Failed to load dashboard data:', error);
    console.error('Error details:', error.response?.data || error.message);
    toast.error('Failed to load dashboard data');
  } finally {
    setLoading(false);
  }
};

  const getPriorityFromNotes = (notes) => {
    if (!notes) return 'MEDIUM';
    const note = notes.toLowerCase();
    if (note.includes('urgent') || note.includes('emergency')) return 'HIGH';
    if (note.includes('low')) return 'LOW';
    return 'MEDIUM';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return 'Invalid date';
    }
  };

  const handleMultiMedicineRequest = async (requestData) => {
    try {
      if (!requestData.medicines?.length) {
        toast.error('No medicines selected for request');
        return;
      }

      const formattedData = {
        medicines: requestData.medicines.map(medicine => ({
          medicine_id: medicine.medicineId,
          quantity: medicine.quantity,
          unit_price: parseFloat(medicine.unitPrice || 0)
        })),
        notes: requestData.notes || 'Cashier request'
      };

      await stockService.createRequest(formattedData);
      toast.success('Medicine request submitted successfully');
      setShowRequestForm(false);
      loadDashboardData();
    } catch (error) {
      console.error('Request error:', error);
      toast.error('Failed to submit request');
    }
  };
  const filteredMedicines = availableMedicines.filter(medicine =>
    medicine.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    medicine.generic_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    medicine.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredRequests = medicineRequests.filter(request => 
    filterStatus === 'ALL' || request.status === filterStatus
  );

  const getStockStatus = (quantity) => {
    if (quantity >= 20) return { label: 'In Stock', color: 'bg-green-100 text-green-800' };
    if (quantity >= 5) return { label: 'Low Stock', color: 'bg-amber-100 text-amber-800' };
    if (quantity > 0) return { label: 'Critical', color: 'bg-red-100 text-red-800' };
    return { label: 'Out of Stock', color: 'bg-gray-100 text-gray-800' };
  };

  // Responsive breakpoint check
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const isTablet = typeof window !== 'undefined' && window.innerWidth >= 768 && window.innerWidth < 1024;

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6 p-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <Skeleton className="h-10 w-48" />
            <div className="flex space-x-2">
              <Skeleton className="h-10 w-32" />
              <Skeleton className="h-10 w-40" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-32 rounded-lg" />
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-4 sm:space-y-6 p-2 sm:p-0">
        {/* Mobile Header with Menu */}
        <div className="block lg:hidden">
          <div className="flex items-center justify-between mb-4 p-2 bg-white rounded-lg shadow-sm">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden"
              >
                {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
              <h1 className="text-xl font-bold">Cashier Dashboard</h1>
            </div>
            <Button 
              onClick={() => navigate('/dashboard/cashier/new-sale')}
              disabled={!canCreateSales}
              size="sm"
              className="gap-1 bg-gradient-to-r from-green-600 to-green-700"
            >
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden xs:inline">New Sale</span>
            </Button>
          </div>

          {/* Mobile Navigation Menu */}
          {isMobileMenuOpen && (
            <div className="mb-4 p-4 bg-white rounded-lg shadow-sm animate-in fade-in slide-in-from-top-5">
              <div className="space-y-2">
                <Button
                  variant="ghost"
                  className="w-full justify-start"
                  onClick={() => {
                    setActiveTab('overview');
                    setIsMobileMenuOpen(false);
                  }}
                >
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Overview
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-start"
                  onClick={() => {
                    setActiveTab('medicines');
                    setIsMobileMenuOpen(false);
                  }}
                >
                  <Package className="h-4 w-4 mr-2" />
                  Medicines
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-start"
                  onClick={() => {
                    setActiveTab('requests');
                    setIsMobileMenuOpen(false);
                  }}
                >
                  <FileText className="h-4 w-4 mr-2" />
                  My Requests
                </Button>
                <Separator className="my-2" />
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => {
                    loadDashboardData();
                    setIsMobileMenuOpen(false);
                  }}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh Data
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Desktop Header */}
        <div className="hidden lg:flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Cashier Dashboard</h1>
            <p className="text-muted-foreground mt-1 text-sm sm:text-base">
              Manage sales, requests, and inventory from one place
            </p>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Button 
              variant="outline" 
              size="sm"
              onClick={loadDashboardData}
              className="gap-2 hidden xs:flex"
            >
              <RefreshCw className="h-4 w-4" />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
            <Button 
              onClick={() => navigate('/dashboard/cashier/new-sale')}
              disabled={!canCreateSales}
              className="gap-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-sm sm:text-base"
            >
              <ShoppingCart className="h-4 w-4" />
              <span>New Sale</span>
            </Button>
          </div>
        </div>

        {/* Stats Overview - Responsive Grid */}
        <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-2 xl:grid-cols-6 gap-3 sm:gap-4">
          {/* Today's Sales */}
          <Card className="xs:col-span-2 lg:col-span-2 xl:col-span-2">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Today's Sales</p>
                  <h3 className="text-xl sm:text-2xl xl:text-3xl font-bold mt-1 sm:mt-2">
                   {currency} {stats.todaySales}
                  </h3>
                  <div className="flex items-center gap-1 sm:gap-2 mt-1">
                    <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-green-600" />
                    <span className="text-xs sm:text-sm text-green-600 font-medium">
                      {stats.todayTransactions} transactions
                    </span>
                  </div>
                </div>
                <div className="h-10 w-10 sm:h-12 sm:w-12 xl:h-14 xl:w-14 rounded-full bg-green-100 flex items-center justify-center">
                  <DollarSign className="h-5 w-5 sm:h-6 sm:w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Available Medicines */}
          <Card>
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Available Medicines</p>
                  <h3 className="text-xl sm:text-2xl xl:text-3xl font-bold mt-1 sm:mt-2">
                    {stats.availableMedicines}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1">In stock</p>
                </div>
                <div className="h-10 w-10 sm:h-12 sm:w-12 xl:h-14 xl:w-14 rounded-full bg-blue-100 flex items-center justify-center">
                  <Package className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Pending Requests */}
          <Card>
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Pending Requests</p>
                  <h3 className="text-xl sm:text-2xl xl:text-3xl font-bold mt-1 sm:mt-2">
                    {stats.pendingRequests}
                  </h3>
                  <div className="flex items-center gap-1 sm:gap-2 mt-1">
                    <Clock className="h-3 w-3 sm:h-4 sm:w-4 text-amber-600" />
                    <span className="text-xs sm:text-sm text-amber-600 font-medium">Awaiting approval</span>
                  </div>
                </div>
                <div className="h-10 w-10 sm:h-12 sm:w-12 xl:h-14 xl:w-14 rounded-full bg-amber-100 flex items-center justify-center">
                  <AlertCircle className="h-5 w-5 sm:h-6 sm:w-6 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Average Sale & Customers Today */}
          <Card className="xs:col-span-2 lg:col-span-2 xl:col-span-2">
            <CardContent className="p-4 sm:p-6">
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Average Sale</p>
                  <h3 className="text-lg sm:text-xl xl:text-2xl font-bold mt-1 sm:mt-2">
                   {currency} {stats.averageSale}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1">Per transaction</p>
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Customers Today</p>
                  <h3 className="text-lg sm:text-xl xl:text-2xl font-bold mt-1 sm:mt-2">
                    {stats.totalCustomers}
                  </h3>
                  <div className="flex items-center gap-1 sm:gap-2 mt-1">
                    <Users className="h-3 w-3 sm:h-4 sm:w-4 text-purple-600" />
                    <span className="text-xs sm:text-sm text-purple-600 font-medium">Unique customers</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>


        {showRequestForm && (
          <div className="animate-in fade-in duration-300">
            <MultiMedicineRequest
              availableMedicines={availableMedicines}
              onSubmit={handleMultiMedicineRequest}
              onCancel={() => setShowRequestForm(false)}
            />
          </div>
        )}

        {/* Main Content Tabs */}
        {!showSaleForm && !showRequestForm && (
          <>
            {/* Desktop Tabs */}
            <div className="hidden lg:block">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4 sm:space-y-6">
                <TabsList className="grid w-full max-w-md grid-cols-3">
                  <TabsTrigger value="overview" className="gap-2">
                    <BarChart3 className="h-4 w-4" />
                    Overview
                  </TabsTrigger>
                  <TabsTrigger value="medicines" className="gap-2">
                    <Package className="h-4 w-4" />
                    Medicines
                  </TabsTrigger>
                  <TabsTrigger value="requests" className="gap-2">
                    <FileText className="h-4 w-4" />
                    My Requests
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-4 sm:space-y-6">

                  {/* Stock Alert */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
                        <AlertCircle className="h-4 w-4 sm:h-5 sm:w-5 text-amber-600" />
                        Stock Alerts
                      </CardTitle>
                      <CardDescription>Medicines that need attention</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {availableMedicines
                          .filter(m => m.critical_stock || m.low_stock)
                          .slice(0, 5)
                          .map(medicine => (
                            <div key={medicine.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-red-50 border border-red-200 rounded-lg gap-3 sm:gap-0">
                              <div className="flex items-center gap-3">
                                <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-red-100 flex items-center justify-center">
                                  <Package className="h-4 w-4 sm:h-5 sm:w-5 text-red-600" />
                                </div>
                                <div>
                                  <div className="font-medium text-sm sm:text-base">{medicine.name}</div>
                                  <div className="text-xs sm:text-sm text-gray-600 truncate max-w-[150px] sm:max-w-none">
                                    {medicine.generic_name}
                                  </div>
                                </div>
                              </div>
                              <div className="text-right">
                                <Badge variant="destructive" className="px-2 py-0.5 sm:px-3 sm:py-1 text-xs sm:text-sm">
                                  {medicine.quantity} units left
                                </Badge>
                                <div className="text-xs sm:text-sm text-gray-600 mt-1">
                                 {currency} {medicine.selling_price} each
                                </div>
                              </div>
                            </div>
                          ))}
                        {availableMedicines.filter(m => m.critical_stock || m.low_stock).length === 0 && (
                          <div className="text-center py-6 sm:py-8 text-gray-500">
                            <CheckCircle className="h-8 w-8 sm:h-12 sm:w-12 mx-auto mb-2 sm:mb-3 text-green-500" />
                            <p className="text-sm sm:text-base">All medicines have sufficient stock</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="medicines" className="space-y-4 sm:space-y-6">
                  <Card>
                    <CardHeader>
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
                        <div>
                          <CardTitle>Available Medicines</CardTitle>
                          <CardDescription>
                            {filteredMedicines.length} medicines available for sale
                          </CardDescription>
                        </div>
                        <div className="flex items-center gap-2 sm:gap-3">
                          <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                              placeholder="Search medicines..."
                              value={searchTerm}
                              onChange={(e) => setSearchTerm(e.target.value)}
                              className="pl-10 w-full sm:w-64"
                            />
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="border rounded-lg overflow-hidden">
                        <div className="overflow-x-auto">
                          <Table>
                            <TableHeader className="bg-gray-50">
                              <TableRow>
                                <TableHead className="font-semibold text-xs sm:text-sm">Medicine</TableHead>
                                <TableHead className="font-semibold text-xs sm:text-sm hidden sm:table-cell">Category</TableHead>
                                <TableHead className="font-semibold text-xs sm:text-sm">Stock</TableHead>
                                <TableHead className="font-semibold text-xs sm:text-sm">Price</TableHead>
                                <TableHead className="font-semibold text-xs sm:text-sm text-right">Actions</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {filteredMedicines.map((medicine) => {
                                const stockStatus = getStockStatus(medicine.quantity);
                                return (
                                  <TableRow key={medicine.id} className="hover:bg-gray-50">
                                    <TableCell>
                                      <div className="flex items-center gap-2 sm:gap-3">
                                        <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-lg bg-green-50 flex items-center justify-center">
                                          <Package className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                          <div className="font-medium text-sm sm:text-base truncate">
                                            {medicine.name}
                                          </div>
                                          <div className="text-xs sm:text-sm text-gray-500 truncate">
                                            {medicine.generic_name}
                                          </div>
                                          <div className="sm:hidden mt-1">
                                            <Badge variant="outline" className="text-xs">
                                              {medicine.category}
                                            </Badge>
                                          </div>
                                        </div>
                                      </div>
                                    </TableCell>
                                    <TableCell className="hidden sm:table-cell">
                                      <Badge variant="outline" className="font-normal text-xs sm:text-sm">
                                        {medicine.category}
                                      </Badge>
                                    </TableCell>
                                    <TableCell>
                                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                                        <Badge className={`px-1.5 py-0.5 sm:px-2 sm:py-0.5 text-xs ${stockStatus.color}`}>
                                          {stockStatus.label}
                                        </Badge>
                                        <span className="font-medium text-xs sm:text-sm">
                                          {medicine.quantity} {medicine.unit}
                                        </span>
                                      </div>
                                    </TableCell>
                                    <TableCell className="font-semibold text-sm sm:text-base">
                                     {currency} {medicine.selling_price}
                                    </TableCell>
                                    <TableCell className="text-right">
                                      <Button
                                        size="sm"
                                        disabled={!canCreateSales}
                                        onClick={() => {
                                          navigate('/dashboard/cashier/new-sale')
                                        }}
                                        className="gap-1 text-xs sm:text-sm"
                                      >
                                        <ShoppingCart className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                                        <span className="hidden xs:inline">Sell</span>
                                      </Button>
                                    </TableCell>
                                  </TableRow>
                                );
                              })}
                            </TableBody>
                          </Table>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="requests" className="space-y-4 sm:space-y-6">
                  <Card>
                    <CardHeader>
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
                        <div>
                          <CardTitle>My Medicine Requests</CardTitle>
                          <CardDescription>
                            Track the status of your medicine requests
                          </CardDescription>
                        </div>
                        <div className="flex items-center gap-2 sm:gap-3">
                          <div className="flex items-center gap-2">
                            <Filter className="h-4 w-4 text-gray-400 hidden xs:block" />
                            <select
                              className="border rounded-md px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm w-full sm:w-auto"
                              value={filterStatus}
                              onChange={(e) => setFilterStatus(e.target.value)}
                            >
                              <option value="ALL">All Status</option>
                              <option value="PENDING">Pending</option>
                              <option value="APPROVED">Approved</option>
                              <option value="REJECTED">Rejected</option>
                            </select>
                          </div>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="gap-2 hidden sm:flex"
                            onClick={() => setShowRequestForm(true)}
                          >
                            <Plus className="h-4 w-4" />
                            New Request
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {filteredRequests.length === 0 ? (
                        <div className="text-center py-8 sm:py-12">
                          <div className="h-12 w-12 sm:h-16 sm:w-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                            <FileText className="h-6 w-6 sm:h-8 sm:w-8 text-gray-400" />
                          </div>
                          <h3 className="text-base sm:text-lg font-medium mb-2">No requests found</h3>
                          <p className="text-gray-500 text-sm sm:text-base mb-6">You haven't made any medicine requests yet.</p>
                          <Button onClick={() => setShowRequestForm(true)}>
                            <Plus className="h-4 w-4 mr-2" />
                            Create Request
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-3 sm:space-y-4">
                          {filteredRequests.map((request) => (
                            <div key={request.id} className="border rounded-lg p-3 sm:p-4 hover:shadow-sm transition-shadow">
                              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
                                <div className="flex-1">
                                  <div className="flex items-start gap-2 sm:gap-3">
                                    <div className={`h-8 w-8 sm:h-10 sm:w-10 rounded-lg flex items-center justify-center ${
                                      request.status === 'APPROVED' ? 'bg-green-100' :
                                      request.status === 'REJECTED' ? 'bg-red-100' : 'bg-amber-100'
                                    }`}>
                                      {request.status === 'APPROVED' ? 
                                        <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" /> :
                                        request.status === 'REJECTED' ?
                                        <XCircle className="h-4 w-4 sm:h-5 sm:w-5 text-red-600" /> :
                                        <Clock className="h-4 w-4 sm:h-5 sm:w-5 text-amber-600" />
                                      }
                                    </div>
                                    <div className="flex-1">
                                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                                        <h4 className="font-semibold text-sm sm:text-base">{request.medicine}</h4>
                                        <div className="flex items-center gap-2">
                                          <StatusBadge status={request.priority} size="sm" />
                                          <Badge variant={
                                            request.status === 'APPROVED' ? 'default' :
                                            request.status === 'REJECTED' ? 'destructive' : 'outline'
                                          } className="text-xs">
                                            {request.status}
                                          </Badge>
                                        </div>
                                      </div>
                                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 text-xs sm:text-sm">
                                        <div>
                                          <span className="text-gray-500">Quantity:</span>
                                          <span className="font-medium ml-1 sm:ml-2">{request.quantity}</span>
                                        </div>
                                        <div>
                                          <span className="text-gray-500">Value:</span>
                                          <span className="font-medium ml-1 sm:ml-2">{currency} {request.totalValue}</span>
                                        </div>
                                        <div>
                                          <span className="text-gray-500">Requested:</span>
                                          <span className="font-medium ml-1 sm:ml-2 truncate">{request.requestDate}</span>
                                        </div>
                                        <div>
                                          <span className="text-gray-500">Notes:</span>
                                          <span className="font-medium ml-1 sm:ml-2 truncate block max-w-[200px]">
                                            {request.reason || 'No notes'}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>

            {/* Mobile Content (Without Tabs) */}
            <div className="lg:hidden space-y-4 sm:space-y-6">
              {activeTab === 'overview' && (
                <>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base sm:text-lg">Quick Actions</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-3">
                        <Button 
                          variant="outline" 
                          className="h-20 flex-col gap-2 hover:bg-green-50 hover:border-green-200 p-3"
                          onClick={() => navigate('/dashboard/cashier/sales')}
                        >
                          <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                            <ShoppingCart className="h-4 w-4 text-green-600" />
                          </div>
                          <span className="font-medium text-xs">New Sale</span>
                        </Button>
                        <Button 
                          variant="outline" 
                          className="h-20 flex-col gap-2 hover:bg-purple-50 hover:border-purple-200 p-3"
                          onClick={() => setShowRequestForm(true)}
                        >
                          <div className="h-8 w-8 rounded-full bg-purple-100 flex items-center justify-center">
                            <Package className="h-4 w-4 text-purple-600" />
                          </div>
                          <span className="font-medium text-xs">New Request</span>
                        </Button>
                        <Button 
                          variant="outline" 
                          className="h-20 flex-col gap-2 hover:bg-blue-50 hover:border-blue-200 p-3"
                          onClick={loadDashboardData}
                        >
                          <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                            <RefreshCw className="h-4 w-4 text-blue-600" />
                          </div>
                          <span className="font-medium text-xs">Refresh</span>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                        <AlertCircle className="h-4 w-4 text-amber-600" />
                        Stock Alerts
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {availableMedicines
                          .filter(m => m.critical_stock || m.low_stock)
                          .slice(0, 3)
                          .map(medicine => (
                            <div key={medicine.id} className="flex items-center justify-between p-2 bg-red-50 border border-red-200 rounded-lg">
                              <div className="flex items-center gap-2">
                                <div className="h-6 w-6 rounded-full bg-red-100 flex items-center justify-center">
                                  <Package className="h-3 w-3 text-red-600" />
                                </div>
                                <div className="truncate max-w-[120px]">
                                  <div className="font-medium text-xs truncate">{medicine.name}</div>
                                  <div className="text-xs text-gray-600 truncate">{medicine.quantity} units</div>
                                </div>
                              </div>
                              <Badge variant="destructive" className="px-2 py-0.5 text-xs">
                                {medicine.quantity} left
                              </Badge>
                            </div>
                          ))}
                        {availableMedicines.filter(m => m.critical_stock || m.low_stock).length === 0 && (
                          <div className="text-center py-4 text-gray-500">
                            <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
                            <p className="text-sm">All medicines have sufficient stock</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}

              {activeTab === 'medicines' && (
                <Card>
                  <CardHeader>
                    <div className="flex flex-col gap-3">
                      <div>
                        <CardTitle>Available Medicines</CardTitle>
                        <CardDescription className="text-xs">
                          {filteredMedicines.length} medicines available
                        </CardDescription>
                      </div>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                          placeholder="Search medicines..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="pl-10 w-full"
                        />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {filteredMedicines.slice(0, 10).map((medicine) => {
                        const stockStatus = getStockStatus(medicine.quantity);
                        return (
                          <div key={medicine.id} className="border rounded-lg p-3 hover:bg-gray-50">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-lg bg-green-50 flex items-center justify-center">
                                  <Package className="h-5 w-5 text-green-600" />
                                </div>
                                <div>
                                  <div className="font-medium text-sm">{medicine.name}</div>
                                  <div className="text-xs text-gray-500">{medicine.generic_name}</div>
                                  <div className="flex items-center gap-2 mt-1">
                                    <Badge variant="outline" className="text-xs">
                                      {medicine.category}
                                    </Badge>
                                    <Badge className={`px-2 py-0.5 text-xs ${stockStatus.color}`}>
                                      {stockStatus.label}
                                    </Badge>
                                  </div>
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="font-semibold text-sm">{currency} {medicine.selling_price}</div>
                                <Button
                                  size="sm"
                                  disabled={!canCreateSales}
                                  onClick={() => navigate('/dashboard/cashier/new-sale')}
                                  className="mt-2 text-xs h-7"
                                >
                                  Sell
                                </Button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      {filteredMedicines.length > 10 && (
                        <Button 
                          variant="outline" 
                          className="w-full text-sm"
                          onClick={() => setActiveTab('medicines')}
                        >
                          View All Medicines
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {activeTab === 'requests' && (
                <Card>
                  <CardHeader>
                    <div className="flex flex-col gap-3">
                      <div>
                        <CardTitle>My Medicine Requests</CardTitle>
                        <CardDescription className="text-xs">
                          Track your request status
                        </CardDescription>
                      </div>
                      <div className="flex items-center justify-between">
                        <select
                          className="border rounded-md px-3 py-2 text-sm w-full max-w-[200px]"
                          value={filterStatus}
                          onChange={(e) => setFilterStatus(e.target.value)}
                        >
                          <option value="ALL">All Status</option>
                          <option value="PENDING">Pending</option>
                          <option value="APPROVED">Approved</option>
                          <option value="REJECTED">Rejected</option>
                        </select>
                        <Button 
                          size="sm"
                          onClick={() => setShowRequestForm(true)}
                          className="ml-2"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {filteredRequests.map((request) => (
                        <div key={request.id} className="border rounded-lg p-3">
                          <div className="flex items-start gap-3">
                            <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${
                              request.status === 'APPROVED' ? 'bg-green-100' :
                              request.status === 'REJECTED' ? 'bg-red-100' : 'bg-amber-100'
                            }`}>
                              {request.status === 'APPROVED' ? 
                                <CheckCircle className="h-4 w-4 text-green-600" /> :
                                request.status === 'REJECTED' ?
                                <XCircle className="h-4 w-4 text-red-600" /> :
                                <Clock className="h-4 w-4 text-amber-600" />
                              }
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-medium text-sm truncate">{request.medicine}</span>
                                <Badge variant={
                                  request.status === 'APPROVED' ? 'default' :
                                  request.status === 'REJECTED' ? 'destructive' : 'outline'
                                } className="text-xs">
                                  {request.status}
                                </Badge>
                              </div>
                              <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                                <div>
                                  <span>Qty: </span>
                                  <span className="font-medium">{request.quantity}</span>
                                </div>
                                <div>
                                  <span>Value: </span>
                                  <span className="font-medium">{currency} {request.totalValue}</span>
                                </div>
                                <div className="col-span-2">
                                  <span>Requested: </span>
                                  <span className="font-medium">{request.requestDate}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};
