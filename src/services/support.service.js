import api from './api';

const normalizeType = (value) => {
  const normalized = String(value || '').toLowerCase();

  if (['bug', 'maintenance', 'maintenance_request'].includes(normalized)) {
    return 'bug';
  }

  if (['feature', 'feature_request', 'improvement', 'suggestion'].includes(normalized)) {
    return 'feature';
  }

  return normalized || 'bug';
};

const normalizePriority = (value) => String(value || 'medium').toLowerCase();
const normalizeStatus = (value) => String(value || 'open').toLowerCase();
const isObject = (value) => value && typeof value === 'object' && !Array.isArray(value);

const getUserDisplayName = (value) => {
  if (typeof value === 'string') {
    return value;
  }

  if (isObject(value)) {
    return value.name || value.full_name || value.username || value.email || 'Unknown User';
  }

  return '';
};

const getUserId = (value) => {
  if (isObject(value)) {
    return value.id ?? value.user_id ?? null;
  }

  return value ?? null;
};

export const normalizeSupportTicket = (ticket = {}) => ({
  id: ticket.id ?? ticket.ticket_id ?? ticket.uuid,
  title: ticket.title || ticket.subject || 'Untitled Ticket',
  description: ticket.description || ticket.details || '',
  type: normalizeType(ticket.type || ticket.ticket_type || ticket.request_type),
  priority: normalizePriority(ticket.priority),
  status: normalizeStatus(ticket.status),
  createdAt: ticket.createdAt || ticket.created_at || ticket.updated_at || new Date().toISOString(),
  createdBy:
    getUserDisplayName(ticket.createdBy) ||
    getUserDisplayName(ticket.created_by) ||
    getUserDisplayName(ticket.created_by_name) ||
    getUserDisplayName(ticket.user_name) ||
    getUserDisplayName(ticket.user) ||
    getUserDisplayName(ticket.owner) ||
    'Unknown User',
  createdById:
    getUserId(ticket.createdById) ||
    getUserId(ticket.created_by_id) ||
    getUserId(ticket.user_id) ||
    getUserId(ticket.createdBy) ||
    getUserId(ticket.created_by) ||
    getUserId(ticket.user) ||
    getUserId(ticket.owner) ||
    null,
});

export const extractSupportTickets = (payload) => {
  const candidates = [
    payload,
    payload?.data,
    payload?.results,
    payload?.data?.results,
    payload?.data?.data,
    payload?.data?.data?.results,
  ];

  const list = candidates.find((value) => Array.isArray(value));
  return (list || []).map(normalizeSupportTicket);
};

const supportService = {
  listTickets: async (params = {}) => {
    const response = await api.get('/support-tickets/', { params });
    return extractSupportTickets(response.data);
  },

  createTicket: async (data) => {
    const response = await api.post('/support-tickets/', data);
    return normalizeSupportTicket(response.data?.data || response.data);
  },

  getTicket: async (id) => {
    const response = await api.get(`/support-tickets/${id}/`);
    return normalizeSupportTicket(response.data?.data || response.data);
  },

  updateTicket: async (id, data) => {
    const response = await api.put(`/support-tickets/${id}/`, data);
    return normalizeSupportTicket(response.data?.data || response.data);
  },

  patchTicket: async (id, data) => {
    const response = await api.patch(`/support-tickets/${id}/`, data);
    return normalizeSupportTicket(response.data?.data || response.data);
  },

  deleteTicket: async (id) => {
    return api.delete(`/support-tickets/${id}/`);
  },
};

export default supportService;
