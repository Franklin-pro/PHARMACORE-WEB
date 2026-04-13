import api from './api';

export const notificationService = {
  // Get notifications for current user/tenant
  getNotifications: async () => {
    const response = await api.get('/finance/notifications');
    return response.data;
  },
  
  // Mark notification as read (PATCH)
  markNotificationAsRead: async (notificationId) => {
    const response = await api.patch(`/owner/notifications/${notificationId}/`, {
      isRead: true
    });
    return response.data;
  },

  // Delete notification (DELETE)
  deleteNotification: async (notificationId) => {
    const response = await api.delete(`/owner/notifications/${notificationId}/`);
    return response.data;
  },

  // Legacy support
  markAsRead: async (id) => {
    const response = await api.put(`/finance/notifications/${id}/read`);
    return response.data;
  },
  
  markAllAsRead: async () => {
    const response = await api.put(`/finance/notifications/read`);
    return response.data;
  }
};