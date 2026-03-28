export const RETAIL_REQUEST_STATUSES = [
  'PENDING',
  'OWNER_APPROVED',
  'STOCK_CONFIRMED',
  'PHARMACIST_APPROVED',
  'AWAITING_PAYMENT',
  'PAID_PENDING_CONFIRMATION',
  'PAYMENT_CONFIRMED',
  'READY_FOR_DELIVERY',
  'DELIVERED',
  'COMPLETED',
  'REJECTED'
];

const STATUS_META = {
  PENDING: { variant: 'warning', label: 'Pending' },
  OWNER_APPROVED: { variant: 'default', label: 'Owner Approved' },
  STOCK_CONFIRMED: { variant: 'default', label: 'Stock Confirmed' },
  PHARMACIST_APPROVED: { variant: 'default', label: 'Pharmacist Approved' },
  AWAITING_PAYMENT: { variant: 'warning', label: 'Awaiting Payment' },
  PAID_PENDING_CONFIRMATION: { variant: 'secondary', label: 'Paid Pending Confirmation' },
  PAYMENT_CONFIRMED: { variant: 'success', label: 'Payment Confirmed' },
  READY_FOR_DELIVERY: { variant: 'default', label: 'Ready for Delivery' },
  DELIVERED: { variant: 'success', label: 'Delivered' },
  COMPLETED: { variant: 'success', label: 'Completed' },
  REJECTED: { variant: 'destructive', label: 'Rejected' }
};

const ROLE_STAGE_ACTIONS = {
  OWNER: {
    PENDING: {
      approveLabel: 'Approve Order',
      rejectLabel: 'Reject Order'
    }
  },
  STORE_KEEPER: {
    OWNER_APPROVED: {
      approveLabel: 'Confirm Stock'
    },
    PAYMENT_CONFIRMED: {
      approveLabel: 'Prepare Order'
    }
  },
  PHARMACIST: {
    STOCK_CONFIRMED: {
      approveLabel: 'Approve Medicine',
      rejectLabel: 'Reject as Unsafe'
    }
  },
  ACCOUNTANT: {
    PAID_PENDING_CONFIRMATION: {
      approveLabel: 'Confirm Payment'
    }
  },
  RETAIL: {
    AWAITING_PAYMENT: {
      approveLabel: 'Pay Order'
    },
    READY_FOR_DELIVERY: {
      approveLabel: 'Confirm Received'
    }
  }
};

export const normalizeRetailRequestStatus = (status) =>
  String(status || 'PENDING').toUpperCase();

export const getRetailRequestStatusMeta = (status) => {
  const normalized = normalizeRetailRequestStatus(status);
  return STATUS_META[normalized] || { variant: 'secondary', label: normalized.replace(/_/g, ' ') };
};

export const getRetailRequestActions = (role, status) => {
  const normalizedRole = String(role || '').toUpperCase();
  const normalizedStatus = normalizeRetailRequestStatus(status);
  return ROLE_STAGE_ACTIONS[normalizedRole]?.[normalizedStatus] || null;
};
