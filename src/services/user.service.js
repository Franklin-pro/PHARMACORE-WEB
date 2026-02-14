import api from './api';

export const userService = {
  // Get user profile (available to all roles)
  getProfile: async () => {
    const response = await api.get('/users/profile');
    return response.data;
  },

  // Change user password (OWNER only)
  changePassword: async (userId, newPassword) => {
    const response = await api.put('/users/change-password', {
      userId,
      newPassword
    });
    return response.data;
  },

  // Get all users (OWNER, ACCOUNTANT only)
  getUsers: async () => {
    const response = await api.get('/users');
    return response.data;
  },

  // Create user (OWNER only)
  create: async (userData) => {
    const response = await api.post('/users', userData);
    return response.data;
  },

  // Update user (OWNER only)
  update: async (id, userData) => {
    const response = await api.put(`/users/${id}`, userData);
    return response.data;
  },

  // Delete user (OWNER only)
  delete: async (id) => {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  }
};