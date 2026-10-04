import api from './api';

const sessionPath = (sessionId) =>
  `/medicine-import/sessions/${encodeURIComponent(sessionId)}/`;

export const medicineImportService = {
  createSession: async (file, onUploadProgress) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/medicine-import/sessions/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (event) => {
        if (event.total) onUploadProgress?.(Math.round((event.loaded * 100) / event.total));
      },
    });
    return response.data;
  },

  analyze: async (sessionId) => {
    const response = await api.post(`${sessionPath(sessionId)}analyze/`);
    return response.data;
  },

  updateMapping: async (sessionId, data) => {
    const response = await api.patch(`${sessionPath(sessionId)}mapping/`, data);
    return response.data;
  },

  getPreview: async (sessionId) => {
    const response = await api.get(`${sessionPath(sessionId)}preview/`);
    return response.data;
  },

  updateRecord: async (sessionId, recordId, data) => {
    const response = await api.patch(`${sessionPath(sessionId)}records/${encodeURIComponent(recordId)}/`, data);
    return response.data;
  },

  removeRecord: async (sessionId, recordId) => {
    const response = await api.delete(`${sessionPath(sessionId)}records/${encodeURIComponent(recordId)}/`);
    return response.data;
  },

  confirm: async (sessionId) => {
    const response = await api.post(`${sessionPath(sessionId)}confirm/`);
    return response.data;
  },
};
