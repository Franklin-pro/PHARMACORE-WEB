import React, { useEffect, useState, useMemo } from 'react'
import { DashboardLayout } from "../../../components/layout/DashboardLayout"
import { accountantService } from '../../../services/accountant.service'
import { cn } from "../../../utils/cn"
import { format } from 'date-fns'
import { useCurrency } from '../../../hooks/useCurrency'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHeader, 
  TableRow,
  TableHead 
} from '../../../components/ui/table'
import { 
  DollarSign, 
  FileText, 
  Bell, 
  TrendingUp, 
  ShoppingCart,
  AlertCircle,
  Receipt,
  Calendar,
  User,
  Phone,
  CreditCard,
  Wallet,
  CheckCircle,
  Clock,
  AlertTriangle,
  Eye,
  Download,
  Filter,
  Search,
  Package,
  Truck,
  RefreshCw,
  CheckSquare,
  Building,
  Smartphone
} from 'lucide-react'

// Status Badge Component
const StatusBadge = ({ status, type = 'sale' }) => {
  const statusConfig = {
    sale: {
      APPROVED: { color: 'bg-green-100 text-green-800', icon: CheckCircle },
      COMPLETED: { color: 'bg-green-100 text-green-800', icon: CheckCircle },
      PENDING: { color: 'bg-yellow-100 text-yellow-800', icon: Clock },
      CANCELLED: { color: 'bg-red-100 text-red-800', icon: AlertCircle }
    },
    payment: {
      PAID: { color: 'bg-green-100 text-green-800', icon: CheckCircle },
      FULL: { color: 'bg-green-100 text-green-800', icon: CheckCircle },
      PARTIAL: { color: 'bg-blue-100 text-blue-800', icon: Wallet },
      UNPAID: { color: 'bg-red-100 text-red-800', icon: AlertTriangle }
    },
    stock: {
      APPROVED: { color: 'bg-green-100 text-green-800', icon: CheckSquare },
      PENDING: { color: 'bg-yellow-100 text-yellow-800', icon: Clock },
      REJECTED: { color: 'bg-red-100 text-red-800', icon: AlertCircle }
    }
  }

  const config = statusConfig[type]?.[status] || statusConfig.sale.PENDING
  const Icon = config.icon

  return (
    <span className={cn(
      "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium",
      config.color
    )}>
      <Icon size={14} />
      {status}
    </span>
  )
}

// Notification Icon Component
const NotificationIcon = ({ type, isRead }) => {
  const icons = {
    DELIVERY_READY: { icon: Truck, color: 'text-blue-600' },
    STOCK_REQUEST: { icon: Package, color: 'text-purple-600' }
  }

  const config = icons[type] || { icon: Bell, color: 'text-gray-600' }
  const Icon = config.icon

  return (
    <div className="relative">
      <Icon className={cn("h-5 w-5", config.color)} />
      {!isRead && (
        <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-red-500"></span>
      )}
    </div>
  )
}

