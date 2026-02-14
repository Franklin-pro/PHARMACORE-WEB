import api from './api';

export const commonService = {
  // Roles
  getRoles: async () => {
    const response = await api.get('/roles/');
    return response.data;
  },

  // Search
  searchUsers: async (searchQuery) => {
    const response = await api.get('/users/search/', { params: { q: searchQuery } });
    return response.data;
  },
};
