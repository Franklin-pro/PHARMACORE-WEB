import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { retailsService } from '../../../services/retails.service';
import { 
  Plus, 
  Receipt, 
  Download, 
  FileText, 
  User, 
  Package, 
  CreditCard, 
  CheckCircle, 
  ChevronLeft, 
  ChevronRight, 
  ChevronsLeft, 
  ChevronsRight,
  RefreshCw,
  Eye,
  Printer,
  Check,
  X,
  AlertCircle,
  Filter,
  Search,
  DollarSign,
  TrendingUp,
  Building,
  Clock,
  ShieldCheck,
  ExternalLink,
  FileCheck,
  Loader2,
  Calendar,
  Users,
  Coins,
  Landmark,
  MoreHorizontal
} from 'lucide-react';
import { RetailDashboardLayout } from '../../../components/layout/RetailDashboardLayout';
import SaleForm from './SaleForm';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../components/ui/table';
import { format } from 'date-fns';
import { formatCurrency } from '../../../utils/currency';
import { useCurrency } from '../../../hooks/useCurrency';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../../components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '../../../components/ui/dropdown-menu';
import {
  Alert,
  AlertDescription,
} from '../../../components/ui/alert';
import { Input } from '../../../components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/select';

const RetailSales = () => {
  const { currency, resolveCurrencyFromApi } = useCurrency();
  const [sales, setSales] = useState([]);
  const [filteredSales, setFilteredSales] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  // Insurance approval modal
  const [showInsuranceModal, setShowInsuranceModal] = useState(false);
  const [selectedSale, setSelectedSale] = useState(null);
  const [approvingInsurance, setApprovingInsurance] = useState(false);
  const [insuranceApprovalData, setInsuranceApprovalData] = useState({
    insurance_number: '',
    approved_amount: 0,
    notes: ''
  });

  // View sale details modal
  const [showViewModal, setShowViewModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterSales();
  }, [searchTerm, statusFilter, paymentFilter, sales]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [salesResponse, medicinesResponse] = await Promise.all([
        retailsService.getSales(),
        retailsService.getMedicines()
      ]);

      // Handle sales data
      let salesData = [];
      if (salesResponse?.success) {
        salesData = Array.isArray(salesResponse.data) ? salesResponse.data : [];
        setTotalItems(salesData.length);
        resolveCurrencyFromApi(salesResponse, 'RWF');
      } else if (Array.isArray(salesResponse)) {
        salesData = salesResponse;
        setTotalItems(salesResponse.length);
      }

      // Handle medicines data
      let medicinesData = [];
      if (medicinesResponse?.success) {
        medicinesData = Array.isArray(medicinesResponse.data) ? medicinesResponse.data : [];
      } else if (Array.isArray(medicinesResponse)) {
        medicinesData = medicinesResponse;
      }

      setSales(salesData);
      setFilteredSales(salesData);
      setMedicines(medicinesData);
    } catch (error) {
      console.error('Error loading data:', error);
      setSales([]);
      setFilteredSales([]);
      setMedicines([]);
      setTotalItems(0);
      toast.error('Failed to load sales data');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
    toast.success('Data refreshed');
  };

  const filterSales = () => {
    let filtered = [...sales];

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(sale => 
        sale.invoice_number?.toLowerCase().includes(term) ||
        sale.customer_name?.toLowerCase().includes(term) ||
        sale.customer_phone?.includes(term) ||
        sale.insurance_company?.toLowerCase().includes(term) ||
        sale.SaleItems?.some(item => 
          item.Medicine?.name?.toLowerCase().includes(term)
        )
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(sale => sale.payment_status === statusFilter);
    }

    // Payment method filter
    if (paymentFilter !== 'all') {
      filtered = filtered.filter(sale => sale.payment_method === paymentFilter);
    }

    setFilteredSales(filtered);
    setTotalItems(filtered.length);
    setCurrentPage(1);
  };

  const handleApproveInsurance = async () => {
    if (!selectedSale) return;
    
    setApprovingInsurance(true);
    try {
      await retailsService.approveInsurance(selectedSale.id, insuranceApprovalData);
      toast.success(`Insurance claim for ${selectedSale.invoice_number} approved successfully`);
      setShowInsuranceModal(false);
      setSelectedSale(null);
      setInsuranceApprovalData({
        insurance_number: '',
        approved_amount: 0,
        notes: ''
      });
      loadData();
    } catch (error) {
      console.error('Error approving insurance:', error);
      toast.error('Failed to approve insurance claim. Please try again.');
    } finally {
      setApprovingInsurance(false);
    }
  };

  const handleRejectInsurance = async () => {
    if (!selectedSale) return;
    
    setApprovingInsurance(true);
    try {
      await retailsService.rejectInsurance(selectedSale.id, {
        notes: insuranceApprovalData.notes || 'Insurance claim rejected'
      });
      toast.success(`Insurance claim for ${selectedSale.invoice_number} rejected`);
      setShowInsuranceModal(false);
      setSelectedSale(null);
      setInsuranceApprovalData({
        insurance_number: '',
        approved_amount: 0,
        notes: ''
      });
      loadData();
    } catch (error) {
      console.error('Error rejecting insurance:', error);
      toast.error('Failed to reject insurance claim. Please try again.');
    } finally {
      setApprovingInsurance(false);
    }
  };

  const getPaymentStatusBadge = (paymentStatus, dueAmount) => {
    const due = parseFloat(dueAmount) || 0;
    
    switch(paymentStatus) {
      case 'PAID':
        return <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-emerald-200 text-xs font-medium px-2.5 py-1">Paid</Badge>;
      case 'UNPAID':
        return <Badge variant="destructive" className="text-xs font-medium px-2.5 py-1">Unpaid</Badge>;
      case 'INSURANCE_PENDING':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100 border-blue-200 text-xs font-medium px-2.5 py-1 flex items-center gap-1">
          <Clock className="h-3 w-3" />
          Insurance Pending
        </Badge>;
      case 'INSURANCE_APPROVED':
        return <Badge className="bg-indigo-100 text-indigo-800 hover:bg-indigo-100 border-indigo-200 text-xs font-medium px-2.5 py-1 flex items-center gap-1">
          <ShieldCheck className="h-3 w-3" />
          Insurance Approved
        </Badge>;
      default:
        return <Badge variant="outline" className="text-xs font-medium px-2.5 py-1">{paymentStatus}</Badge>;
    }
  };

  const getPaymentMethodBadge = (paymentMethod) => {
    switch(paymentMethod) {
      case 'INSURANCE':
        return <Badge className="bg-blue-50 text-blue-700 border-blue-200 text-xs font-medium px-2.5 py-1 flex items-center gap-1">
          <Building className="h-3 w-3" />
          Insurance
        </Badge>;
      case 'CASH':
        return <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-xs font-medium px-2.5 py-1 flex items-center gap-1">
          <Coins className="h-3 w-3" />
          Cash
        </Badge>;
      case 'CARD':
        return <Badge className="bg-purple-50 text-purple-700 border-purple-200 text-xs font-medium px-2.5 py-1 flex items-center gap-1">
          <CreditCard className="h-3 w-3" />
          Card
        </Badge>;
      case 'MOBILE':
      case 'MOBILE_MONEY':
        return <Badge className="bg-orange-50 text-orange-700 border-orange-200 text-xs font-medium px-2.5 py-1 flex items-center gap-1">
          <ExternalLink className="h-3 w-3" />
          Mobile
        </Badge>;
      default:
        return <Badge variant="outline" className="text-xs font-medium px-2.5 py-1">{paymentMethod}</Badge>;
    }
  };

  // Calculate pagination values
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredSales.slice(indexOfFirstItem, indexOfLastItem);

  // Calculate statistics
  const totalSales = sales.reduce((sum, sale) => sum + parseFloat(sale.final_amount || sale.total_amount || 0), 0);
  const amountReceived = sales.reduce((sum, sale) => sum + parseFloat(sale.paid_amount || 0), 0);
  const insuranceClaims = sales.reduce((sum, sale) => sum + parseFloat(sale.insurance_amount || 0), 0);
  const pendingInsurance = sales
    .filter(sale => sale.payment_status === 'INSURANCE_PENDING')
    .reduce((sum, sale) => sum + parseFloat(sale.insurance_amount || 0), 0);
  const unpaidSales = sales.reduce((sum, sale) => sum + (sale.payment_status === 'UNPAID' ? parseFloat(sale.final_amount || 0) : 0), 0);
  const paidTransactions = sales.filter(sale => sale.payment_status === 'PAID').length;
  const totalTransactions = sales.length;
  const pendingInsuranceCount = sales.filter(sale => sale.payment_status === 'INSURANCE_PENDING').length;

  return (
    <RetailDashboardLayout>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Sales Transactions</h1>
            <p className="text-gray-500 mt-1">Manage customer sales and insurance claims</p>
          </div>
          <div className="flex items-center gap-3">
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button 
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 shadow-md shadow-primary/20"
            >
              <Plus className="h-4 w-4" />
              New Sale
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">Total Sales</p>
                <p className="text-lg font-bold text-gray-900">{formatCurrency(totalSales)}</p>
              </div>
              <div className="p-2 bg-blue-50 rounded-lg">
                <DollarSign className="h-4 w-4 text-blue-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">Received</p>
                <p className="text-lg font-bold text-emerald-600">{formatCurrency(amountReceived)}</p>
              </div>
              <div className="p-2 bg-emerald-50 rounded-lg">
                <CheckCircle className="h-4 w-4 text-emerald-600" />
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              {paidTransactions}/{totalTransactions} paid
            </p>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">Insurance Claims</p>
                <p className="text-lg font-bold text-blue-600">{formatCurrency(insuranceClaims)}</p>
              </div>
              <div className="p-2 bg-blue-50 rounded-lg">
                <Building className="h-4 w-4 text-blue-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">Pending Insurance</p>
                <p className="text-lg font-bold text-amber-600">{formatCurrency(pendingInsurance)}</p>
              </div>
              <div className="p-2 bg-amber-50 rounded-lg">
                <Clock className="h-4 w-4 text-amber-600" />
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              {pendingInsuranceCount} pending claims
            </p>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">Unpaid</p>
                <p className="text-lg font-bold text-red-600">{formatCurrency(unpaidSales)}</p>
              </div>
              <div className="p-2 bg-red-50 rounded-lg">
                <AlertCircle className="h-4 w-4 text-red-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">Transactions</p>
                <p className="text-lg font-bold text-gray-900">{totalTransactions}</p>
              </div>
              <div className="p-2 bg-purple-50 rounded-lg">
                <Receipt className="h-4 w-4 text-purple-600" />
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
                  <Receipt className="h-5 w-5 text-primary" />
                </div>
                <CardTitle className="text-lg font-semibold text-gray-900">
                  Sales Records
                </CardTitle>
                <Badge variant="outline" className="ml-2">
                  {totalItems} transactions
                </Badge>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search sales..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 w-full md:w-48 h-9 bg-white border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[140px] h-9 bg-white border-gray-200 rounded-lg text-sm">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="PAID">Paid</SelectItem>
                    <SelectItem value="UNPAID">Unpaid</SelectItem>
                    <SelectItem value="INSURANCE_PENDING">Insurance Pending</SelectItem>
                    <SelectItem value="INSURANCE_APPROVED">Insurance Approved</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={paymentFilter} onValueChange={setPaymentFilter}>
                  <SelectTrigger className="w-[130px] h-9 bg-white border-gray-200 rounded-lg text-sm">
                    <SelectValue placeholder="Payment" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Methods</SelectItem>
                    <SelectItem value="CASH">Cash</SelectItem>
                    <SelectItem value="INSURANCE">Insurance</SelectItem>
                    <SelectItem value="MOBILE">Mobile</SelectItem>
                    <SelectItem value="CARD">Card</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={String(itemsPerPage)} onValueChange={(v) => {
                  setItemsPerPage(Number(v));
                  setCurrentPage(1);
                }}>
                  <SelectTrigger className="w-[80px] h-9 bg-white border-gray-200 rounded-lg text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5</SelectItem>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="text-center py-16">
                <div className="inline-block animate-spin rounded-full h-10 w-10 border-4 border-primary/20 border-t-primary"></div>
                <p className="mt-4 text-gray-500 font-medium">Loading sales data...</p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-50/50">
                        <TableHead className="font-semibold text-gray-700">Invoice & Date</TableHead>
                        <TableHead className="font-semibold text-gray-700">Customer</TableHead>
                        <TableHead className="font-semibold text-gray-700">Items</TableHead>
                        <TableHead className="font-semibold text-gray-700">Amount</TableHead>
                        <TableHead className="font-semibold text-gray-700">Payment</TableHead>
                        <TableHead className="font-semibold text-gray-700">Status</TableHead>
                        <TableHead className="text-right font-semibold text-gray-700">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {currentItems.length > 0 ? (
                        currentItems.map((sale) => {
                          const isInsurancePending = sale.payment_status === 'INSURANCE_PENDING';
                          
                          return (
                            <TableRow 
                              key={sale.id} 
                              className={`hover:bg-gray-50/50 transition-colors ${isInsurancePending ? 'bg-blue-50/30' : ''}`}
                            >
                              <TableCell>
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2">
                                    <FileText className="w-3 h-3 text-gray-400" />
                                    <span className="font-mono text-sm font-medium text-gray-900">
                                      {sale.invoice_number}
                                    </span>
                                  </div>
                                  <div className="text-xs text-gray-500 flex items-center gap-2">
                                    <Calendar className="w-3 h-3" />
                                    {format(new Date(sale.createdAt), 'dd MMM yyyy')}
                                  </div>
                                  <div className="text-xs text-gray-400">
                                    {format(new Date(sale.createdAt), 'hh:mm a')}
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2">
                                    <User className="w-3 h-3 text-gray-400" />
                                    <span className="font-medium text-gray-900">
                                      {sale.customer_name || 'Walk-in Customer'}
                                    </span>
                                  </div>
                                  {sale.customer_phone && (
                                    <div className="text-xs text-gray-500">
                                      {sale.customer_phone}
                                    </div>
                                  )}
                                  {sale.insurance_company && (
                                    <div className="text-xs text-blue-600 font-medium flex items-center gap-1">
                                      <Building className="w-3 h-3" />
                                      {sale.insurance_company}
                                    </div>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="max-w-xs">
                                  {sale.SaleItems && sale.SaleItems.length > 0 ? (
                                    <div className="space-y-1">
                                      {sale.SaleItems.slice(0, 2).map((item, idx) => (
                                        <div key={idx} className="text-sm flex items-center gap-2">
                                          <Package className="w-3 h-3 text-gray-400 flex-shrink-0" />
                                          <span className="text-gray-700">
                                            {item.quantity}x {item.Medicine?.name || 'Medicine'}
                                          </span>
                                          <span className="text-xs text-gray-400">
                                            ({formatCurrency(item.subtotal)})
                                          </span>
                                        </div>
                                      ))}
                                      {sale.SaleItems.length > 2 && (
                                        <div className="text-xs text-gray-400">
                                          +{sale.SaleItems.length - 2} more items
                                        </div>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-gray-400 text-sm">No items</span>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="space-y-1">
                                  <div className="font-bold text-gray-900">
                                    {formatCurrency(sale.final_amount || sale.total_amount || 0)}
                                  </div>
                                  <div className="text-xs space-y-0.5">
                                    {parseFloat(sale.discount) > 0 && (
                                      <div className="text-amber-600">
                                        Discount: -{formatCurrency(sale.discount)}
                                      </div>
                                    )}
                                    {parseFloat(sale.insurance_amount) > 0 && (
                                      <div className="text-blue-600">
                                        Insurance: {formatCurrency(sale.insurance_amount)}
                                      </div>
                                    )}
                                    <div className="text-gray-400">
                                      Paid: {formatCurrency(sale.paid_amount)}
                                      {parseFloat(sale.due_amount) > 0 && (
                                        <span className="text-red-400 ml-1">
                                          Due: {formatCurrency(sale.due_amount)}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="space-y-2">
                                  {getPaymentMethodBadge(sale.payment_method)}
                                  {sale.insurance_coverage_percentage && (
                                    <div className="text-xs text-blue-600 font-medium">
                                      {sale.insurance_coverage_percentage}% covered
                                    </div>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="space-y-2">
                                  {getPaymentStatusBadge(sale.payment_status, sale.due_amount)}
                                  {sale.status === 'COMPLETED' && (
                                    <div className="flex items-center gap-1 text-xs text-emerald-600">
                                      <CheckCircle className="w-3 h-3" />
                                      Completed
                                    </div>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell className="text-right">
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                      <span className="sr-only">Open menu</span>
                                      <MoreHorizontal className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end" className="w-48">
                                    <DropdownMenuItem 
                                      onClick={() => {
                                        setSelectedSale(sale);
                                        setShowViewModal(true);
                                      }}
                                      className="flex items-center gap-2 cursor-pointer"
                                    >
                                      <Eye className="h-4 w-4" />
                                      View Details
                                    </DropdownMenuItem>
                                    <DropdownMenuItem 
                                      onClick={() => handlePrintReceipt(sale)}
                                      className="flex items-center gap-2 cursor-pointer"
                                    >
                                      <Printer className="h-4 w-4" />
                                       Print EBM Receipt
                                    </DropdownMenuItem>
                                    {isInsurancePending && (
                                      <>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem 
                                          onClick={() => {
                                            setSelectedSale(sale);
                                            setInsuranceApprovalData({
                                              insurance_number: sale.insurance_number || '',
                                              approved_amount: sale.insurance_amount || 0,
                                              notes: ''
                                            });
                                            setShowInsuranceModal(true);
                                          }}
                                          className="flex items-center gap-2 text-blue-600 cursor-pointer hover:text-blue-700"
                                        >
                                          <ShieldCheck className="h-4 w-4" />
                                          Approve Insurance
                                        </DropdownMenuItem>
                                      </>
                                    )}
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </TableCell>
                            </TableRow>
                          );
                        })
                      ) : (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-16">
                            <div className="space-y-3">
                              <div className="w-16 h-16 mx-auto bg-gray-100 rounded-2xl flex items-center justify-center">
                                <Receipt className="h-8 w-8 text-gray-300" />
                              </div>
                              <p className="font-medium text-gray-600">No sales found</p>
                              <p className="text-sm text-gray-400">
                                {searchTerm || statusFilter !== 'all' || paymentFilter !== 'all'
                                  ? 'Try adjusting your search or filters'
                                  : 'Start by creating your first sale'}
                              </p>
                              {!searchTerm && statusFilter === 'all' && paymentFilter === 'all' && (
                                <Button 
                                  onClick={() => setShowForm(true)}
                                  className="mt-2"
                                >
                                  <Plus className="h-4 w-4 mr-2" />
                                  Create Sale
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-4 border-t border-gray-100">
                    <div className="text-sm text-gray-500">
                      Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, totalItems)} of {totalItems} entries
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(1)}
                        disabled={currentPage === 1}
                        className="h-8 w-8 p-0"
                      >
                        <ChevronsLeft className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(currentPage - 1)}
                        disabled={currentPage === 1}
                        className="h-8 w-8 p-0"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      
                      <div className="flex items-center gap-1">
                        {(() => {
                          const pages = [];
                          const maxVisiblePages = 5;
                          let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
                          let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
                          
                          if (endPage - startPage + 1 < maxVisiblePages) {
                            startPage = Math.max(1, endPage - maxVisiblePages + 1);
                          }
                          
                          for (let i = startPage; i <= endPage; i++) {
                            pages.push(
                              <Button
                                key={i}
                                variant={currentPage === i ? "default" : "outline"}
                                size="sm"
                                onClick={() => setCurrentPage(i)}
                                className="h-8 w-8 p-0"
                              >
                                {i}
                              </Button>
                            );
                          }
                          return pages;
                        })()}
                      </div>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className="h-8 w-8 p-0"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(totalPages)}
                        disabled={currentPage === totalPages}
                        className="h-8 w-8 p-0"
                      >
                        <ChevronsRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* Insurance Approval Modal */}
        <Dialog open={showInsuranceModal} onOpenChange={setShowInsuranceModal}>
          <DialogContent className="sm:max-w-[500px] rounded-xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-blue-600">
                <ShieldCheck className="h-5 w-5" />
                Approve Insurance Claim
              </DialogTitle>
              <DialogDescription>
                Review and approve the insurance claim for invoice <span className="font-semibold text-gray-900">{selectedSale?.invoice_number}</span>
              </DialogDescription>
            </DialogHeader>
            {selectedSale && (
              <div className="space-y-4 py-2">
                <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Customer</span>
                    <span className="font-medium text-gray-900">{selectedSale.customer_name || 'Walk-in Customer'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Insurance Company</span>
                    <span className="font-medium text-gray-900">{selectedSale.insurance_company || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Claim Amount</span>
                    <span className="font-bold text-blue-600">{formatCurrency(selectedSale.insurance_amount || 0)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Coverage</span>
                    <span className="font-medium text-gray-900">{selectedSale.insurance_coverage_percentage || 0}%</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1.5">
                      Insurance Number
                    </label>
                    <Input
                      value={insuranceApprovalData.insurance_number}
                      onChange={(e) => setInsuranceApprovalData(prev => ({
                        ...prev,
                        insurance_number: e.target.value
                      }))}
                      placeholder="Enter insurance policy number"
                      className="bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1.5">
                      Approved Amount
                    </label>
                    <Input
                      type="number"
                      value={insuranceApprovalData.approved_amount}
                      onChange={(e) => setInsuranceApprovalData(prev => ({
                        ...prev,
                        approved_amount: parseFloat(e.target.value) || 0
                      }))}
                      placeholder="Enter approved amount"
                      className="bg-white"
                    />
                    <p className="text-xs text-gray-400 mt-1">
                      Max: {formatCurrency(selectedSale.insurance_amount || 0)}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1.5">
                      Notes (Optional)
                    </label>
                    <Input
                      value={insuranceApprovalData.notes}
                      onChange={(e) => setInsuranceApprovalData(prev => ({
                        ...prev,
                        notes: e.target.value
                      }))}
                      placeholder="Add any notes about this claim"
                      className="bg-white"
                    />
                  </div>
                </div>

                <Alert className="bg-blue-50 border-blue-200">
                  <AlertCircle className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-sm text-blue-700">
                    Approving this claim will mark it as paid and update the customer's due balance.
                  </AlertDescription>
                </Alert>
              </div>
            )}
            <DialogFooter className="gap-2 sm:gap-0">
              <Button 
                variant="outline" 
                onClick={() => setShowInsuranceModal(false)}
                disabled={approvingInsurance}
              >
                Cancel
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleRejectInsurance}
                disabled={approvingInsurance}
                className="flex items-center gap-2"
              >
                {approvingInsurance ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <X className="h-4 w-4" />
                )}
                Reject
              </Button>
              <Button 
                onClick={handleApproveInsurance}
                disabled={approvingInsurance}
                className="flex items-center gap-2"
              >
                {approvingInsurance ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Check className="h-4 w-4" />
                )}
                Approve Claim
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* View Sale Details Modal */}
        <Dialog open={showViewModal} onOpenChange={setShowViewModal}>
          <DialogContent className="sm:max-w-[600px] rounded-xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-gray-600" />
                Sale Details
              </DialogTitle>
            </DialogHeader>
            {selectedSale && (
              <div className="space-y-4 py-2">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500">Invoice Number</p>
                    <p className="font-mono font-semibold text-gray-900">{selectedSale.invoice_number}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500">Date & Time</p>
                    <p className="font-medium text-gray-900">
                      {format(new Date(selectedSale.createdAt), 'dd MMM yyyy, hh:mm a')}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500">Customer</p>
                    <p className="font-medium text-gray-900">{selectedSale.customer_name || 'Walk-in Customer'}</p>
                    {selectedSale.customer_phone && (
                      <p className="text-xs text-gray-500">{selectedSale.customer_phone}</p>
                    )}
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500">Payment Method</p>
                    {getPaymentMethodBadge(selectedSale.payment_method)}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Items</p>
                  <div className="bg-gray-50 rounded-lg divide-y divide-gray-100">
                    {selectedSale.SaleItems?.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center p-3">
                        <div>
                          <p className="font-medium text-gray-900">{item.Medicine?.name}</p>
                          <p className="text-sm text-gray-500">{item.quantity} x {formatCurrency(item.unit_price || item.subtotal / item.quantity)}</p>
                        </div>
                        <p className="font-semibold text-gray-900">{formatCurrency(item.subtotal)}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Subtotal</span>
                    <span className="font-medium text-gray-900">{formatCurrency(selectedSale.total_amount)}</span>
                  </div>
                  {parseFloat(selectedSale.discount) > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Discount</span>
                      <span className="font-medium text-amber-600">-{formatCurrency(selectedSale.discount)}</span>
                    </div>
                  )}
                  {parseFloat(selectedSale.insurance_amount) > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Insurance</span>
                      <span className="font-medium text-blue-600">{formatCurrency(selectedSale.insurance_amount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm pt-2 border-t border-gray-200">
                    <span className="font-semibold text-gray-700">Total</span>
                    <span className="font-bold text-gray-900">{formatCurrency(selectedSale.final_amount)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Amount Paid</span>
                    <span className="font-medium text-emerald-600">{formatCurrency(selectedSale.paid_amount)}</span>
                  </div>
                  {parseFloat(selectedSale.due_amount) > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Due Amount</span>
                      <span className="font-medium text-red-600">{formatCurrency(selectedSale.due_amount)}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-500">Status</p>
                    {getPaymentStatusBadge(selectedSale.payment_status, selectedSale.due_amount)}
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      setShowViewModal(false);
                      handlePrintReceipt(selectedSale);
                    }}
                    className="flex items-center gap-2"
                  >
                    <Printer className="h-4 w-4" />
                    Print EBM Receipt
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {showForm && (
          <SaleForm
            medicines={medicines}
            currency={currency}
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

export default RetailSales