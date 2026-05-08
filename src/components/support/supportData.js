export const TICKET_TYPES = [
  { value: 'bug', label: 'Maintenance Request' },
  { value: 'feature', label: 'Feature Request' },
];

export const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
];

export const STATUS_OPTIONS = [
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
];

export const TITLE_OPTIONS_BY_TYPE = {
  bug: [
    { value: 'System Error', label: 'System Error — Something is broken' },
    { value: 'Bug Report', label: 'Bug Report — Unexpected behavior' },
  ],
  feature: [
    { value: 'Improvement Request', label: 'Improvement — Make it better' },
    { value: 'Suggestion', label: 'Suggestion — New idea or feature' },
  ],
};

export const getTypeLabel = (type) =>
  TICKET_TYPES.find((option) => option.value === type)?.label || type;

export const getTitleOptionsByType = (type) => TITLE_OPTIONS_BY_TYPE[type] || [];

export const getPriorityLabel = (priority) =>
  PRIORITY_OPTIONS.find((option) => option.value === priority)?.label || priority;

export const getStatusLabel = (status) =>
  STATUS_OPTIONS.find((option) => option.value === status)?.label || status;

export const formatTicketDate = (value) =>
  new Date(value).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

export const getStatusBadgeClass = (status) => {
  switch (status) {
    case 'resolved':
      return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    case 'in_progress':
      return 'bg-amber-100 text-amber-700 border-amber-200';
    default:
      return 'bg-sky-100 text-sky-700 border-sky-200';
  }
};

export const getPriorityBadgeClass = (priority) => {
  switch (priority) {
    case 'critical':
      return 'bg-rose-100 text-rose-700 border-rose-200';
    case 'high':
      return 'bg-orange-100 text-orange-700 border-orange-200';
    case 'medium':
      return 'bg-violet-100 text-violet-700 border-violet-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};
