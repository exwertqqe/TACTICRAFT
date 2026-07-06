import api from './api';

export const DeliveryService = {
  getNpCities: async (search: string) => {
    const response = await api.post('/delivery/np/cities', { search });
    return response.data; // [{ref, name, area}, ...]
  },

  getNpWarehouses: async (cityRef: string, search?: string) => {
    const response = await api.post('/delivery/np/warehouses', { cityRef, search });
    return response.data; // [{ref, name, maxWeight}, ...]
  }
};
