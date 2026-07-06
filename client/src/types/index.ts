export interface Category {
  id: number;
  name: string;
}

export interface Review {
  id: number;
  rating: number;
  comment?: string;
  userId: number;
  user?: {
    id: number;
    name: string;
  };
  createdAt: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: string;
  oldPrice?: string;
  imageUrl: string;
  modelUrl?: string; // Optional 3D Model URL
  videoUrl?: string; // Optional YouTube Video URL
  categoryId: number;
  category?: Category;
  isKit?: boolean;
  kitItems?: Product[];
  compatibleProducts?: Product[];
  characteristics?: { name: string; value: string }[];
  sizes?: { name: string; available: boolean }[];
  images?: { id: number; url: string }[];
  reviews?: Review[];
}

export interface User {
  id: number;
  email: string;
  name: string;
  role: 'USER' | 'ADMIN';
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

export interface OrderItem {
  id: number;
  productId: number;
  product: Product;
  quantity: number;
  price: string;
  size?: string;
}

export interface Order {
  id: number;
  userId: number;
  user?: {
      id: number;
      email: string;
      name: string | null;
  };
  status: 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  total: string;
  items: OrderItem[];
  createdAt: string;
  // Delivery & Contact Info
  firstName?: string;
  lastName?: string;
  phone?: string;
  email?: string;
  deliveryMethod?: string;
  city?: string;
  warehouse?: string;
  paymentMethod?: string;
}

export interface BlogPost {
  id: number;
  title: string;
  content: string;
  imageUrl?: string;
  authorId: number;
  author?: {
    id: number;
    name: string;
  };
  comments?: BlogComment[];
  createdAt: string;
  updatedAt: string;
  _count?: {
    comments: number;
  };
}

export interface BlogComment {
  id: number;
  content: string;
  userId: number;
  user?: {
    id: number;
    name: string;
  };
  postId: number;
  createdAt: string;
}
