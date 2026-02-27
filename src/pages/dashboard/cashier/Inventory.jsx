import React, { useEffect, useState } from 'react'
import { DashboardLayout } from '../../../components/layout/DashboardLayout'
import { cashierService } from '../../../services/cashier.service';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../../components/ui/dialog';
import { Label } from '../../../components/ui/label';
import { Skeleton } from '../../../components/ui/skeleton';

import { Package, AlertCircle, Search, Eye, Calendar, DollarSign, Hash, Building, Phone, MapPin, Mail, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency } from '../../../utils/currency';
import { format } from 'date-fns';

function CashierInventoryPage() {
    const [inventory, setInventory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedMedicine, setSelectedMedicine] = useState(null);
    const [detailDialogOpen, setDetailDialogOpen] = useState(false);

    const loadInventory = async () => {
        try {
            setLoading(true);
            const response = await cashierService.getInventory();
            console.log('API Response:', response); // Debug log
            
            // Handle the response structure
            const inventoryData = response.results || response.data || [];
            setInventory(inventoryData);
        } catch (error) {
            console.error('Failed to load inventory:', error);
            toast.error('Failed to load inventory');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadInventory();
    }, []);

    const handleViewDetails = (medicine) => {
        setSelectedMedicine(medicine);
        setDetailDialogOpen(true);
    };

    const filteredInventory = inventory.filter(item =>
        item.brandName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.genericName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.manufacturer?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const calculateTotalQuantity = (medicine) => {
        // Check if batches exist and is an array
        if (medicine.batches && Array.isArray(medicine.batches)) {
            return medicine.batches.reduce((sum, batch) => sum + (batch.quantity || 0), 0);
        }
        // Fallback to totalStock if batches don't exist
        return medicine.totalStock || 0;
    };

    const calculateTotalValue = (medicine) => {
        if (medicine.batches && Array.isArray(medicine.batches)) {
            return medicine.batches.reduce((sum, batch) => {
                return sum + (parseFloat(batch.selling_price || 0) * (batch.quantity || 0));
            }, 0);
        }
        return (parseFloat(medicine.averagePrice || 0) * (medicine.totalStock || 0));
    };

    const calculateLowStock = (medicine) => {
        const totalQty = calculateTotalQuantity(medicine);
        return totalQty < 10;
    };

    const getExpiringBatches = (medicine) => {
        if (!medicine.batches || !Array.isArray(medicine.batches)) return [];
        
        const today = new Date();
        const threeMonthsFromNow = new Date();
        threeMonthsFromNow.setMonth(today.getMonth() + 3);
        
        return medicine.batches.filter(batch => {
            if (!batch.expiryDate) return false;
            const expiryDate = new Date(batch.expiryDate);
            return expiryDate <= threeMonthsFromNow && expiryDate >= today;
        });
    };

    const getExpiredBatches = (medicine) => {
        if (!medicine.batches || !Array.isArray(medicine.batches)) return [];
        
        const today = new Date();
        
        return medicine.batches.filter(batch => {
            if (!batch.expiryDate) return false;
            const expiryDate = new Date(batch.expiryDate);
            return expiryDate < today;
        });
    };

    // Safe calculations with fallbacks
    const lowStockCount = inventory.filter(calculateLowStock).length;
    const totalItems = inventory.reduce((sum, m) => sum + calculateTotalQuantity(m), 0);
    const totalValue = inventory.reduce((sum, m) => sum + calculateTotalValue(m), 0);
    
    const expiringCount = inventory.reduce((sum, medicine) => {
        return sum + getExpiringBatches(medicine).length;
    }, 0);
    
    const expiredCount = inventory.reduce((sum, medicine) => {
        return sum + getExpiredBatches(medicine).length;
    }, 0);

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold">Inventory</h1>
                        <p className="text-muted-foreground">View and monitor medicine inventory</p>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Total Items</CardTitle>
                            <Package className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{totalItems}</div>
                            <p className="text-xs text-muted-foreground">Units in stock</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
                            <AlertCircle className="h-4 w-4 text-destructive" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-destructive">{lowStockCount}</div>
                            <p className="text-xs text-muted-foreground">Below 10 units</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
                            <Calendar className="h-4 w-4 text-yellow-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-yellow-500">{expiringCount}</div>
                            <p className="text-xs text-muted-foreground">Within 3 months</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatCurrency(totalValue)}</div>
                            <p className="text-xs text-muted-foreground">Inventory worth</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Expired Items Warning */}
                {expiredCount > 0 && (
                    <Card className="border-destructive">
                        <CardContent className="pt-6">
                            <div className="flex items-center gap-2 text-destructive">
                                <AlertCircle className="h-5 w-5" />
                                <p className="font-medium">
                                    Warning: {expiredCount} expired batch{expiredCount > 1 ? 'es' : ''} found. 
                                    Please remove them from inventory.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Inventory Table */}
                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-center">
                            <CardTitle>Medicine Inventory</CardTitle>
                            <div className="relative w-64">
                                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search medicines..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-8"
                                />
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="space-y-2">
                                {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                            </div>
                        ) : filteredInventory.length === 0 ? (
                            <div className="text-center py-12">
                                <FileText className="h-12 w-12 text-gray-400 mx-auto" />
                                <p className="mt-4 text-gray-500">No inventory found</p>
                            </div>
                        ) : (
                            <div className="rounded-md border">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Medicine</TableHead>
                                            <TableHead>Category</TableHead>
                                            <TableHead>Manufacturer</TableHead>
                                            <TableHead>Unit</TableHead>
                                            <TableHead>Stock</TableHead>
                                            <TableHead>Price</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead className="text-right">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredInventory.map((medicine) => {
                                            const totalQty = calculateTotalQuantity(medicine);
                                            const isLowStock = calculateLowStock(medicine);
                                            const expiringBatches = getExpiringBatches(medicine);
                                            const expiredBatches = getExpiredBatches(medicine);
                                            
                                            // Get the selling price from the first batch or use average price
                                            const sellingPrice = medicine.batches?.[0]?.selling_price || medicine.averagePrice;
                                            
                                            let statusBadge = null;
                                            if (expiredBatches.length > 0) {
                                                statusBadge = <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800">Expired</span>;
                                            } else if (expiringBatches.length > 0) {
                                                statusBadge = <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800">Expiring Soon</span>;
                                            } else if (isLowStock) {
                                                statusBadge = <span className="px-2 py-1 text-xs font-medium rounded-full bg-orange-100 text-orange-800">Low Stock</span>;
                                            } else {
                                                statusBadge = <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">In Stock</span>;
                                            }
                                            
                                            return (
                                                <TableRow key={medicine.id}>
                                                    <TableCell>
                                                        <div className="font-medium">{medicine.brandName}</div>
                                                        <div className="text-sm text-muted-foreground">{medicine.genericName}</div>
                                                    </TableCell>
                                                    <TableCell>{medicine.category}</TableCell>
                                                    <TableCell>{medicine.manufacturer}</TableCell>
                                                    <TableCell>{medicine.unit}</TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <span className={
                                                                isLowStock ? 'text-destructive font-bold' : 
                                                                expiredBatches.length > 0 ? 'text-destructive' : 'font-medium'
                                                            }>
                                                                {totalQty}
                                                            </span>
                                                            {medicine.batches && medicine.batches.length > 1 && (
                                                                <span className="text-xs text-muted-foreground">
                                                                    ({medicine.batches.length} batches)
                                                                </span>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        {sellingPrice ? formatCurrency(parseFloat(sellingPrice)) : '-'}
                                                    </TableCell>
                                                    <TableCell>
                                                        {statusBadge}
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <Button 
                                                            variant="ghost" 
                                                            size="icon" 
                                                            onClick={() => handleViewDetails(medicine)}
                                                            title="View Details"
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Details Dialog */}
                <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
                    <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>Medicine Details</DialogTitle>
                        </DialogHeader>
                        {selectedMedicine && (
                            <div className="space-y-6">
                                {/* Basic Information */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label className="text-muted-foreground">Brand Name</Label>
                                        <p className="font-medium">{selectedMedicine.brandName}</p>
                                    </div>
                                    <div>
                                        <Label className="text-muted-foreground">Generic Name</Label>
                                        <p className="font-medium">{selectedMedicine.genericName || '-'}</p>
                                    </div>
                                    <div>
                                        <Label className="text-muted-foreground">Category</Label>
                                        <p>{selectedMedicine.category}</p>
                                    </div>
                                    <div>
                                        <Label className="text-muted-foreground">Manufacturer</Label>
                                        <p>{selectedMedicine.manufacturer || '-'}</p>
                                    </div>
                                    <div>
                                        <Label className="text-muted-foreground">Unit</Label>
                                        <p>{selectedMedicine.unit}</p>
                                    </div>
                                    <div>
                                        <Label className="text-muted-foreground">Total Quantity</Label>
                                        <p className="font-bold">{calculateTotalQuantity(selectedMedicine)}</p>
                                    </div>
                                </div>

                                {/* Description */}
                                {selectedMedicine.description && (
                                    <div>
                                        <Label className="text-muted-foreground">Description</Label>
                                        <p className="text-sm">{selectedMedicine.description}</p>
                                    </div>
                                )}

                                {/* Stock Batches */}
                                {selectedMedicine.batches && selectedMedicine.batches.length > 0 && (
                                    <div>
                                        <h3 className="font-medium mb-3">Stock Batches</h3>
                                        <div className="border rounded-md">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        <TableHead>Batch #</TableHead>
                                                        <TableHead>Quantity</TableHead>
                                                        <TableHead>Purchase Price</TableHead>
                                                        <TableHead>Selling Price</TableHead>
                                                        <TableHead>Manufacture Date</TableHead>
                                                        <TableHead>Expiry Date</TableHead>
                                                        <TableHead>Status</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {selectedMedicine.batches.map((batch, index) => {
                                                        const today = new Date();
                                                        const expiryDate = batch.expiryDate ? new Date(batch.expiryDate) : null;
                                                        const isExpired = expiryDate && expiryDate < today;
                                                        const threeMonthsFromNow = new Date();
                                                        threeMonthsFromNow.setMonth(today.getMonth() + 3);
                                                        const isExpiringSoon = expiryDate && expiryDate <= threeMonthsFromNow && expiryDate >= today;
                                                        
                                                        return (
                                                            <TableRow key={index}>
                                                                <TableCell>
                                                                    <div className="flex items-center gap-2">
                                                                        <Hash className="h-4 w-4 text-muted-foreground" />
                                                                        {batch.batch_number}
                                                                    </div>
                                                                </TableCell>
                                                                <TableCell>{batch.quantity}</TableCell>
                                                                <TableCell>{formatCurrency(parseFloat(batch.purchase_price))}</TableCell>
                                                                <TableCell>{formatCurrency(parseFloat(batch.selling_price))}</TableCell>
                                                                <TableCell>
                                                                    {batch.manufactureDate ? format(new Date(batch.manufactureDate), 'PP') : '-'}
                                                                </TableCell>
                                                                <TableCell>
                                                                    {batch.expiryDate ? format(new Date(batch.expiryDate), 'PP') : '-'}
                                                                </TableCell>
                                                                <TableCell>
                                                                    {isExpired ? (
                                                                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800">
                                                                            Expired
                                                                        </span>
                                                                    ) : isExpiringSoon ? (
                                                                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800">
                                                                            Expiring Soon
                                                                        </span>
                                                                    ) : (
                                                                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                                                                            Valid
                                                                        </span>
                                                                    )}
                                                                </TableCell>
                                                            </TableRow>
                                                        );
                                                    })}
                                                </TableBody>
                                            </Table>
                                        </div>
                                    </div>
                                )}

                                {/* Supplier Information */}
                                {selectedMedicine.batches && selectedMedicine.batches.some(b => b.supplier_name) && (
                                    <div>
                                        <h3 className="font-medium mb-3">Supplier Information</h3>
                                        <div className="space-y-3">
                                            {selectedMedicine.batches
                                                .filter(b => b.supplier_name)
                                                .map((batch, index) => (
                                                    <div key={index} className="border rounded-md p-4">
                                                        <div className="grid grid-cols-2 gap-4">
                                                            {batch.supplier_name && (
                                                                <div className="flex items-center gap-2">
                                                                    <Building className="h-4 w-4 text-muted-foreground" />
                                                                    <div>
                                                                        <Label className="text-xs text-muted-foreground">Supplier</Label>
                                                                        <p>{batch.supplier_name}</p>
                                                                    </div>
                                                                </div>
                                                            )}
                                                            {batch.supplier_phone && (
                                                                <div className="flex items-center gap-2">
                                                                    <Phone className="h-4 w-4 text-muted-foreground" />
                                                                    <div>
                                                                        <Label className="text-xs text-muted-foreground">Phone</Label>
                                                                        <p>{batch.supplier_phone}</p>
                                                                    </div>
                                                                </div>
                                                            )}
                                                            {batch.supplier_email && (
                                                                <div className="flex items-center gap-2">
                                                                    <Mail className="h-4 w-4 text-muted-foreground" />
                                                                    <div>
                                                                        <Label className="text-xs text-muted-foreground">Email</Label>
                                                                        <p>{batch.supplier_email}</p>
                                                                    </div>
                                                                </div>
                                                            )}
                                                            {batch.supplier_address && (
                                                                <div className="flex items-center gap-2 col-span-2">
                                                                    <MapPin className="h-4 w-4 text-muted-foreground" />
                                                                    <div>
                                                                        <Label className="text-xs text-muted-foreground">Address</Label>
                                                                        <p>{batch.supplier_address}</p>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </DialogContent>
                </Dialog>
            </div>
        </DashboardLayout>
    );
}

export default CashierInventoryPage;