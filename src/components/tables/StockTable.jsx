import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import { Button } from '../ui/Button';
import { Edit, Trash2 } from 'lucide-react';
import { useCurrency } from '../../hooks/useCurrency';

export const StockTable = ({ medicines, onEdit, onDelete, showActions = true }) => {
  const { formatCurrency } = useCurrency();
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Quantity</TableHead>
          <TableHead>Price</TableHead>
          <TableHead>Expiry Date</TableHead>
          {showActions && <TableHead>Actions</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {medicines?.length === 0 ? (
          <TableRow>
            <TableCell colSpan={showActions ? 6 : 5} className="text-center text-muted-foreground">
              No medicines found
            </TableCell>
          </TableRow>
        ) : (
          medicines?.map((medicine) => (
            <TableRow key={medicine.id}>
              <TableCell className="font-medium">{medicine.name}</TableCell>
              <TableCell>{medicine.category}</TableCell>
              <TableCell>
                <span className={medicine.quantity < 10 ? 'text-destructive font-semibold' : ''}>
                  {medicine.quantity}
                </span>
              </TableCell>
              <TableCell>{formatCurrency(medicine.selling_price || 0)}</TableCell>
              <TableCell>{new Date(medicine.expiryDate).toLocaleDateString()}</TableCell>
              {showActions && (
                <TableCell>
                  <div className="flex gap-2">
                    <Button size="sm" variant="ghost" onClick={() => onEdit(medicine)}>
                      <Edit size={16} />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => onDelete(medicine.id)}>
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </TableCell>
              )}
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
};
