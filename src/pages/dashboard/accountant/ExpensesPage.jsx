import { useState, useEffect, useMemo } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Textarea } from '../../../components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../../components/ui/dialog';
import { Badge } from '../../../components/ui/badge';
import { accountantService } from '../../../services/accountant.service';
import { 
  Plus, 
  Receipt, 
  DollarSign, 
  Calendar, 
  Search, 
  Filter,
  Download,
  TrendingDown,
  TrendingUp,
  Building,
  Users,
  Zap,
  Wrench,
  Home,
  Package,
  Shield,
  Truck,
  AlertCircle,
  RefreshCw,
  FileText,
  ArrowUpCircle,
  ArrowDownCircle,
  Percent,
  Eye,
  Loader2,
  AlertTriangle
} from 'lucide-react';
import { toast } from 'sonner';
import { useCurrency } from '../../../hooks/useCurrency';
import { formatDateTime, formatDate } from '../../../utils/dateFormat';
import { cn } from '../../../utils/cn';
import useAuthStore from '../../../store/auth.store';

export const ExpensesPage = () => {
  const { formatCurrency } = useCurrency();
  const [expenses, setExpenses] = useState([]);
  const tenantId = useAuthStore(state => state.tenantId);
  const [approvedInvoices, setApprovedInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [revenueLoading, setRevenueLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isOwner, setIsOwner] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [formData, setFormData] = useState({
    category: '',
    amount: '',
    description: '',
    expenseDate: new Date().toISOString().split('T')[0]
  });
  const { role } = useAuthStore();
  
  useEffect(() => {
    if (role === 'OWNER') {
      setIsOwner(true);
    }
  }, [role]);
  
  const categories = [
    { value: 'SUPPLIES', label: 'Supplies', icon: <Package className="h-4 w-4" /> },
    { value: 'UTILITIES', label: 'Utilities', icon: <Zap className="h-4 w-4" /> },
    { value: 'RENT', label: 'Rent', icon: <Home className="h-4 w-4" /> },
    { value: 'SALARIES', label: 'Salaries', icon: <Users className="h-4 w-4" /> },
    { value: 'MARKETING', label: 'Marketing', icon: <FileText className="h-4 w-4" /> },
    { value: 'MAINTENANCE', label: 'Maintenance', icon: <Wrench className="h-4 w-4" /> },
    { value: 'INSURANCE', label: 'Insurance', icon: <Shield className="h-4 w-4" /> },
    { value: 'TRANSPORT', label: 'Transport', icon: <Truck className="h-4 w-4" /> },
    { value: 'OTHER', label: 'Other', icon: <FileText className="h-4 w-4" /> }
  ];

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        loadExpenses(),
        loadApprovedInvoices()
      ]);
    } catch (error) {
      console.error('Failed to load data:', error);
      toast.error('Failed to load financial data');
    } finally {
      setLoading(false);
    }
  };

  const loadExpenses = async () => {
    try {
      const response = await accountantService.getExpenses();
      // Handle paginated response structure {results: [], pagination: {}}
      const expensesData = response?.results || (Array.isArray(response) ? response : []);
      setExpenses(Array.isArray(expensesData) ? expensesData : []);
    } catch (error) {
      console.error('Failed to load expenses:', error);
      toast.error('Failed to load expenses');
      setExpenses([]);
    }
  };

  // Fixed: Load approved invoices from getInvoices() and properly parse the response
