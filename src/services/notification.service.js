import api from './api';

export const notificationService = {
  // Get notifications for current user/tenant
  getNotifications: async () => {
    const response = await api.get('/finance/notifications');
    return response.data;
  },
  markAsRead:async(id) => {
const response = await api.put(`/finance/notifications/${id}/read`);
return response.data;
  },
  markAllAsRead: async()=>{
    const response = await api.put(`/finance/notifications/read`);
    return response.data;
  }
};