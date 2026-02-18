import { useEffect, useState, useCallback, useMemo } from 'react';
import React from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { storekeeperService } from '../../../services/storekeeper.service';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { formatCurrency } from '../../../utils/currency';
import { formatDate } from '../../../utils/dateFormat';
import { 
  Eye, 
  CheckCircle, 
  ChevronLeft, 
  ChevronRight, 
  RefreshCw,
  Search,
  X,
  Filter,
  Calendar,
  DollarSign,
  User,
  CreditCard,
  Download
} from 'lucide-react';
import { toast } from 'sonner';
import { ApprovalDialog } from '../../../components/ui/ApprovalDialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../../../components/ui/popover';
import { Badge } from '../../../components/ui/badge';
import { Separator } from '../../../components/ui/separator';

function PendingRequest() {
    const [requests, setRequests] = useState([]);
    const [filteredRequests, setFilteredRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedSale, setSelectedSale] = useState(null);
    const [showApprovalDialog, setShowApprovalDialog] = useState(false);
    
    // Search and filter states
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({
        paymentMethod: 'all',
        paymentOption: 'all',
        dateRange: 'all',
        minAmount: '',
        maxAmount: ''
    });
    const [showFilters, setShowFilters] = useState(false);
    
    // Pagination states
    const [pagination, setPagination] = useState({
        page: 1,
        pageSize: 10,
        totalPages: 1,
        totalItems: 0
    });

    // Load data from API
    const loadRequestData = async (page = 1) => {
        try {
            setLoading(true);
            const data = await storekeeperService.getPendingSales(page, pagination.pageSize);
            
            // Handle different response structures
            const results = data.results || (Array.isArray(data) ? data : []);
            
            // Format the sales data
            const formattedRequests = results.map(sale => ({
                ...sale,
                totalItems: sale.items?.length || 0,
                totalValue: parseFloat(sale.totalAmount) || 0,
                subtotal: parseFloat(sale.subtotal) || 0,
                discountAmount: parseFloat(sale.discountAmount) || 0,
                paidAmount: parseFloat(sale.paidAmount) || 0,
                dueAmount: parseFloat(sale.dueAmount) || 0,
                paymentMethod: sale.paymentMethod || 'N/A',
                paymentOption: sale.paymentOption || 'FULL',
                customerName: sale.customerName || 'Walk-in Customer',
                createdAt: sale.createdAt || new Date().toISOString()
            }));
            
            setRequests(formattedRequests);
            applyFilters(formattedRequests, searchTerm, filters);
            
            // Update pagination info
            setPagination({
                page: data.pagination?.page || page,
                pageSize: data.pagination?.page_size || pagination.pageSize,
                totalPages: data.pagination?.total_pages || 1,
                totalItems: data.pagination?.total_items || results.length
            });
            
        } catch (error) {
            console.error('Error loading requests:', error);
            toast.error('Failed to load pending requests');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRequestData(1);
    }, []);

    // Apply filters and search
    const applyFilters = useCallback((data, search, filterOptions) => {
        let filtered = [...data];

        // Apply search
        if (search) {
            const searchLower = search.toLowerCase();
            filtered = filtered.filter(sale => 
                sale.invoiceNumber?.toLowerCase().includes(searchLower) ||
                sale.customerName?.toLowerCase().includes(searchLower) ||
                sale.customerPhone?.includes(search) ||
                sale.items?.some(item => 
                    item.medicineBrandName?.toLowerCase().includes(searchLower)
                )
            );
        }

        // Apply payment method filter
        if (filterOptions.paymentMethod !== 'all') {
            filtered = filtered.filter(sale => 
                sale.paymentMethod === filterOptions.paymentMethod
            );
        }

        // Apply payment option filter
        if (filterOptions.paymentOption !== 'all') {
            filtered = filtered.filter(sale => 
                sale.paymentOption === filterOptions.paymentOption
            );
        }

        // Apply date range filter
        if (filterOptions.dateRange !== 'all') {
            const now = new Date();
            const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            
            filtered = filtered.filter(sale => {
                const saleDate = new Date(sale.createdAt);
                
                switch(filterOptions.dateRange) {
                    case 'today':
                        return saleDate >= today;
                    case 'week':
                        const weekAgo = new Date(today);
                        weekAgo.setDate(weekAgo.getDate() - 7);
                        return saleDate >= weekAgo;
                    case 'month':
                        const monthAgo = new Date(today);
                        monthAgo.setMonth(monthAgo.getMonth() - 1);
                        return saleDate >= monthAgo;
                    default:
                        return true;
                }
            });
        }

        // Apply amount range filter
        if (filterOptions.minAmount) {
            filtered = filtered.filter(sale => 
                sale.totalValue >= parseFloat(filterOptions.minAmount)
            );
        }
        if (filterOptions.maxAmount) {
            filtered = filtered.filter(sale => 
                sale.totalValue <= parseFloat(filterOptions.maxAmount)
            );
        }

        setFilteredRequests(filtered);
    }, []);

    // Handle search input change
    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchTerm(value);
        applyFilters(requests, value, filters);
    };

    // Clear search
    const clearSearch = () => {
        setSearchTerm('');
        applyFilters(requests, '', filters);
    };

    // Handle filter change
    const handleFilterChange = (key, value) => {
        const newFilters = { ...filters, [key]: value };
        setFilters(newFilters);
        applyFilters(requests, searchTerm, newFilters);
    };

    // Reset all filters
    const resetFilters = () => {
        const defaultFilters = {
            paymentMethod: 'all',
            paymentOption: 'all',
            dateRange: 'all',
            minAmount: '',
            maxAmount: ''
        };
        setFilters(defaultFilters);
        setSearchTerm('');
        applyFilters(requests, '', defaultFilters);
    };

    // Get unique values for filter options
    const paymentMethods = useMemo(() => {
        const methods = new Set(requests.map(r => r.paymentMethod).filter(Boolean));
        return Array.from(methods);
    }, [requests]);

    const paymentOptions = useMemo(() => {
        const options = new Set(requests.map(r => r.paymentOption).filter(Boolean));
        return Array.from(options);
    }, [requests]);

    // Count active filters
    const activeFilterCount = Object.values(filters).filter(v => v !== 'all' && v !== '').length + (searchTerm ? 1 : 0);

    const PaymentOptionBadge = ({ option }) => {
        const variants = {
            FULL: 'bg-green-100 text-green-800',
            PARTIAL: 'bg-amber-100 text-amber-800',
            CREDIT: 'bg-purple-100 text-purple-800'
        };
        
        return (
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${variants[option] || 'bg-gray-100 text-gray-800'}`}>
                {option}
            </span>
        );
    };

    const handleApprove = async (sale, comment) => {
        try {
            await storekeeperService.approveSale(sale.id, { comment });
            toast.success(`Sale #${sale.invoiceNumber} approved successfully`);
            setShowApprovalDialog(false);
            loadRequestData(pagination.page);
        } catch (error) {
            console.error('Approval error:', error);
            toast.error('Failed to approve sale');
        }
    };

    const handleReject = async (sale, comment) => {
        try {
            await storekeeperService.rejectSale(sale.id, { comment });
            toast.success(`Sale #${sale.invoiceNumber} rejected`);
            setShowApprovalDialog(false);
            loadRequestData(pagination.page);
        } catch (error) {
            console.error('Rejection error:', error);
            toast.error('Failed to reject sale');
        }
    };

    const openApprovalDialog = (sale) => {
        setSelectedSale(sale);
        setShowApprovalDialog(true);
    };

    // Pagination handlers
    const goToNextPage = () => {
        if (pagination.page < pagination.totalPages) {
            loadRequestData(pagination.page + 1);
        }
    };

    const goToPrevPage = () => {
        if (pagination.page > 1) {
            loadRequestData(pagination.page - 1);
        }
    };

    const goToPage = (page) => {
        if (page >= 1 && page <= pagination.totalPages) {
            loadRequestData(page);
        }
    };

    // Generate page numbers for pagination
    const getPageNumbers = () => {
        const pages = [];
        const maxVisible = 5;
        const current = pagination.page;
        const total = pagination.totalPages;

        if (total <= maxVisible) {
            for (let i = 1; i <= total; i++) pages.push(i);
        } else {
            if (current <= 3) {
                for (let i = 1; i <= 4; i++) pages.push(i);
                pages.push('...');
                pages.push(total);
            } else if (current >= total - 2) {
                pages.push(1);
                pages.push('...');
                for (let i = total - 3; i <= total; i++) pages.push(i);
            } else {
                pages.push(1);
                pages.push('...');
                for (let i = current - 1; i <= current + 1; i++) pages.push(i);
                pages.push('...');
                pages.push(total);
            }
        }
        return pages;
    };

    // Export filtered data
    const exportData = () => {
        try {
            const dataStr = JSON.stringify(filteredRequests, null, 2);
            const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
            const exportFileDefaultName = `pending-requests-${new Date().toISOString().split('T')[0]}.json`;
            
            const linkElement = document.createElement('a');
            linkElement.setAttribute('href', dataUri);
            linkElement.setAttribute('download', exportFileDefaultName);
            linkElement.click();
            
            toast.success('Data exported successfully');
        } catch (error) {
            toast.error('Failed to export data');
        }
    };

    return (
        <DashboardLayout>
            <div className="space-y-6 p-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold">Pending Sales Requests</h1>
                        <p className="text-muted-foreground mt-1">
                            Review and approve/reject sales transactions
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button 
                            variant="outline" 
                            onClick={exportData}
                            disabled={filteredRequests.length === 0}
                        >
                            <Download className="h-4 w-4 mr-2" />
                            Export
                        </Button>
                        <Button 
                            variant="outline" 
                            onClick={() => loadRequestData(pagination.page)}
                            disabled={loading}
                        >
                            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                            Refresh
                        </Button>
                    </div>
                </div>

                {/* Search and Filter Bar */}
                <Card>
                    <CardContent className="p-4">
                        <div className="space-y-4">
                            {/* Search Row */}
                            <div className="flex gap-2">
                                <div className="relative flex-1">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <Input
                                        placeholder="Search by invoice, customer, phone, or medicine..."
                                        value={searchTerm}
                                        onChange={handleSearchChange}
                                        className="pl-9 pr-9"
                                    />
                                    {searchTerm && (
                                        <button
                                            onClick={clearSearch}
                                            className="absolute right-3 top-1/2 transform -translate-y-1/2"
                                        >
                                            <X className="h-4 w-4 text-gray-400 hover:text-gray-600" />
                                        </button>
                                    )}
                                </div>
                                <Button
                                    variant={showFilters ? "default" : "outline"}
                                    onClick={() => setShowFilters(!showFilters)}
                                    className="relative"
                                >
                                    <Filter className="h-4 w-4 mr-2" />
                                    Filters
                                    {activeFilterCount > 0 && (
                                        <Badge className="ml-2 h-5 w-5 p-0 flex items-center justify-center">
                                            {activeFilterCount}
                                        </Badge>
                                    )}
                                </Button>
                            </div>

                            {/* Filters Panel */}
                            {showFilters && (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t">
                                    {/* Payment Method Filter */}
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium flex items-center gap-2">
                                            <CreditCard className="h-4 w-4" />
                                            Payment Method
                                        </label>
                                        <Select
                                            value={filters.paymentMethod}
                                            onValueChange={(value) => handleFilterChange('paymentMethod', value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="All Methods" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Methods</SelectItem>
                                                {paymentMethods.map(method => (
                                                    <SelectItem key={method} value={method}>
                                                        {method}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    {/* Payment Option Filter */}
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium flex items-center gap-2">
                                            <DollarSign className="h-4 w-4" />
                                            Payment Option
                                        </label>
                                        <Select
                                            value={filters.paymentOption}
                                            onValueChange={(value) => handleFilterChange('paymentOption', value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="All Options" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Options</SelectItem>
                                                {paymentOptions.map(option => (
                                                    <SelectItem key={option} value={option}>
                                                        {option}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    {/* Date Range Filter */}
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium flex items-center gap-2">
                                            <Calendar className="h-4 w-4" />
                                            Date Range
                                        </label>
                                        <Select
                                            value={filters.dateRange}
                                            onValueChange={(value) => handleFilterChange('dateRange', value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="All Time" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Time</SelectItem>
                                                <SelectItem value="today">Today</SelectItem>
                                                <SelectItem value="week">Last 7 Days</SelectItem>
                                                <SelectItem value="month">Last 30 Days</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    {/* Amount Range Filter */}
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium flex items-center gap-2">
                                            <DollarSign className="h-4 w-4" />
                                            Amount Range
                                        </label>
                                        <div className="flex gap-2">
                                            <Input
                                                placeholder="Min"
                                                type="number"
                                                value={filters.minAmount}
                                                onChange={(e) => handleFilterChange('minAmount', e.target.value)}
                                                className="w-full"
                                            />
                                            <Input
                                                placeholder="Max"
                                                type="number"
                                                value={filters.maxAmount}
                                                onChange={(e) => handleFilterChange('maxAmount', e.target.value)}
                                                className="w-full"
                                            />
                                        </div>
                                    </div>

                                    {/* Filter Actions */}
                                    <div className="md:col-span-2 lg:col-span-4 flex justify-end gap-2 pt-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={resetFilters}
                                        >
                                            Reset Filters
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Results Summary */}
                <div className="flex justify-between items-center">
                    <p className="text-sm text-muted-foreground">
                        Showing {filteredRequests.length} of {pagination.totalItems} requests
                        {activeFilterCount > 0 && ' (filtered)'}
                    </p>
                    {activeFilterCount > 0 && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={resetFilters}
                            className="text-red-600 hover:text-red-700"
                        >
                            <X className="h-4 w-4 mr-2" />
                            Clear all filters
                        </Button>
                    )}
                </div>

                {/* Main Content */}
                <Card>
                    <CardHeader className="pb-3">
                        <div className="flex justify-between items-center">
                            <CardTitle>Pending Approvals</CardTitle>
                            <Badge variant="outline" className="ml-2">
                                {filteredRequests.length} pending
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="flex items-center justify-center py-12">
                                <RefreshCw className="h-8 w-8 animate-spin text-gray-400" />
                            </div>
                        ) : filteredRequests.length === 0 ? (
                            <div className="text-center py-12">
                                <CheckCircle className="h-12 w-12 mx-auto text-green-500 mb-4" />
                                <h3 className="text-lg font-medium mb-2">No Results Found</h3>
                                <p className="text-muted-foreground">
                                    {requests.length === 0 
                                        ? "No pending sales require approval at this time."
                                        : "No requests match your search criteria. Try adjusting your filters."}
                                </p>
                                {activeFilterCount > 0 && (
                                    <Button
                                        variant="outline"
                                        className="mt-4"
                                        onClick={resetFilters}
                                    >
                                        Clear Filters
                                    </Button>
                                )}
                            </div>
                        ) : (
                            <>
                                <div className="space-y-4">
                                    {filteredRequests.map((sale) => (
                                        <Card key={sale.id} className="border-l-4 border-l-yellow-400 hover:shadow-md transition-shadow">
                                            <CardContent className="p-6">
                                                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                                                    {/* Left side - Sale Info */}
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-3 mb-3 flex-wrap">
                                                            <h3 className="text-lg font-semibold">
                                                                Invoice #{sale.invoiceNumber}
                                                            </h3>
                                                            <StatusBadge status={sale.status} />
                                                            <PaymentOptionBadge option={sale.paymentOption} />
                                                        </div>
                                                        
                                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                                            <div>
                                                                <p className="text-xs text-muted-foreground uppercase flex items-center gap-1">
                                                                    <User className="h-3 w-3" /> Customer
                                                                </p>
                                                                <p className="font-medium">{sale.customerName}</p>
                                                                {sale.customerPhone && (
                                                                    <p className="text-sm text-gray-600">{sale.customerPhone}</p>
                                                                )}
                                                            </div>
                                                            
                                                            <div>
                                                                <p className="text-xs text-muted-foreground uppercase">Items</p>
                                                                <p className="font-medium">{sale.items?.length || 0} item(s)</p>
                                                                <div className="text-sm space-y-1 mt-1 max-h-24 overflow-y-auto">
                                                                    {sale.items?.map((item, idx) => (
                                                                        <div key={idx} className="flex justify-between text-xs">
                                                                            <span className="truncate max-w-[100px]">
                                                                                {item.medicineBrandName || 'Medicine'}
                                                                            </span>
                                                                            <span className="font-medium">
                                                                                {item.quantity} × {formatCurrency(parseFloat(item.unitPrice || 0))}
                                                                            </span>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                            
                                                            <div>
                                                                <p className="text-xs text-muted-foreground uppercase">Payment</p>
                                                                <p className="font-medium">{sale.paymentMethod}</p>
                                                                <div className="text-sm mt-1">
                                                                    <div className="flex justify-between">
                                                                        <span>Paid:</span>
                                                                        <span className="font-medium text-green-600">
                                                                            {formatCurrency(parseFloat(sale.paidAmount || 0))}
                                                                        </span>
                                                                    </div>
                                                                    <div className="flex justify-between">
                                                                        <span>Due:</span>
                                                                        <span className="font-medium text-amber-600">
                                                                            {formatCurrency(parseFloat(sale.dueAmount || 0))}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            
                                                            <div>
                                                                <p className="text-xs text-muted-foreground uppercase">Total</p>
                                                                <p className="text-xl font-bold text-green-600">
                                                                    {formatCurrency(parseFloat(sale.totalAmount || 0))}
                                                                </p>
                                                                <p className="text-xs text-gray-500 mt-1">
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
                                                    <div className="flex flex-row lg:flex-col gap-2 min-w-[120px]">
                                                        <Button
                                                            onClick={() => openApprovalDialog(sale)}
                                                            className="w-full"
                                                            size="sm"
                                                        >
                                                            <Eye className="h-4 w-4 mr-2" />
                                                            Review
                                                        </Button>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            className="w-full"
                                                            onClick={() => {
                                                                // Navigate to details page or open modal
                                                                console.log('View details for sale:', sale.id);
                                                            }}
                                                        >
                                                            Details
                                                        </Button>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>

                                {/* Pagination */}
                                {pagination.totalPages > 1 && (
                                    <div className="flex items-center justify-between mt-6 pt-4 border-t">
                                        <div className="text-sm text-muted-foreground">
                                            Showing page {pagination.page} of {pagination.totalPages} 
                                            ({pagination.totalItems} total items)
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={goToPrevPage}
                                                disabled={pagination.page === 1}
                                            >
                                                <ChevronLeft className="h-4 w-4" />
                                            </Button>
                                            
                                            {getPageNumbers().map((pageNum, idx) => (
                                                <React.Fragment key={idx}>
                                                    {pageNum === '...' ? (
                                                        <span className="px-2">...</span>
                                                    ) : (
                                                        <Button
                                                            variant={pagination.page === pageNum ? "default" : "outline"}
                                                            size="sm"
                                                            onClick={() => goToPage(pageNum)}
                                                            className="min-w-[32px]"
                                                        >
                                                            {pageNum}
                                                        </Button>
                                                    )}
                                                </React.Fragment>
                                            ))}
                                            
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={goToNextPage}
                                                disabled={pagination.page === pagination.totalPages}
                                            >
                                                <ChevronRight className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </CardContent>
                </Card>

                {/* Approval Dialog */}
                <ApprovalDialog
                    isOpen={showApprovalDialog}
                    onClose={() => setShowApprovalDialog(false)}
                    onApprove={handleApprove}
                    onReject={handleReject}
                    title="Review Sale"
                    description={`Review sale #${selectedSale?.invoiceNumber}`}
                    item={selectedSale}
                />
            </div>
        </DashboardLayout>
    );
}

export default PendingRequest;