// Fixed: Load invoices with APPROVED or PARTIAL status
const loadApprovedInvoices = async () => {
  try {
    setRevenueLoading(true);
    const response = await accountantService.getInvoices();
    
    // Handle the response structure from your data: { results: [...], currency: "RWF", pagination: {...} }
    let invoicesData = [];
    
    if (response?.results && Array.isArray(response.results)) {
      // If response has results array (paginated response)
      invoicesData = response.results;
    } else if (Array.isArray(response)) {
      // If response is directly an array
      invoicesData = response;
    }
    
    console.log('Invoices data:', invoicesData);
    
    // Filter invoices with status APPROVED OR PARTIAL (or any status that represents completed/paid sales)
    const revenueInvoices = invoicesData.filter(invoice => {
      const status = invoice?.status?.toUpperCase();
      // Include both APPROVED and PARTIAL statuses
      return status === 'APPROVED' || status === 'PARTIAL';
    });
    
    console.log('Revenue invoices (APPROVED + PARTIAL):', revenueInvoices);
    console.log('Total revenue count:', revenueInvoices.length);
    
    setApprovedInvoices(revenueInvoices);
    
    if (revenueInvoices.length === 0) {
      console.log('No revenue invoices found');
    }
  } catch (error) {
    console.error('Failed to load approved invoices:', error);
    setApprovedInvoices([]);
  } finally {
    setRevenueLoading(false);
  }
};

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const expenseData = {
        ...formData,
        tenantId,
        amount: parseFloat(formData.amount) // Ensure amount is number
      };
      await accountantService.createExpense(expenseData);
      toast.success('Expense recorded successfully');
      setShowAddForm(false);
      setFormData({
        category: '',
        amount: '',
        description: '',
        expenseDate: new Date().toISOString().split('T')[0]
      });
      await loadExpenses();
    } catch (error) {
      console.error('Failed to record expense:', error);
      toast.error('Failed to record expense');
    }
  };

  // Calculate financial metrics dynamically with safe array checks
  const financialMetrics = useMemo(() => {
    // Safely ensure we're working with arrays
    const expensesArray = Array.isArray(expenses) ? expenses : [];
    const approvedInvoicesArray = Array.isArray(approvedInvoices) ? approvedInvoices : [];

    console.log('Expenses array length:', expensesArray.length); // Debug log
    console.log('Approved invoices array length:', approvedInvoicesArray.length); // Debug log

    // Calculate total expenses from expenses data
    const totalExpenses = expensesArray.reduce((sum, expense) => {
      const amount = expense?.amount ? parseFloat(expense.amount) : 0;
      return sum + (isNaN(amount) ? 0 : amount);
    }, 0);

    // Calculate total revenue from approved invoices
    const totalRevenue = approvedInvoicesArray.reduce((sum, invoice) => {
      // Using paidAmount from your API response as revenue
      const amount = invoice?.paidAmount ? parseFloat(invoice.paidAmount) : 0;
      return sum + (isNaN(amount) ? 0 : amount);
    }, 0);

    // Calculate total paid and due from approved invoices
    const totalPaid = approvedInvoicesArray.reduce((sum, invoice) => {
      const amount = invoice?.paidAmount ? parseFloat(invoice.paidAmount) : 0;
      return sum + (isNaN(amount) ? 0 : amount);
    }, 0);

    const totalDue = approvedInvoicesArray.reduce((sum, invoice) => {
      const amount = invoice?.dueAmount ? parseFloat(invoice.dueAmount) : 0;
      return sum + (isNaN(amount) ? 0 : amount);
    }, 0);

    // Calculate net profit/loss
    const netProfitLoss = totalRevenue - totalExpenses;
    const isProfit = netProfitLoss >= 0;
    const profitMargin = totalRevenue > 0 ? (netProfitLoss / totalRevenue) * 100 : 0;

    // Calculate monthly expenses
    const now = new Date();
    const monthlyExpenses = expensesArray.filter(expense => {
      if (!expense?.expenseDate) return false;
      try {
        const expenseDate = new Date(expense.expenseDate);
        return expenseDate.getMonth() === now.getMonth() && 
               expenseDate.getFullYear() === now.getFullYear();
      } catch {
        return false;
      }
    }).reduce((sum, expense) => {
      const amount = expense?.amount ? parseFloat(expense.amount) : 0;
      return sum + (isNaN(amount) ? 0 : amount);
    }, 0);

    // Calculate category totals
    const categoryTotals = expensesArray.reduce((acc, expense) => {
      if (!expense) return acc;
      const category = expense.category || 'OTHER';
      if (!acc[category]) {
        acc[category] = 0;
      }
      const amount = expense.amount ? parseFloat(expense.amount) : 0;
      acc[category] += isNaN(amount) ? 0 : amount;
      return acc;
    }, {});

    return {
      totalExpenses,
      totalRevenue,
      totalPaid,
      totalDue,
      netProfitLoss,
      isProfit,
      profitMargin,
      monthlyExpenses,
      categoryTotals,
      totalSales: approvedInvoicesArray.length
    };
  }, [expenses, approvedInvoices]);

  // Filter expenses with safe array check
  const filteredExpenses = useMemo(() => {
    const expensesArray = Array.isArray(expenses) ? expenses : [];
    
    return expensesArray.filter(expense => {
      if (!expense) return false;
      
      const matchesSearch = searchTerm === '' ||
        (expense.description?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (expense.category?.toLowerCase() || '').includes(searchTerm.toLowerCase());
      
      const matchesCategory = categoryFilter === 'all' || expense.category === categoryFilter;
      
      return matchesSearch && matchesCategory;
    });
  }, [expenses, searchTerm, categoryFilter]);

  const getCategoryIcon = (category) => {
    const found = categories.find(c => c.value === category);
    return found ? found.icon : <FileText className="h-4 w-4" />;
  };

  const getCategoryColor = (category) => {
    const colors = {
      'RENT': 'bg-indigo-100 text-indigo-800 border-indigo-200',
      'SALARIES': 'bg-purple-100 text-purple-800 border-purple-200',
      'SUPPLIES': 'bg-green-100 text-green-800 border-green-200',
      'UTILITIES': 'bg-blue-100 text-blue-800 border-blue-200',
      'MAINTENANCE': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'MARKETING': 'bg-pink-100 text-pink-800 border-pink-200',
      'INSURANCE': 'bg-red-100 text-red-800 border-red-200',
      'TRANSPORT': 'bg-orange-100 text-orange-800 border-orange-200',
      'OTHER': 'bg-gray-100 text-gray-800 border-gray-200'
    };
    return colors[category] || colors.OTHER;
  };

  const handleExport = () => {
    const filteredArray = Array.isArray(filteredExpenses) ? filteredExpenses : [];
    
    if (filteredArray.length === 0) {
      toast.error('No expenses to export');
      return;
    }

    const csvContent = [
      ['Date', 'Category', 'Description', 'Amount', 'Created At'],
      ...filteredArray.map(expense => [
        expense?.expenseDate ? formatDate(expense.expenseDate) : 'N/A',
        expense?.category || 'OTHER',
        expense?.description || '',
        formatCurrency(expense?.amount || 0),
        expense?.createdAt ? formatDateTime(expense.createdAt) : 'N/A'
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expenses-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    toast.success('Expenses exported successfully');
  };

  const handleRefresh = async () => {
    try {
      setLoading(true);
      await Promise.all([
        loadExpenses(),
        loadApprovedInvoices()
      ]);
      toast.success('Data refreshed successfully');
    } catch (error) {
      toast.error('Failed to refresh data');
    } finally {
      setLoading(false);
    }
  };

  // Safe check for loading state
  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center min-h-[60vh]">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
            <p className="text-gray-600">Loading financial data...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Expense Management</h1>
            <p className="text-gray-600 mt-1">
              Total Expenses: {formatCurrency(financialMetrics.totalExpenses)} • 
              Total Revenue: {formatCurrency(financialMetrics.totalRevenue)}
              {approvedInvoices.length > 0 && ` • ${approvedInvoices.length} approved invoices`}
            </p>
          </div>
          <div className="flex gap-3">
            <Button 
              variant="outline" 
              onClick={handleExport}
              disabled={!Array.isArray(filteredExpenses) || filteredExpenses.length === 0}
            >
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
            <Button 
              variant="outline" 
              onClick={handleRefresh}
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4 mr-2" />
              )}
              Refresh
            </Button>
            <Dialog open={showAddForm} onOpenChange={setShowAddForm}>
              <DialogTrigger asChild>
                <Button disabled={isOwner} variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Record Expense
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Record New Expense</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select value={formData.category} onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(category => (
                          <SelectItem key={category.value} value={category.value}>
                            <div className="flex items-center gap-2">
                              {category.icon}
                              {category.label}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="amount">Amount</Label>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      value={formData.amount}
                      onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                      required
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <Label htmlFor="expenseDate">Date</Label>
                    <Input
                      id="expenseDate"
                      type="date"
                      value={formData.expenseDate}
                      onChange={(e) => setFormData(prev => ({ ...prev, expenseDate: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Enter expense description..."
                      required
                    />
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={() => setShowAddForm(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={loading}>
                      {loading ? 'Recording...' : 'Record Expense'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Financial Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Net Profit/Loss Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Net Profit/Loss</CardTitle>
              <div className={cn(
                "p-2 rounded-full",
                financialMetrics.isProfit ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
              )}>
                {financialMetrics.isProfit ? 
                  <ArrowUpCircle className="h-4 w-4" /> : 
                  <ArrowDownCircle className="h-4 w-4" />
                }
              </div>
            </CardHeader>
            <CardContent>
              <div className={cn(
                "text-2xl font-bold",
                financialMetrics.isProfit ? "text-green-600" : "text-red-600"
              )}>
                {formatCurrency(Math.abs(financialMetrics.netProfitLoss))}
                <span className="text-sm font-normal ml-2">
                  {financialMetrics.isProfit ? 'Profit' : 'Loss'}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Margin: {financialMetrics.profitMargin.toFixed(1)}%
              </p>
            </CardContent>
          </Card>

          {/* Total Revenue Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <div className="p-2 rounded-full bg-blue-100 text-blue-600">
                <TrendingUp className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(financialMetrics.totalRevenue)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {financialMetrics.totalSales} approved sales • 
                Paid: {formatCurrency(financialMetrics.totalPaid)} • 
                Due: {formatCurrency(financialMetrics.totalDue)}
              </p>
            </CardContent>
          </Card>

          {/* Total Expenses Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
              <div className="p-2 rounded-full bg-red-100 text-red-600">
                <TrendingDown className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {formatCurrency(financialMetrics.totalExpenses)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {Array.isArray(expenses) ? expenses.length : 0} expense{Array.isArray(expenses) && expenses.length !== 1 ? 's' : ''} • 
                {formatCurrency(financialMetrics.monthlyExpenses)} this month
              </p>
            </CardContent>
          </Card>

          {/* Expense Ratio Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Expense Ratio</CardTitle>
              <Percent className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {financialMetrics.totalRevenue > 0 
                  ? ((financialMetrics.totalExpenses / financialMetrics.totalRevenue) * 100).toFixed(1)
                  : '0.0'}%
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {financialMetrics.totalRevenue > 0 ? (
                  <span>
                    {formatCurrency(financialMetrics.totalExpenses)} / {formatCurrency(financialMetrics.totalRevenue)}
                  </span>
                ) : (
                  <span className="text-yellow-600">No revenue data</span>
                )}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Financial Health Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profit Margin Card */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Percent className="h-4 w-4" />
                Financial Health Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700">Revenue vs Expenses</span>
                    <div className="flex gap-4">
                      <span className="text-sm text-green-600">
                        Revenue: {formatCurrency(financialMetrics.totalRevenue)}
                      </span>
                      <span className="text-sm text-red-600">
                        Expenses: {formatCurrency(financialMetrics.totalExpenses)}
                      </span>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 flex">
                    <div 
                      className="bg-green-600 h-3 rounded-l-full"
                      style={{ 
                        width: `${financialMetrics.totalRevenue + financialMetrics.totalExpenses > 0 
                          ? (financialMetrics.totalRevenue / (financialMetrics.totalRevenue + financialMetrics.totalExpenses)) * 100 
                          : 50}%` 
                      }}
                    />
                    <div 
                      className="bg-red-600 h-3 rounded-r-full"
                      style={{ 
                        width: `${financialMetrics.totalRevenue + financialMetrics.totalExpenses > 0 
                          ? (financialMetrics.totalExpenses / (financialMetrics.totalRevenue + financialMetrics.totalExpenses)) * 100 
                          : 50}%`
                      }}
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm text-gray-600">Profit Margin</span>
                      <span className={cn(
                        "text-sm font-bold",
                        financialMetrics.profitMargin >= 0 ? "text-green-600" : "text-red-600"
                      )}>
                        {financialMetrics.profitMargin.toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={cn(
                          "h-2 rounded-full",
                          financialMetrics.profitMargin >= 0 ? "bg-green-600" : "bg-red-600"
                        )}
                        style={{ 
                          width: `${Math.min(Math.abs(financialMetrics.profitMargin), 100)}%` 
                        }}
                      />
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {financialMetrics.profitMargin >= 0 ? (
                        <span className="text-green-600">✓ Operating profitably</span>
                      ) : (
                        <span className="text-red-600">⚠️ Operating at a loss</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm text-gray-600">Expense Ratio</span>
                      <span className="text-sm font-bold">
                        {financialMetrics.totalRevenue > 0 
                          ? ((financialMetrics.totalExpenses / financialMetrics.totalRevenue) * 100).toFixed(1)
                          : '0.0'}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-red-600 h-2 rounded-full"
                        style={{ 
                          width: `${financialMetrics.totalRevenue > 0 
                            ? Math.min((financialMetrics.totalExpenses / financialMetrics.totalRevenue) * 100, 100) 
                            : 0}%` 
                        }}
                      />
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {financialMetrics.totalRevenue > 0 && (financialMetrics.totalExpenses / financialMetrics.totalRevenue) * 100 > 100 ? (
                        <span className="text-red-600">⚠️ Expenses exceed revenue</span>
                      ) : financialMetrics.totalRevenue > 0 ? (
                        <span className="text-green-600">✓ Healthy expense ratio</span>
                      ) : (
                        <span className="text-yellow-600">No revenue data</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Performance Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Receipt className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">Approved Sales</span>
                  </div>
                  <span className="font-bold">{financialMetrics.totalSales}</span>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">Total Expenses</span>
                  </div>
                  <span className="font-bold">{Array.isArray(expenses) ? expenses.length : 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">Avg. Expense</span>
                  </div>
                  <span className="font-bold">
                    {formatCurrency(Array.isArray(expenses) && expenses.length > 0 ? financialMetrics.totalExpenses / expenses.length : 0)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Building className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">Categories</span>
                  </div>
                  <span className="font-bold">
                    {Object.keys(financialMetrics.categoryTotals).length}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Category Overview */}
        {Object.keys(financialMetrics.categoryTotals).length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Expense Breakdown by Category</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {Object.entries(financialMetrics.categoryTotals)
                  .sort(([, a], [, b]) => b - a)
                  .map(([category, amount]) => {
                    const percentage = financialMetrics.totalExpenses > 0 
                      ? (amount / financialMetrics.totalExpenses) * 100 
                      : 0;
                    return (
                      <div key={category} className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className={cn("p-2 rounded-full", getCategoryColor(category).split(' ')[0])}>
                              {getCategoryIcon(category)}
                            </div>
                            <span className="font-medium">{category}</span>
                          </div>
                          <span className="text-sm font-bold text-red-600">
                            {percentage.toFixed(1)}%
                          </span>
                        </div>
                        <div className="text-xl font-bold">{formatCurrency(amount)}</div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                          <div 
                            className="bg-red-600 h-2 rounded-full"
                            style={{ width: `${Math.min(percentage, 100)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Expenses Table */}
        <Card>
          <CardHeader>
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <CardTitle>Expense Records</CardTitle>
                <p className="text-sm text-gray-500 mt-1">
                  Showing {Array.isArray(filteredExpenses) ? filteredExpenses.length : 0} of {Array.isArray(expenses) ? expenses.length : 0} expenses
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search expenses..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-full lg:w-64"
                  />
                </div>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-full lg:w-48">
                    <div className="flex items-center gap-2">
                      <Filter className="h-4 w-4" />
                      <SelectValue placeholder="All categories" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map(category => (
                      <SelectItem key={category.value} value={category.value}>
                        <div className="flex items-center gap-2">
                          {category.icon}
                          {category.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {!Array.isArray(filteredExpenses) || filteredExpenses.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {!Array.isArray(expenses) || expenses.length === 0 ? 'No expenses recorded' : 'No matching expenses found'}
                </h3>
                <p className="text-gray-500">
                  {searchTerm || categoryFilter !== 'all' 
                    ? 'Try adjusting your search or filter criteria' 
                    : 'Start by recording your first expense'}
                </p>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Created At</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredExpenses.map((expense) => (
                      <TableRow key={expense?.id || Math.random()} className="hover:bg-gray-50">
                        <TableCell className="font-medium">
                          {expense?.expenseDate ? formatDate(expense.expenseDate) : 'N/A'}
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline" 
                            className={cn("flex items-center gap-1 w-fit", getCategoryColor(expense?.category))}
                          >
                            {getCategoryIcon(expense?.category)}
                            {expense?.category || 'OTHER'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="max-w-xs">
                            <p className="truncate">{expense?.description || 'No description'}</p>
                            <p className="text-xs text-gray-500 mt-1">ID: {expense?.id?.substring(0, 8) || 'N/A'}...</p>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-bold text-red-600">
                          {formatCurrency(expense?.amount || 0)}
                        </TableCell>
                        <TableCell>
                          {expense?.createdAt ? formatDateTime(expense.createdAt) : 'N/A'}
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Financial Summary Footer */}
        {Array.isArray(filteredExpenses) && filteredExpenses.length > 0 && (
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="text-sm text-gray-600">
                  Showing {filteredExpenses.length} expense{filteredExpenses.length !== 1 ? 's' : ''}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full lg:w-auto">
                  <div className="text-center sm:text-right">
                    <div className="text-sm text-gray-600">Filtered Total</div>
                    <div className="text-xl font-bold text-red-600">
                      {formatCurrency(filteredExpenses.reduce((sum, exp) => {
                        const amount = exp?.amount ? parseFloat(exp.amount) : 0;
                        return sum + (isNaN(amount) ? 0 : amount);
                      }, 0))}
                    </div>
                  </div>
                  <div className="text-center sm:text-right">
                    <div className="text-sm text-gray-600">All Expenses</div>
                    <div className="text-xl font-bold text-gray-900">
                      {formatCurrency(financialMetrics.totalExpenses)}
                    </div>
                  </div>
                  <div className="text-center sm:text-right">
                    <div className="text-sm text-gray-600">Net Position</div>
                    <div className={cn(
                      "text-xl font-bold",
                      financialMetrics.isProfit ? "text-green-600" : "text-red-600"
                    )}>
                      {formatCurrency(Math.abs(financialMetrics.netProfitLoss))}
                      <span className="text-sm font-normal ml-2">
                        {financialMetrics.isProfit ? 'Profit' : 'Loss'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};