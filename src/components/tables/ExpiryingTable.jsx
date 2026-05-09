import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Skeleton } from '../../components/ui/skeleton';
import { EmptyState } from '../../components/ui/empty-state';
import { AlertCircle, Calendar, Search } from 'lucide-react';
import { toast } from 'sonner';
import { format, isValid } from 'date-fns';
import { storekeeperService } from '../../services/storekeeper.service';

export const ExpiryPage = () => {
  const [expiringMedicines, setExpiringMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadExpiringMedicines();
  }, [days]);

  const loadExpiringMedicines = async () => {
    try {
      setLoading(true);
      const data = await storekeeperService.getExpiryAlerts();
      setExpiringMedicines(Array.isArray(data?.results) ? data.results : []);
    } catch (error) {
      console.error('Failed to load expiring medicines:', error);
      toast.error('Failed to load expiry alerts');
    } finally {
      setLoading(false);
    }
  };

  const parseExpiryDate = (dateValue) => {
    if (!dateValue) return null;
    const date = new Date(dateValue);
    return isValid(date) ? date : null;
  };

  const getDaysUntilExpiry = (expiryDate) => {
    const expiry = parseExpiryDate(expiryDate);
    if (!expiry) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    expiry.setHours(0, 0, 0, 0);

    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getExpiryStatus = (daysLeft) => {
    if (daysLeft === null) {
      return { label: 'Invalid', daysText: 'N/A', color: 'text-gray-600 bg-gray-50' };
    }
    if (daysLeft < 0) {
      const daysExpired = Math.abs(daysLeft);
      return {
        label: 'Expired',
        daysText: `Expired ${daysExpired} day${daysExpired === 1 ? '' : 's'} ago`,
        color: 'text-red-600 bg-red-50'
      };
    }
    if (daysLeft <= 7) {
      return {
        label: 'Critical',
        daysText: `${daysLeft} day${daysLeft === 1 ? '' : 's'}`,
        color: 'text-red-600 bg-red-50'
      };
    }
    if (daysLeft <= 30) {
      return {
        label: 'Expiring Soon',
        daysText: `${daysLeft} day${daysLeft === 1 ? '' : 's'}`,
        color: 'text-yellow-700 bg-yellow-50'
      };
    }
    return {
      label: 'Normal',
      daysText: `${daysLeft} day${daysLeft === 1 ? '' : 's'}`,
      color: 'text-blue-600 bg-blue-50'
    };
  };

  const formatStatusText = (status) => {
    if (!status) return '';
    return status
      .toLowerCase()
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const filteredMedicines = expiringMedicines.filter(item => {
    const query = searchTerm.toLowerCase();
    const daysLeft = getDaysUntilExpiry(item.expiryDate);
    const matchesSearch =
      item.medicineName?.toLowerCase().includes(query) ||
      item.batch_number?.toLowerCase().includes(query) ||
      item.supplier_name?.toLowerCase().includes(query) ||
      item.status?.toLowerCase().includes(query);

    return matchesSearch && daysLeft !== null && daysLeft <= days;
  });

  const criticalCount = filteredMedicines.filter(item => {
    const days = getDaysUntilExpiry(item.expiryDate);
    return days !== null && days >= 0 && days <= 7;
  }).length;

  const formatExpiryDate = (dateValue) => {
    const date = parseExpiryDate(dateValue);
    return date ? format(date, 'MMM dd, yyyy') : 'Invalid Date';
  };

  return (
      <div className="space-y-6">

        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <CardTitle>Expiring Soon</CardTitle>
              <div className="flex gap-4 w-full md:w-auto">
                <div className="flex items-center gap-2">
                  <Label>Days:</Label>
                  <Input
                    type="number"
                    value={days}
                    onChange={(e) => setDays(parseInt(e.target.value) || 30)}
                    min="1"
                  />
                </div>
                <div className="relative flex-1 md:w-64">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8"
                  />
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : filteredMedicines.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="No expiring medicines"
                description={
                  searchTerm
                    ? 'No expiry alerts match your search.'
                    : `No medicines expiring within ${days} days.`
                }
              />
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
                  {filteredMedicines.slice(0, 4).map((item) => {
                    const daysLeft = getDaysUntilExpiry(item.expiryDate);
                    const status = getExpiryStatus(daysLeft);
                    return (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.medicineName || 'N/A'}</TableCell>
                        <TableCell>{item.batch_number || 'N/A'}</TableCell>
                        <TableCell>{item.quantity ?? 0}</TableCell>
                        <TableCell>{formatExpiryDate(item.expiryDate)}</TableCell>
                        <TableCell>
                          <span className={`font-medium ${status.color.split(' ')[0]}`}>
                            {status.daysText}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.color}`}>
                            {formatStatusText(item.status) || status.label}
                          </span>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {criticalCount > 0 && (
          <Card className="border-red-200 bg-red-50">
            <CardHeader>
              <CardTitle className="text-red-600 flex items-center gap-2">
                <AlertCircle className="h-5 w-5" />
                Critical Alert
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-red-600">
                You have {criticalCount} batch{criticalCount !== 1 ? 'es' : ''} expiring within 7 days. 
                Please take immediate action to prevent stock loss.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
  );
};
