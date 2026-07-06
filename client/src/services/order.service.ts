import api from './api';
import type { Order } from '../types';

export const OrderService = {
  getAll: async (): Promise<Order[]> => {
    const response = await api.get<Order[]>('/orders');
    return response.data;
  },
  create: async (items: { productId: number; quantity: number, selectedSize?: string }[], orderData: any = {}): Promise<Order> => {
    const response = await api.post<Order>('/orders', { items, ...orderData });
    return response.data;
  },
  updateStatus: async (id: number, status: string): Promise<Order> => {
    const response = await api.patch<Order>(`/orders/${id}/status`, { status });
    return response.data;
  },
};

