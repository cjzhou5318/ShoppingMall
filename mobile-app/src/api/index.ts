import { http, request, getToken, setToken } from './request';
import type {
  Address,
  AddressInput,
  AuthSession,
  CartPayload,
  Paginated,
  Product,
  User,
  Order,
} from './types';

export { ApiError, getToken, setToken } from './request';
export * from './types';

export const authApi = {
  async login(email: string, password: string): Promise<AuthSession> {
    const session = await http.post<AuthSession>('/auth/login', { email, password });
    setToken(session.accessToken);
    return session;
  },
  async register(name: string, email: string, password: string): Promise<AuthSession> {
    const session = await http.post<AuthSession>('/auth/register', { name, email, password });
    setToken(session.accessToken);
    return session;
  },
  async me(): Promise<User> {
    return http.get<User>('/auth/me');
  },
  async logout(): Promise<void> {
    await http.post('/auth/logout').catch(() => undefined);
    setToken(null);
  },
};

export const productsApi = {
  list(params: { q?: string; category?: string; page?: number; limit?: number } = {}): Promise<Paginated<Product>> {
    return http.getRaw<Paginated<Product>>('/products', params as Record<string, unknown>);
  },
  categories(): Promise<string[]> {
    return http.get<string[]>('/products/categories');
  },
  detail(id: number): Promise<Product> {
    return http.get<Product>(`/products/${id}`);
  },
};

/** 购物车接口返回顶层 { data, meta }，统一用 raw */
export const cartApi = {
  list(): Promise<CartPayload> {
    return http.getRaw<CartPayload>('/cart');
  },
  add(productId: number, quantity = 1): Promise<CartPayload> {
    return request<CartPayload>({ url: '/cart/items', method: 'POST', data: { productId, quantity }, raw: true });
  },
  update(id: number, quantity: number): Promise<CartPayload> {
    return request<CartPayload>({ url: `/cart/items/${id}`, method: 'PATCH', data: { quantity }, raw: true });
  },
  remove(id: number): Promise<CartPayload> {
    return request<CartPayload>({ url: `/cart/items/${id}`, method: 'DELETE', raw: true });
  },
};

export const ordersApi = {
  checkout(payload: { receiverName?: string; phone?: string; address?: string }): Promise<Order> {
    return http.post<Order>('/orders/checkout', payload as Record<string, unknown>);
  },
  list(): Promise<Order[]> {
    return http.get<Order[]>('/orders');
  },
};

export const addressesApi = {
  list(): Promise<Address[]> {
    return http.get<Address[]>('/addresses');
  },
  create(payload: AddressInput): Promise<Address> {
    return http.post<Address>('/addresses', payload as unknown as Record<string, unknown>);
  },
  update(id: number, payload: Partial<AddressInput>): Promise<Address> {
    return http.patch<Address>(`/addresses/${id}`, payload as Record<string, unknown>);
  },
  setDefault(id: number): Promise<Address> {
    return http.patch<Address>(`/addresses/${id}/default`);
  },
  remove(id: number): Promise<void> {
    return http.delete<void>(`/addresses/${id}`);
  },
};
