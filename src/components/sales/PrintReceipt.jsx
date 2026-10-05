import { useEffect, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { useCurrency } from '../../hooks/useCurrency';
import { useAuth } from '../../hooks/useAuth';
import { formatDateTime } from '../../utils/dateFormat';
import { Printer, X } from 'lucide-react';

const getSaleStaffName = (sale = {}) => (
  sale.cashier?.name ||
  sale.Cashier?.name ||
  sale.accountant?.name ||
  sale.Accountant?.name ||
  sale.accountantName ||
  sale.accountant_name ||
  sale.approvedBy?.name ||
  sale.approved_by?.name ||
  sale.createdBy?.name ||
  sale.created_by?.name ||
  'Unknown'
);

export const PrintReceipt = ({ sale, open, onClose, pharmacyInfo }) => {
  const { formatCurrency } = useCurrency();
  const { currentTenantName, user } = useAuth();
  const receiptRef = useRef();
  const receiptPharmacy = {
    name: pharmacyInfo?.name || user?.tenant_name || user?.pharmacy_name || currentTenantName || 'Pharmacy',
    address: pharmacyInfo?.address || user?.address || user?.pharmacy_address || '',
    phone: pharmacyInfo?.phone || user?.phone || user?.phone_number || user?.tenant_phone || '',
  };
  const invoiceNumber = sale?.invoiceNumber || sale?.invoice_number || sale?.id;
  const createdAt = sale?.createdAt || sale?.created_at;
  const staffName = getSaleStaffName(sale);
  const customerName = sale?.customerName || sale?.customer_name || 'Walk-in Customer';
  const paymentMethod = sale?.paymentMethod || sale?.payment_method || 'CASH';
  const paymentOption = sale?.paymentOption || sale?.payment_option;
  const paidAmount = Number(sale?.paidAmount || sale?.paid_amount || 0);
  const totalAmount = Number(sale?.totalAmount || sale?.total_amount || 0);
  const finalAmount = Number(sale?.finalAmount || sale?.final_amount || totalAmount);
  const discountAmount = Number(sale?.discountAmount || sale?.discount_amount || 0);
  const dueAmount = Math.max(finalAmount - paidAmount, 0);
  const saleItems = sale?.saleItems || sale?.SaleItems || [];

  useEffect(() => {
    if (open && receiptRef.current) {
      // Auto print when modal opens
      const printContent = receiptRef.current.innerHTML;
      const printWindow = window.open('', '_blank');
      printWindow.document.write(`
        <html>
          <head>
            <title>Receipt - ${invoiceNumber}</title>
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
  }, [open, sale, invoiceNumber]);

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
            <h2 className="font-bold text-lg">{receiptPharmacy.name}</h2>
            {receiptPharmacy.address && <p>{receiptPharmacy.address}</p>}
            {receiptPharmacy.phone && <p>Tel: {receiptPharmacy.phone}</p>}
          </div>

          {/* Receipt Info */}
          <div className="mb-4">
            <p>Receipt No: {invoiceNumber}</p>
            <p>Date: {formatDateTime(createdAt)}</p>
            <p>Cashier: {staffName}</p>
            <p>Customer: {customerName}</p>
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
              {saleItems.map((item, index) => {
                const quantity = Number(item.quantity || 0);
                const unitPrice = Number(item.unitPrice || item.unit_price || item.price || 0);
                const itemTotal = Number(item.subtotal || item.total || unitPrice * quantity);
                const itemName = item.medicineBrandName || item.medicine_brand_name || item.product_name || item.brand_name || 'Item';

                return (
                  <tr key={item.id || index}>
                    <td>{itemName}</td>
                    <td className="text-right">{quantity}</td>
                    <td className="text-right">{formatCurrency(unitPrice)}</td>
                    <td className="text-right">{formatCurrency(itemTotal)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Totals */}
          <div className="total">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>{formatCurrency(totalAmount)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount:</span>
                <span>-{formatCurrency(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-base">
              <span>TOTAL:</span>
              <span>{formatCurrency(finalAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span>Paid:</span>
              <span>{formatCurrency(paidAmount)}</span>
            </div>
            {dueAmount > 0 && (
              <div className="flex justify-between">
                <span>Due:</span>
                <span>{formatCurrency(dueAmount)}</span>
              </div>
            )}
          </div>

          {/* Payment Info */}
          <div className="mt-4">
            <p>Payment Method: {paymentMethod}</p>
            {paymentOption && <p>Payment Option: {paymentOption}</p>}
            {(sale.payment_status || sale.status) && <p>Status: {sale.payment_status || sale.status}</p>}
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
