import api from './api';
import type { Product, Category } from '../types';

export const ProductService = {
  getAll: async (search?: string, isKit?: boolean) => {
    // Keep this for backward compatibility with Admin and other pages that might expect an array
    const response = await api.get('/products', {
      params: { search, limit: 1000, isKit } // Fetch a lot to simulate old behavior
    });
    // The backend now returns { products: [...] } but if other places expect an array, we must return just the array
    return response.data.products ? response.data.products : response.data;
  },

  getPaginated: async (params: {
    page?: number;
    limit?: number;
    search?: string;
    categoryId?: number;
    minPrice?: number;
    maxPrice?: number;
    characteristics?: Record<string, string[]>;
    isKit?: boolean;
  }) => {
    const queryParams: any = { ...params };
    if (params.characteristics && Object.keys(params.characteristics).length > 0) {
      queryParams.characteristics = JSON.stringify(params.characteristics);
    }

    const response = await api.get<{ products: Product[], total: number, page: number, limit: number, totalPages: number }>('/products', {
      params: queryParams
    });
    return response.data;
  },

  getById: async (id: number) => {
    const response = await api.get<Product>(`/products/${id}`);
    return response.data;
  },

  create: async (data: Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'images' | 'price' | 'oldPrice'> & { price: number | string; oldPrice?: number | string | null; compatibleProductIds?: number[]; characteristics?: { name: string; value: string }[]; images?: string[] }) => {
    const response = await api.post<Product>('/products', data);
    return response.data;
  },

  update: async (id: number, data: Omit<Partial<Product>, 'images' | 'price' | 'oldPrice'> & { price?: number | string; oldPrice?: number | string | null; compatibleProductIds?: number[]; characteristics?: { name: string; value: string }[]; images?: string[] }) => {
    const response = await api.patch<Product>(`/products/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await api.delete(`/products/${id}`);
    return response.data;
  },

  uploadModel: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post<{ url: string }>('/upload/model', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data; // { url: string }
  },

  uploadImage: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post<{ url: string }>('/upload/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data; // { url: string }
  }
};

export const CategoryService = {
  getAll: async () => {
    const response = await api.get<Category[]>('/categories');
    return response.data;
  },

  create: async (name: string) => {
    const response = await api.post<Category>('/categories', { name });
    return response.data;
  },

  delete: async (id: number) => {
    const response = await api.delete(`/categories/${id}`);
    return response.data;
  }
};