function History() {
  const { currency, resolveCurrencyFromApi } = useCurrency()
  const [historyData, setHistoryData] = useState({
    notifications: [],
    sales: [],
    stock_requests: [],
    allSales: [],
    chartData: [],
    completed: [],
    partialPayments: []
  })
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')

  const getHistory = async () => {
    try {
      setLoading(true)
      const [
        invoices,
        invoicesSummary,
        salesSummary,
        salesDailyTrend,
        salesPaymentDistribution,
        expenses,
        expensesSummary,
        notifications,
        approvedSales,
        pendingPartialPayments,
        overduePayments,
        paymentRequests,
        quickStats
      ] = await Promise.all([
        accountantService.getInvoices(),
        accountantService.getInvoicesSummary(),
        accountantService.getSalesSummary(),
        accountantService.getSalesDailyTrend(),
        accountantService.getSalesPaymentDistribution(),
        accountantService.getExpenses(),
        accountantService.getExpensesSummary(),
        accountantService.getNotifications(),
        accountantService.getApprovedSales(),
        accountantService.getPendingPartialPayments(),
        accountantService.getOverduePayments(),
        accountantService.getPaymentRequests(),
        accountantService.getQuickStats()
      ])

resolveCurrencyFromApi(paymentRequests, 'RWF')
      
      setHistoryData({
        notifications: notifications?.results || [],
        sales: invoices?.results || [],
        stock_requests: [],
        allSales: invoices?.results || [],
        chartData: salesDailyTrend?.results || [],
        completed: approvedSales?.results || [],
        partialPayments: pendingPartialPayments?.results || [],
        invoicesSummary: invoicesSummary?.results || {},
        salesSummary: salesSummary?.results || {},
        salesPaymentDistribution: salesPaymentDistribution?.results || {},
        expenses: expenses?.results || [],
        expensesSummary: expensesSummary?.results || {},
        overduePayments: overduePayments?.results || [],
        paymentRequests: paymentRequests?.results || [],
        quickStats: quickStats?.results || {}
      })
    } catch (error) {
      console.error('Error fetching history:', error)
    } finally {
      setLoading(false)
    }
  }

  const refreshNotifications = async () => {
    try {
      const notifications = await accountantService.getNotifications()
      setHistoryData(prev => ({
        ...prev,
        notifications: notifications?.results || []
      }))
    } catch (error) {
      console.error('Error refreshing notifications:', error)
    }
  }

  useEffect(() => {
    getHistory()
  }, [])

  useEffect(() => {
    const intervalId = setInterval(refreshNotifications, 30000)
    return () => clearInterval(intervalId)
  }, [])

  // Helper function to check if sale is completed
  const isSaleCompleted = (sale) => {
    return sale.status === 'APPROVED' || sale.status === 'COMPLETED';
  }

  // Helper function to check if sale is partial payment
  const isSalePartial = (sale) => {
    return sale.paymentOption === 'PARTIAL' || 
           (parseFloat(sale.dueAmount) > 0 && parseFloat(sale.paidAmount) < parseFloat(sale.totalAmount));
  }

  // Filter and memoize data
  const filteredSales = useMemo(() => {
    const salesArray = historyData.sales || []
    return salesArray.filter(sale => {
      const matchesSearch = searchTerm ? 
        (sale.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sale.invoiceNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sale.customerPhone?.includes(searchTerm)) : true
      
      const matchesTab = activeTab === 'all' ? true : 
        activeTab === 'completed' ? isSaleCompleted(sale) :
        activeTab === 'partial' ? isSalePartial(sale) : true

      return matchesSearch && matchesTab
    })
  }, [historyData.sales, searchTerm, activeTab])

  const unreadNotifications = useMemo(() => {
    return (historyData.notifications || []).filter(n => !n.is_read).length
  }, [historyData.notifications])

  const stats = useMemo(() => {
    const salesArray = historyData.sales || []
    return {
      totalSales: salesArray.length,
      totalAmount: salesArray.reduce((sum, sale) => sum + (parseFloat(sale.totalAmount) || 0), 0),
      pendingAmount: salesArray.reduce((sum, sale) => sum + (parseFloat(sale.dueAmount) || 0), 0),
      stockRequests: (historyData.stock_requests || []).length
    }
  }, [historyData.sales, historyData.stock_requests])

  const tabs = [
    { id: 'all', label: 'All Sales', count: (historyData.sales || []).length },
    { id: 'completed', label: 'Completed', count: (historyData.sales || []).filter(isSaleCompleted).length },
    { id: 'partial', label: 'Partial Payments', count: (historyData.sales || []).filter(isSalePartial).length }
  ]

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">History & Activity</h1>
            <p className="text-gray-600 mt-1">Track your sales, notifications, and stock requests</p>
          </div>
          <button
            onClick={getHistory}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <RefreshCw size={18} />
            Refresh
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Sales</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{stats.totalSales}</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg">
                <Receipt className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Amount</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">
                 {currency} {stats.totalAmount}
                </p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending Amount</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">
                 {currency} {stats.pendingAmount}
                </p>
              </div>
              <div className="p-3 bg-yellow-50 rounded-lg">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Notifications</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{unreadNotifications} unread</p>
              </div>
              <div className="p-3 bg-purple-50 rounded-lg">
                <Bell className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Tabs */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sales History */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              {/* Table Header */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-gray-900">Sales History</h2>
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search sales..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                      <Filter size={20} />
                    </button>
                  </div>
                </div>

                {/* Tabs */}
                <div className="flex space-x-4 border-b">
                  {tabs.map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        "px-4 py-2 text-sm font-medium border-b-2 transition-colors",
                        activeTab === tab.id
                          ? "border-blue-600 text-blue-600"
                          : "border-transparent text-gray-500 hover:text-gray-700"
                      )}
                    >
                      {tab.label}
                      <span className="ml-2 px-2 py-1 text-xs bg-gray-100 rounded-full">
                        {tab.count}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Sales Table */}
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="font-semibold">Invoice</TableHead>
                      <TableHead className="font-semibold">Customer</TableHead>
                      <TableHead className="font-semibold">Amount</TableHead>
                      <TableHead className="font-semibold">Payment</TableHead>
                      <TableHead className="font-semibold">Date</TableHead>
                      <TableHead className="font-semibold">Status</TableHead>
                      <TableHead className="font-semibold">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSales.map((sale) => (
                      <TableRow key={sale.id} className="hover:bg-gray-50">
                        <TableCell>
                          <div className="font-medium text-blue-600">
                            {sale.invoiceNumber}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{sale.customerName}</div>
                            <div className="text-sm text-gray-500">{sale.customerPhone}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-bold">{currency} {parseFloat(sale.totalAmount) || 0}</div>
                          <div className="text-sm text-gray-500">
                            Paid:{currency} {parseFloat(sale.paidAmount) || 0}
                          </div>
                          {parseFloat(sale.dueAmount) > 0 && (
                            <div className="text-sm text-red-500">
                              Due:{currency} {parseFloat(sale.dueAmount) || 0}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {sale.paymentMethod === 'CARD' ? (
                              <CreditCard className="h-4 w-4 text-gray-400" />
                            ) : sale.paymentMethod === 'BANK_TRANSFER' ? (
                              <Building className="h-4 w-4 text-gray-400" />
                            ) : sale.paymentMethod === 'MOBILE_MONEY' ? (
                              <Smartphone className="h-4 w-4 text-gray-400" />
                            ) : (
                              <Wallet className="h-4 w-4 text-gray-400" />
                            )}
                            <span className="text-sm capitalize">
                              {sale.paymentMethod?.toLowerCase().replace(/_/g, ' ') || '-'}
                            </span>
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            Option: {sale.paymentOption || '-'}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {sale.createdAt ? format(new Date(sale.createdAt), 'MMM dd, yyyy') : '-'}
                          </div>
                          <div className="text-xs text-gray-500">
                            {sale.createdAt ? format(new Date(sale.createdAt), 'HH:mm') : '-'}
                          </div>
                        </TableCell>
                        <TableCell>
                          <StatusBadge 
                            status={isSaleCompleted(sale) ? 'APPROVED' : sale.status} 
                            type="sale" 
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <button className="p-2 hover:bg-gray-100 rounded-lg">
                              <Eye size={18} />
                            </button>
                            <button className="p-2 hover:bg-gray-100 rounded-lg">
                              <Download size={18} />
                            </button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {filteredSales.length === 0 && (
                <div className="text-center py-12">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto" />
                  <p className="mt-4 text-gray-500">No sales found</p>
                </div>
              )}
            </div>

            {/* Stock Requests */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 mt-6">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900">Stock Requests</h2>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {(historyData.stock_requests || []).length > 0 ? (
                    historyData.stock_requests.map((request) => (
                      <div key={request.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                        <div className="flex items-center gap-4">
                          <div className="p-3 bg-blue-50 rounded-lg">
                            <Package className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <div className="font-medium">Stock Replenishment</div>
                            <div className="text-sm text-gray-500">
                              {request.notes?.split('.')[0] || 'No description'}
                            </div>
                            <div className="text-xs text-gray-400 mt-1">
                              {request.createdAt ? format(new Date(request.createdAt), 'MMM dd, yyyy HH:mm') : '-'}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <div className="font-bold">{currency} {parseFloat(request.total_amount) || 0}</div>
                            <div className="text-sm text-gray-500">Qty: {request.quantity || 0}</div>
                          </div>
                          <StatusBadge status={request.status} type="stock" />
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <Package className="h-8 w-8 text-gray-300 mx-auto" />
                      <p className="mt-2 text-gray-500">No stock requests</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Notifications Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 sticky top-6">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-900">Notifications</h2>
                  {unreadNotifications > 0 && (
                    <span className="px-3 py-1 bg-red-100 text-red-800 text-sm font-medium rounded-full">
                      {unreadNotifications} new
                    </span>
                  )}
                </div>
              </div>
              <div className="p-6 space-y-4 max-h-[600px] overflow-y-auto">
                {(historyData.notifications || []).length > 0 ? (
                  historyData.notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={cn(
                        "p-4 border rounded-lg transition-colors",
                        notification.is_read
                          ? "border-gray-200 bg-white"
                          : "border-blue-200 bg-blue-50"
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <NotificationIcon type={notification.type} isRead={notification.is_read} />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium text-gray-900">{notification.title}</h4>
                            <span className="text-xs text-gray-500">
                              {notification.createdAt ? format(new Date(notification.createdAt), 'HH:mm') : '-'}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                          <div className="mt-2">
                            <span className="inline-block px-2 py-1 text-xs bg-gray-100 rounded">
                              {notification.type?.replace(/_/g, ' ') || 'General'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <Bell className="h-8 w-8 text-gray-300 mx-auto" />
                    <p className="mt-2 text-gray-500">No notifications</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default History
