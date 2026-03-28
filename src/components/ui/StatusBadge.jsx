import { Badge } from '../ui/badge';
import { getRetailRequestStatusMeta } from '../../utils/retailRequestWorkflow';

const statusConfig = {
  PENDING: { variant: 'warning', label: 'Pending' },
  APPROVED: { variant: 'success', label: 'Approved' },
  REJECTED: { variant: 'destructive', label: 'Rejected' },
  PAID: { variant: 'success', label: 'Paid' },
  OVERDUE: { variant: 'destructive', label: 'Overdue' },
  COMPLETED: { variant: 'success', label: 'Completed' },
  IN_PROGRESS: { variant: 'default', label: 'In Progress' },
  CANCELLED: { variant: 'secondary', label: 'Cancelled' },
  OWNER_APPROVED: getRetailRequestStatusMeta('OWNER_APPROVED'),
  STOCK_CONFIRMED: getRetailRequestStatusMeta('STOCK_CONFIRMED'),
  PHARMACIST_APPROVED: getRetailRequestStatusMeta('PHARMACIST_APPROVED'),
  AWAITING_PAYMENT: getRetailRequestStatusMeta('AWAITING_PAYMENT'),
  PAID_PENDING_CONFIRMATION: getRetailRequestStatusMeta('PAID_PENDING_CONFIRMATION'),
  PAYMENT_CONFIRMED: getRetailRequestStatusMeta('PAYMENT_CONFIRMED'),
  READY_FOR_DELIVERY: getRetailRequestStatusMeta('READY_FOR_DELIVERY'),
  DELIVERED: getRetailRequestStatusMeta('DELIVERED'),
};

export const StatusBadge = ({ status }) => {
  const config = statusConfig[status] || { variant: 'secondary', label: status };
  
  return (
    <Badge variant={config.variant}>
      {config.label}
    </Badge>
  );
};
