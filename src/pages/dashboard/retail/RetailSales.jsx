import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { retailsService } from '../../../services/retails.service';
import { Plus, Receipt, Download, FileText, User, Package, CreditCard, CheckCircle, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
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

const RetailSales = () => {
  const { currency, resolveCurrencyFromApi } = useCurrency();
  const [sales, setSales] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [totalItems, setTotalItems] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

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
      setMedicines(medicinesData);
    } catch (error) {
      console.error('Error loading data:', error);
      setSales([]);
      setMedicines([]);
      setTotalItems(0);
    } finally {
      setLoading(false);
    }
  };

  // Calculate pagination values
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = sales.slice(indexOfFirstItem, indexOfLastItem);

  const handleItemsPerPageChange = (value) => {
    setItemsPerPage(Number(value));
    setCurrentPage(1); // Reset to first page when changing items per page
  };

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  const getPaymentStatusBadge = (paymentStatus, dueAmount) => {
    const due = parseFloat(dueAmount) || 0;
    
    switch(paymentStatus) {
      case 'PAID':
        return <Badge variant="default" className="bg-green-100 text-green-800 text-xs">Paid</Badge>;
      case 'UNPAID':
        return <Badge variant="destructive" className="text-xs">Unpaid</Badge>;
      case 'INSURANCE_PENDING':
        return <Badge variant="outline" className="text-blue-600 border-blue-300 text-xs">Insurance Pending</Badge>;
      default:
        return <Badge variant="outline" className="text-xs">{paymentStatus}</Badge>;
    }
  };

  const getPaymentMethodBadge = (paymentMethod) => {
    switch(paymentMethod) {
      case 'INSURANCE':
        return <Badge variant="secondary" className="bg-blue-100 text-blue-800 text-xs">Insurance</Badge>;
      case 'CASH':
        return <Badge variant="default" className="text-xs">Cash</Badge>;
      case 'CARD':
        return <Badge variant="outline" className="border-blue-300 text-xs">Card</Badge>;
      case 'MOBILE_MONEY':
        return <Badge variant="outline" className="bg-purple-100 text-purple-800 text-xs">Mobile Money</Badge>;
      default:
        return <Badge variant="outline" className="text-xs">{paymentMethod}</Badge>;
    }
  };

  const handlePrintReceipt = (sale) => {
    // Implement receipt printing logic
  
    alert(`Printing receipt for invoice: ${sale.invoice_number}`);
  };

  const handleViewDetails = (sale) => {
    // Implement view details logic
    toast('View sale details:', sale.id);
  };

  // Calculate statistics
  const totalSales = sales.reduce((sum, sale) => sum + parseFloat(sale.paid_amount || sale.total_amount || 0), 0);
  const amountReceived = sales.reduce((sum, sale) => sum + parseFloat(sale.paid_amount || 0), 0);
  const insuranceClaims = sales.reduce((sum, sale) => sum + parseFloat(sale.insurance_amount || 0), 0);
  const unpaidSales = sales.reduce((sum, sale) => sum + (sale.payment_status === 'UNPAID' ? parseFloat(sale.final_amount || 0) : 0), 0);
  const paidTransactions = sales.filter(sale => sale.payment_status === 'PAID').length;
  const totalTransactions = sales.length;

  return (
    <RetailDashboardLayout>
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Sales Transactions</h1>
            <p className="text-gray-500 mt-1">Manage customer sales and insurance claims</p>
          </div>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            New Sale
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold">
                {formatCurrency(totalSales)}
              </div>
              <p className="text-sm text-gray-500">Total Sales</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(amountReceived)}
              </div>
              <p className="text-sm text-gray-500">Amount Received</p>
              <p className="text-xs text-gray-400 mt-1">
                {paidTransactions} of {totalTransactions} transactions paid
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-blue-600">
                {formatCurrency(insuranceClaims)}
              </div>
              <p className="text-sm text-gray-500">Insurance Claims</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-amber-600">
                {formatCurrency(unpaidSales)}
              </div>
              <p className="text-sm text-gray-500">Unpaid Sales</p>
              <p className="text-xs text-gray-400 mt-1">
                {sales.filter(sale => sale.payment_status === 'UNPAID').length} unpaid transactions
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5" />
                <CardTitle>Recent Sales</CardTitle>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-sm text-gray-500">
                  {totalItems} transactions • Currency: {currency}
                </div>
                <div className="flex items-center gap-2">
                  <label htmlFor="itemsPerPage" className="text-sm text-gray-500">
                    Items per page:
                  </label>
                  <select
                    id="itemsPerPage"
                    value={itemsPerPage}
                    onChange={(e) => handleItemsPerPageChange(e.target.value)}
                    className="text-sm border rounded px-2 py-1"
                  >
                    <option value="5">5</option>
                    <option value="10">10</option>
                    <option value="20">20</option>
                    <option value="50">50</option>
                  </select>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="mt-2 text-gray-500">Loading sales data...</p>
              </div>
            ) : (
              <>
                <div className="rounded-md border mb-4">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[180px]">Invoice & Date</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Items</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Payment</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {currentItems.length > 0 ? (
                        currentItems.map((sale) => (
                          <TableRow key={sale.id} className="hover:bg-gray-50">
                            <TableCell>
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <FileText className="w-3 h-3 text-gray-400" />
                                  <span className="font-mono text-sm font-medium">
                                    {sale.invoice_number}
                                  </span>
                                </div>
                                <div className="text-xs text-gray-500">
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
                                  <span className="font-medium">
                                    {sale.customer_name || 'Walk-in Customer'}
                                  </span>
                                </div>
                                {sale.customer_phone && (
                                  <div className="text-xs text-gray-500">
                                    {sale.customer_phone}
                                  </div>
                                )}
                                {sale.insurance_company && (
                                  <div className="text-xs text-blue-600">
                                    {sale.insurance_company}
                                  </div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="max-w-xs">
                                {sale.SaleItems && sale.SaleItems.length > 0 ? (
                                  <div className="space-y-1">
                                    {sale.SaleItems.map((item, idx) => (
                                      <div key={idx} className="text-sm flex items-center gap-2">
                                        <Package className="w-3 h-3 text-gray-400" />
                                        <span>
                                          {item.quantity}x {item.Medicine?.name || 'Medicine'}
                                        </span>
                                        <span className="text-xs text-gray-500">
                                          ({formatCurrency(item.subtotal)})
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <span className="text-gray-400 text-sm">No items</span>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="space-y-1">
                                <div className="font-medium">
                                  {formatCurrency(sale.paid_amount || sale.total_amount || 0)}
                                </div>
                                <div className="text-xs space-y-1">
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
                                  <div className="text-gray-500">
                                    Customer: {formatCurrency(sale.paid_amount)} paid, {formatCurrency(sale.due_amount)} due
                                  </div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="space-y-2">
                                <div>
                                  {getPaymentMethodBadge(sale.payment_method)}
                                </div>
                                {sale.insurance_coverage_percentage && (
                                  <div className="text-xs text-blue-600">
                                    {sale.insurance_coverage_percentage}% covered
                                  </div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="space-y-2">
                                <div>
                                  {getPaymentStatusBadge(sale.payment_status, sale.due_amount)}
                                </div>
                                {sale.status === 'COMPLETED' && (
                                  <div className="flex items-center gap-1 text-xs text-green-600">
                                    <CheckCircle className="w-3 h-3" />
                                    Completed
                                  </div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handlePrintReceipt(sale)}
                                  className="h-8 w-8 p-0"
                                >
                                  <span className="sr-only">Print receipt</span>
                                  <Download className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-12">
                            <div className="space-y-3">
                              <Receipt className="h-12 w-12 mx-auto text-gray-300" />
                              <div className="text-gray-500">No sales transactions yet</div>
                              <div className="text-sm text-gray-400">
                                Start by creating your first sale
                              </div>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => setShowForm(true)}
                                className="mt-2"
                              >
                                <Plus className="w-3 h-3 mr-1" />
                                Create Sale
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between px-2 py-4">
                    <div className="text-sm text-gray-500">
                      Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, totalItems)} of {totalItems} entries
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(1)}
                        disabled={currentPage === 1}
                        className="h-8 w-8 p-0"
                      >
                        <ChevronsLeft className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                        className="h-8 w-8 p-0"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      
                      {/* Page Numbers */}
                      <div className="flex items-center gap-1">
                        {(() => {
                          const pages = [];
                          const maxVisiblePages = 5;
                          let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
                          let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
                          
                          // Adjust start page if we're near the end
                          if (endPage - startPage + 1 < maxVisiblePages) {
                            startPage = Math.max(1, endPage - maxVisiblePages + 1);
                          }
                          
                          for (let i = startPage; i <= endPage; i++) {
                            pages.push(
                              <Button
                                key={i}
                                variant={currentPage === i ? "default" : "outline"}
                                size="sm"
                                onClick={() => handlePageChange(i)}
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
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className="h-8 w-8 p-0"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(totalPages)}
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

        {/* Sales Statistics */}
        {sales.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Sales Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 border rounded-lg">
                  <div className="text-sm font-medium text-gray-500">Average Sale Value</div>
                  <div className="text-2xl font-bold mt-1">
                    {formatCurrency(totalSales / sales.length)}
                  </div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="text-sm font-medium text-gray-500">Cash Sales</div>
                  <div className="text-2xl font-bold mt-1">
                    {formatCurrency(
                      sales
                        .filter(sale => sale.payment_method === 'CASH')
                        .reduce((sum, sale) => sum + parseFloat(sale.paid_amount || 0), 0)
                    )}
                  </div>
                  <div className="text-sm text-gray-500 mt-1">
                    {sales.filter(sale => sale.payment_method === 'CASH').length} transactions
                  </div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="text-sm font-medium text-gray-500">Total Items Sold</div>
                  <div className="text-2xl font-bold mt-1">
                    {sales.reduce((sum, sale) => 
                      sum + (sale.SaleItems?.reduce((itemSum, item) => itemSum + (item.quantity || 0), 0) || 0)
                    , 0)}
                  </div>
                  <div className="text-sm text-gray-500 mt-1">units</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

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

export default RetailSales;
