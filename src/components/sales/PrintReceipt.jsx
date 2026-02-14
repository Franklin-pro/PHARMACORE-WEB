import { useEffect, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { useCurrency } from '../../hooks/useCurrency';
import { formatDateTime } from '../../utils/dateFormat';
import { Printer, X } from 'lucide-react';

export const PrintReceipt = ({ sale, open, onClose }) => {
  const { formatCurrency } = useCurrency();
  const receiptRef = useRef();

  useEffect(() => {
    if (open && receiptRef.current) {
      // Auto print when modal opens
      const printContent = receiptRef.current.innerHTML;
      const printWindow = window.open('', '_blank');
      printWindow.document.write(`
        <html>
          <head>
            <title>Receipt - ${sale.invoice_number || sale.id}</title>
            <style>
              body { font-family: monospace; padding: 20px; max-width: 300px; margin: 0 auto; }
              .header { text-align: center; margin-bottom: 20px; }
              .items { width: 100%; margin: 20px 0; }
              .items td { padding: 5px 0; }
              .total { border-top: 1px dashed #000; padding-top: 10px; margin-top: 10px; }
              .text-right { text-align: right; }
              .footer { text-align: center; margin-top: 30px; font-size: 12px; }
            </style>
          </head>
          <body>
            ${printContent}
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
      printWindow.close();
    }
  }, [open, sale]);

  if (!sale) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex justify-between items-center">
            <span>Print Receipt</span>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>

        <div ref={receiptRef} className="font-mono text-sm p-4">
          {/* Store Header */}
          <div className="header text-center mb-4">
            <h2 className="font-bold text-lg">Pharmacy Name</h2>
            <p>123 Main Street, City</p>
            <p>Tel: (123) 456-7890</p>
          </div>

          {/* Receipt Info */}
          <div className="mb-4">
            <p>Receipt No: {sale.invoice_number || sale.id}</p>
            <p>Date: {formatDateTime(sale.created_at)}</p>
            <p>Cashier: {sale.Cashier?.name || 'Unknown'}</p>
            <p>Customer: {sale.customer_name || 'Walk-in Customer'}</p>
          </div>

          {/* Items */}
          <table className="items w-full mb-4">
            <thead>
              <tr className="border-b">
                <th className="text-left">Item</th>
                <th className="text-right">Qty</th>
                <th className="text-right">Price</th>
                <th className="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {sale.SaleItems?.map((item, index) => (
                <tr key={index}>
                  <td>{item.product_name}</td>
                  <td className="text-right">{item.quantity}</td>
                  <td className="text-right">{formatCurrency(item.price)}</td>
                  <td className="text-right">
                    {formatCurrency(item.price * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals */}
          <div className="total">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>{formatCurrency(sale.total_amount)}</span>
            </div>
            {sale.discount_amount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount:</span>
                <span>-{formatCurrency(sale.discount_amount)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-base">
              <span>TOTAL:</span>
              <span>{formatCurrency(sale.final_amount || sale.total_amount)}</span>
            </div>
          </div>

          {/* Payment Info */}
          <div className="mt-4">
            <p>Payment Method: {sale.payment_method || 'CASH'}</p>
            {sale.payment_status && <p>Status: {sale.payment_status}</p>}
          </div>

          {/* Footer */}
          <div className="footer mt-6 text-center text-xs">
            <p>Thank you for your purchase!</p>
            <p>This serves as your official receipt</p>
          </div>
        </div>

        <div className="flex justify-end">
          <Button onClick={() => window.print()}>
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};