import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './dialog';
import { Button } from './button';
import { Input } from './input';
import { Label } from './label';
import { RadioGroup, RadioGroupItem } from './radio-group';
import { Textarea } from './textarea';
import { Calendar, Clock, ShoppingCart } from 'lucide-react';
import { useCurrency } from '../../hooks/useCurrency';

export const PaymentApprovalModal = ({ isOpen, onClose, payment, onApprove }) => {
  const { formatCurrency } = useCurrency();
  const [paymentType, setPaymentType] = useState('IMMEDIATE');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState({});

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      resetForm();
    }
  }, [isOpen]);

  const validateForm = () => {
    const newErrors = {};
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleApprove = () => {
    if (!validateForm()) {
      return;
    }

    const approvalData = {
      payment_type: paymentType,
      notes: notes.trim()
    };
    onApprove(payment.id, approvalData);
    onClose();
  };

  const resetForm = () => {
    setPaymentType('IMMEDIATE');
    setNotes('');
    setErrors({});
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Approve Payment Request</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Payment Summary */}
          <div className="bg-gray-50 p-3 rounded-lg">
            <h4 className="font-medium text-gray-900">{payment?.medicine}</h4>
            <div className="mt-1 space-y-1">
              <p className="text-sm text-gray-600">Requested by: {payment?.requestedBy}</p>
              <p className="text-sm text-gray-600">Amount: {formatCurrency(payment?.totalAmount || 0)}</p>
              <p className="text-sm text-gray-600">Date: {new Date(payment?.requestDate).toLocaleDateString()}</p>
            </div>
          </div>

          {/* Payment Terms */}
          <div className="space-y-2">
            <Label className="text-base font-medium">Payment Terms</Label>
            <RadioGroup 
              value={paymentType} 
              onValueChange={setPaymentType}
            >
              <RadioGroupItem value="IMMEDIATE" id="immediate">
                <Label htmlFor="immediate" className="flex items-center cursor-pointer ml-2">
                  <Calendar className="h-4 w-4 mr-2" />
                  <div>
                    <div className="font-medium">Immediate Payment</div>
                    <div className="text-xs text-gray-500">Payment due immediately</div>
                  </div>
                </Label>
              </RadioGroupItem>
              
              <RadioGroupItem value="AFTER_3_DAYS" id="after-3">
                <Label htmlFor="after-3" className="flex items-center cursor-pointer ml-2">
                  <Clock className="h-4 w-4 mr-2" />
                  <div>
                    <div className="font-medium">After 3 Days</div>
                    <div className="text-xs text-gray-500">Payment due in 3 days</div>
                  </div>
                </Label>
              </RadioGroupItem>
              
              <RadioGroupItem value="AFTER_7_DAYS" id="after-7">
                <Label htmlFor="after-7" className="flex items-center cursor-pointer ml-2">
                  <Clock className="h-4 w-4 mr-2" />
                  <div>
                    <div className="font-medium">After 7 Days</div>
                    <div className="text-xs text-gray-500">Payment due in 1 week</div>
                  </div>
                </Label>
              </RadioGroupItem>
              
              <RadioGroupItem value="AFTER_14_DAYS" id="after-14">
                <Label htmlFor="after-14" className="flex items-center cursor-pointer ml-2">
                  <Clock className="h-4 w-4 mr-2" />
                  <div>
                    <div className="font-medium">After 14 Days</div>
                    <div className="text-xs text-gray-500">Payment due in 2 weeks</div>
                  </div>
                </Label>
              </RadioGroupItem>
              
              <RadioGroupItem value="AFTER_20_DAYS" id="after-20">
                <Label htmlFor="after-20" className="flex items-center cursor-pointer ml-2">
                  <Clock className="h-4 w-4 mr-2" />
                  <div>
                    <div className="font-medium">After 20 Days</div>
                    <div className="text-xs text-gray-500">Payment due in 20 days</div>
                  </div>
                </Label>
              </RadioGroupItem>
              
              <RadioGroupItem value="AFTER_SALE" id="after-sale">
                <Label htmlFor="after-sale" className="flex items-center cursor-pointer ml-2">
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  <div>
                    <div className="font-medium">After Sale</div>
                    <div className="text-xs text-gray-500">Payment after medicine is sold</div>
                  </div>
                </Label>
              </RadioGroupItem>
            </RadioGroup>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes" className="text-sm font-medium">Approval Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any notes about this approval..."
              rows={3}
              className="resize-none"
            />
            <p className="text-xs text-gray-500">
              These notes will be visible to the cashier and in the payment history.
            </p>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-2 pt-4 border-t">
            <Button 
              type="button"
              variant="outline" 
              onClick={handleClose}
              className="min-w-[80px]"
            >
              Cancel
            </Button>
            <Button 
              type="button"
              onClick={handleApprove}
              className="min-w-[120px]"
            >
              Approve Payment
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};