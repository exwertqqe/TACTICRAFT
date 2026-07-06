import api from './api';

export interface SupportReply {
  id?: number;
  message: string;
  isAdmin: boolean;
  supportMessageId: number;
  createdAt?: string;
}

export interface SupportMessage {
  id?: number;
  sessionId?: string;
  name?: string;
  contact: string;
  message: string;
  status?: string;
  replies?: SupportReply[];
  createdAt?: string;
  updatedAt?: string;
}

export const SupportService = {
  create: async (data: { name?: string; contact: string; message: string; sessionId?: string }) => {
    const response = await api.post('/support', data);
    return response.data;
  },

  getBySessionId: async (sessionId: string) => {
    const response = await api.get(`/support/session/${sessionId}`);
    return response.data;
  },

  reply: async (id: number, message: string, isAdmin: boolean = false) => {
    const response = await api.post(`/support/${id}/reply`, { message, isAdmin });
    return response.data;
  },

  getAll: async () => {
    const response = await api.get<SupportMessage[]>('/support');
    return response.data;
  },

  updateStatus: async (id: number, status: string) => {
    const response = await api.patch(`/support/${id}/status`, { status });
    return response.data;
  }
};
