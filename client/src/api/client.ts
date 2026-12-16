import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import type { ApiEnvelope } from '../types';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const http = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
  withCredentials: true, // refresh token 通过 httpOnly cookie 自动携带
});

let accessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;
let authFailureHandler: (() => void) | null = null;

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAuthFailureHandler(handler: () => void): void {
  authFailureHandler = handler;
}

interface ErrorBody {
  detail?: string;
  message?: string | string[];
  errors?: Array<{ field: string; message: string }>;
}

export class ApiError extends Error {
  status: number;
  body: ErrorBody | null;
  fieldErrors: Record<string, string>;

  constructor(message: string, status: number, body: ErrorBody | null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
    this.fieldErrors = {};
    for (const issue of body?.errors ?? []) {
      this.fieldErrors[issue.field] = issue.message;
    }
  }
}

http.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ErrorBody>) => {
    const config = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;

    const isAuthFailure =
      error.response?.status === 401 &&
      config &&
      !config._retry &&
      !config.url?.includes('/auth/refresh');

    if (isAuthFailure && config) {
      config._retry = true;

      // 并发 401 共用同一个 refresh 请求
      if (!refreshPromise) {
        refreshPromise = http
          .post<ApiEnvelope<{ accessToken: string }>>('/auth/refresh')
          .then((res) => {
            const token = res.data.data.accessToken;
            setAccessToken(token);
            return token;
          })
          .catch(() => {
            setAccessToken(null);
            authFailureHandler?.();
            return null;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const token = await refreshPromise;
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        return http(config);
      }
    }

    const body = error.response?.data ?? null;
    const raw = body?.detail ?? body?.message ?? error.message;
    const message = Array.isArray(raw) ? raw.join('；') : raw || '请求失败，请稍后重试';
    return Promise.reject(new ApiError(message, error.response?.status ?? 0, body));
  },
);
