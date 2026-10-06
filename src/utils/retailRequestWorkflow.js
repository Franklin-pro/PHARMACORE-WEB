export const RETAIL_REQUEST_STATUSES = [
  'PENDING',
  'OWNER_OFFERED',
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
  OWNER_OFFERED: { variant: 'warning', label: 'Owner Offer' },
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
      approveLabel: 'Approve Request',
      approveAction: 'OWNER_APPROVE',
      approveDefaultNote: 'Approved by owner',
      rejectLabel: 'Reject Order',
      rejectAction: 'OWNER_REJECT',
      rejectDefaultNote: 'Rejected by owner',
      notePlaceholder: 'Add approval or rejection note'
    },
    PAYMENT_CONFIRMED: {
      approveLabel: 'Prepare Medicine',
      approveAction: 'OWNER_PREPARE_ORDER',
      approveDefaultNote: 'Order prepared by owner',
      notePlaceholder: 'Preparation note'
    }
  },
  STORE_KEEPER: {
    OWNER_APPROVED: {
      approveLabel: 'Confirm Stock',
      approveAction: 'STOREKEEPER_CONFIRM_STOCK',
      approveDefaultNote: 'Stock confirmed',
      notePlaceholder: 'Stock confirmation note'
    }
  },
  PHARMACIST: {
    STOCK_CONFIRMED: {
      approveLabel: 'Approve Medicine',
      approveAction: 'PHARMACIST_APPROVE',
      approveDefaultNote: 'Medicines approved',
      rejectLabel: 'Reject as Unsafe',
      rejectAction: 'PHARMACIST_REJECT',
      rejectDefaultNote: 'Unsafe medicine',
      notePlaceholder: 'Safety review note'
    }
  },
  ACCOUNTANT: {
    PAID_PENDING_CONFIRMATION: {
      approveLabel: 'Confirm Payment',
      approveAction: 'ACCOUNTANT_CONFIRM_PAYMENT',
      approveDefaultNote: 'Payment confirmed',
      notePlaceholder: 'Payment confirmation note'
    }
  },
  RETAIL: {
    OWNER_OFFERED: {
      approveLabel: 'Accept Offer',
      approveAction: 'RETAIL_ACCEPT_OFFER',
      approveDefaultNote: 'Owner offer accepted',
      rejectLabel: 'Reject Offer',
      rejectAction: 'RETAIL_REJECT_OFFER',
      rejectDefaultNote: 'Owner offer rejected',
      notePlaceholder: 'Add a note (optional)'
    },
    AWAITING_PAYMENT: {
      approveLabel: 'Pay Order',
      approveAction: 'RETAIL_PAY',
      approveDefaultNote: 'Payment completed',
      notePlaceholder: 'Payment reference or note'
    },
    READY_FOR_DELIVERY: {
      approveLabel: 'Confirm Received',
      approveAction: 'RETAIL_CONFIRM_RECEIVED',
      approveDefaultNote: 'Order received',
      notePlaceholder: 'Receiving note (optional)'
    }
  }
};

const ACTION_PERMISSIONS = {
  OWNER_APPROVE: 'orders.approve',
  OWNER_REJECT: 'orders.approve',
  OWNER_COUNTER_OFFER: 'orders.approve',
  OWNER_PREPARE_ORDER: 'orders.prepare',
  STOREKEEPER_CONFIRM_STOCK: 'orders.prepare',
  PHARMACIST_APPROVE: 'orders.approve',
  PHARMACIST_REJECT: 'orders.approve',
  ACCOUNTANT_CONFIRM_PAYMENT: 'payments.confirm',
  RETAIL_ACCEPT_OFFER: 'orders.approve',
  RETAIL_REJECT_OFFER: 'orders.approve',
  RETAIL_PAY: 'payments.confirm',
  RETAIL_CONFIRM_RECEIVED: 'orders.deliver',
};

export const normalizeRetailRequestStatus = (status) =>
  String(status || 'PENDING').toUpperCase();

export const getRetailRequestActionPermission = (action) => ACTION_PERMISSIONS[action];

export const getRetailRequestStatusMeta = (status) => {
  const normalized = normalizeRetailRequestStatus(status);
  return STATUS_META[normalized] || { variant: 'secondary', label: normalized.replace(/_/g, ' ') };
};

export const getRetailRequestActions = (role, status) => {
  const normalizedRole = String(role || '').toUpperCase();
  const normalizedStatus = normalizeRetailRequestStatus(status);
  return ROLE_STAGE_ACTIONS[normalizedRole]?.[normalizedStatus] || null;
};
