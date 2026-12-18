import api from './api';

export const barcodeService = {
  lookup: async (barcode) => {
    try {
      const response = await api.get(`/barcodes/lookup/${encodeURIComponent(barcode)}/`);
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return null;
      }

      throw error;
    }
  },
};
