import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import { useCurrency } from '../../hooks/useCurrency';

export const SalesTable = ({ sales }) => {
  const { formatCurrency } = useCurrency();
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Date</TableHead>
          <TableHead>Medicine</TableHead>
          <TableHead>Quantity</TableHead>
          <TableHead>Total</TableHead>
          <TableHead>Customer</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sales?.length === 0 ? (
          <TableRow>
            <TableCell colSpan={5} className="text-center text-muted-foreground">
              No sales found
            </TableCell>
          </TableRow>
        ) : (
          sales?.map((sale) => (
            <TableRow key={sale.id}>
              <TableCell>{new Date(sale.createdAt).toLocaleDateString()}</TableCell>
              <TableCell>{sale.medicineName}</TableCell>
              <TableCell>{sale.quantity}</TableCell>
              <TableCell className="font-semibold">{formatCurrency(sale.total || 0)}</TableCell>
              <TableCell>{sale.customerName || 'N/A'}</TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
};
