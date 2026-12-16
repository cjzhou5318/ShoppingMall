import { http } from './client';
import type {
  AdminProductInput,
  ApiEnvelope,
  AuthSession,
  CartPayload,
  CheckoutPayload,
  Credentials,
  Order,
  Paginated,
  Product,
  ProductQuery,
  RegisterPayload,
} from '../types';

export const authApi = {
  async login(payload: Credentials): Promise<AuthSession> {
    const { data } = await http.post<ApiEnvelope<AuthSession>>('/auth/login', payload);
    return data.data;
  },
  async register(payload: RegisterPayload): Promise<AuthSession> {
    const { data } = await http.post<ApiEnvelope<AuthSession>>('/auth/register', payload);
    return data.data;
  },
  async refresh(): Promise<string> {
    const { data } = await http.post<ApiEnvelope<{ accessToken: string }>>('/auth/refresh');
    return data.data.accessToken;
  },
  async me(): Promise<import('../types').User> {
    const { data } = await http.get<ApiEnvelope<import('../types').User>>('/auth/me');
    return data.data;
  },
  async logout(): Promise<void> {
    await http.post('/auth/logout');
  },
};

export const productsApi = {
  async list(params: ProductQuery = {}): Promise<Paginated<Product>> {
    const { data } = await http.get<Paginated<Product>>('/products', { params });
    return data;
  },
  async categories(): Promise<string[]> {
    const { data } = await http.get<ApiEnvelope<string[]>>('/products/categories');
    return data.data;
  },
  async detail(id: number): Promise<Product> {
    const { data } = await http.get<ApiEnvelope<Product>>(`/products/${id}`);
    return data.data;
  },
};

export const adminProductsApi = {
  async list(params: ProductQuery = {}): Promise<Paginated<Product>> {
    const { data } = await http.get<Paginated<Product>>('/admin/products', { params });
    return data;
  },
  async create(payload: AdminProductInput): Promise<Product> {
    const { data } = await http.post<ApiEnvelope<Product>>('/admin/products', payload);
    return data.data;
  },
  async update(id: number, payload: Partial<AdminProductInput>): Promise<Product> {
    const { data } = await http.patch<ApiEnvelope<Product>>(`/admin/products/${id}`, payload);
    return data.data;
  },
  async remove(id: number): Promise<void> {
    await http.delete(`/admin/products/${id}`);
  },
};

export const cartApi = {
  async list(): Promise<CartPayload> {
    const { data } = await http.get<CartPayload>('/cart');
    return data;
  },
  async add(productId: number, quantity = 1): Promise<CartPayload> {
    const { data } = await http.post<CartPayload>('/cart/items', { productId, quantity });
    return data;
  },
  async update(id: number, quantity: number): Promise<CartPayload> {
    const { data } = await http.patch<CartPayload>(`/cart/items/${id}`, { quantity });
    return data;
  },
  async remove(id: number): Promise<CartPayload> {
    const { data } = await http.delete<CartPayload>(`/cart/items/${id}`);
    return data;
  },
};

export const ordersApi = {
  async checkout(payload: CheckoutPayload): Promise<Order> {
    const { data } = await http.post<ApiEnvelope<Order>>('/orders/checkout', payload);
    return data.data;
  },
  async list(): Promise<Order[]> {
    const { data } = await http.get<ApiEnvelope<Order[]>>('/orders');
    return data.data;
  },
  async detail(id: number): Promise<Order> {
    const { data } = await http.get<ApiEnvelope<Order>>(`/orders/${id}`);
    return data.data;
  },
};
