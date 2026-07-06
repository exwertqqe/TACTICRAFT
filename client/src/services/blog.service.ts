import api from './api';
import type { BlogPost, BlogComment } from '../types';

export const BlogService = {
  getAll: async (page: number = 1, limit: number = 6) => {
    const response = await api.get<{
      posts: BlogPost[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }>('/blog', {
      params: { page, limit }
    });
    return response.data;
  },

  getById: async (id: number) => {
    const response = await api.get<BlogPost>(`/blog/${id}`);
    return response.data;
  },

  create: async (data: { title: string; content: string; imageUrl?: string }) => {
    const response = await api.post<BlogPost>('/blog', data);
    return response.data;
  },

  update: async (id: number, data: { title?: string; content?: string; imageUrl?: string }) => {
    const response = await api.patch<BlogPost>(`/blog/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await api.delete(`/blog/${id}`);
    return response.data;
  },

  addComment: async (postId: number, content: string) => {
    const response = await api.post<BlogComment>(`/blog/${postId}/comments`, { content });
    return response.data;
  },

  deleteComment: async (commentId: number) => {
    const response = await api.delete(`/blog/comments/${commentId}`);
    return response.data;
  }
};
