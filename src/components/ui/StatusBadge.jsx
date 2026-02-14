import { Badge } from '../ui/badge';

const statusConfig = {
  PENDING: { variant: 'warning', label: 'Pending' },
  APPROVED: { variant: 'success', label: 'Approved' },
  REJECTED: { variant: 'destructive', label: 'Rejected' },
  PAID: { variant: 'success', label: 'Paid' },
  OVERDUE: { variant: 'destructive', label: 'Overdue' },
  COMPLETED: { variant: 'success', label: 'Completed' },
  IN_PROGRESS: { variant: 'default', label: 'In Progress' },
  CANCELLED: { variant: 'secondary', label: 'Cancelled' },
};

export const StatusBadge = ({ status }) => {
  const config = statusConfig[status] || { variant: 'secondary', label: status };
  
  return (
    <Badge variant={config.variant}>
      {config.label}
    </Badge>
  );
};