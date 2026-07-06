import api from './api';
import type { Review } from '../types';

export const ReviewService = {
  create: async (data: { rating: number; comment?: string; productId: number }) => {
    const response = await api.post<Review>('/reviews', data);
    return response.data;
  },

  getAllByProduct: async (productId: number) => {
    const response = await api.get<Review[]>(`/reviews/product/${productId}`);
    return response.data;
  }
};
