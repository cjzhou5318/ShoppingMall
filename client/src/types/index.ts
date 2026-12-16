export interface User {
  id: number;
  email: string;
  name: string;
  role: 'user' | 'admin';
  createdAt: string;
}

export interface Product {
  id: number;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  category: string;
  imageUrl: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  meta: { pagination: Pagination };
}

export interface ApiEnvelope<T> {
  data: T;
  meta?: unknown;
}

export interface AuthSession {
  user: User;
  accessToken: string;
}

export interface Credentials {
  email: string;
  password: string;
}

export interface RegisterPayload extends Credentials {
  name: string;
}

export interface CartLine {
  id: number;
  productId: number;
  quantity: number;
  name: string;
  price: number;
  imageUrl: string | null;
  stock: number;
  subtotal: number;
}

export interface CartPayload {
  data: CartLine[];
  meta: { total: number; count: number };
}

export interface OrderItem {
  id: number;
  productId: number | null;
  productName: string;
  unitPrice: number;
  quantity: number;
  imageUrl: string | null;
}

export interface Order {
  id: number;
  orderNo: string;
  status: string;
  total: number;
  receiverName: string | null;
  address: string | null;
  phone: string | null;
  createdAt: string;
  items: OrderItem[];
}

export interface CheckoutPayload {
  receiverName?: string;
  phone?: string;
  address?: string;
}

export interface ProductQuery {
  q?: string;
  category?: string;
  page?: number;
  limit?: number;
}

export interface AdminProductInput {
  name: string;
  description?: string | null;
  price: number;
  stock: number;
  category: string;
  imageUrl?: string | null;
  isActive?: boolean;
}
