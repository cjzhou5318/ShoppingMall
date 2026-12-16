/**
 * uni.request 封装：token 注入、401 自动刷新重试、结构化错误。
 * 蒸汽模式无 import.meta.env，API_BASE 由 config.ts 条件编译提供。
 */
import { API_BASE, TOKEN_KEY, REFRESH_DONE_KEY } from './config'

export class ApiError extends Error {
  status: number
  detail: string
  constructor(status: number, detail: string) {
    super(detail)
    this.status = status
    this.detail = detail
  }
}

export function getToken(): string | null {
  return uni.getStorageSync(TOKEN_KEY) || null
}

export function setToken(token: string | null): void {
  if (token) uni.setStorageSync(TOKEN_KEY, token)
  else uni.removeStorageSync(TOKEN_KEY)
}

interface RequestOptions {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  data?: Record<string, unknown>
  auth?: boolean
  raw?: boolean
  _retry?: boolean
}

function doRequest<T>(options: RequestOptions): Promise<T> {
  return new Promise((resolve, reject) => {
    const header: Record<string, string> = {
      'Content-Type': 'application/json',
    }
    if (options.auth !== false) {
      const token = getToken()
      if (token) header.Authorization = `Bearer ${token}`
    }

    uni.request({
      url: `${API_BASE}${options.url}`,
      method: options.method ?? 'GET',
      data: options.data as never,
      header,
      success: (res) => {
        const status = res.statusCode
        const body = res.data as { data?: T; detail?: string; message?: string }
        if (status >= 200 && status < 300) {
          if (options.raw) resolve(body as T)
          else resolve((body?.data !== undefined ? body.data : body) as T)
          return
        }
        const detail =
          (typeof body === 'object' && (body.detail || body.message)) ||
          `请求失败（${status}）`
        reject(new ApiError(status, String(detail)))
      },
      fail: (err) => {
        reject(new ApiError(0, err.errMsg || '网络异常，请检查连接'))
      },
    })
  })
}

function refreshToken(): Promise<string | null> {
  return new Promise((resolve) => {
    uni.request({
      url: `${API_BASE}/auth/refresh`,
      method: 'POST',
      success: (res) => {
        const body = res.data as { data?: { accessToken: string } }
        const token = body?.data?.accessToken ?? null
        if (token) setToken(token)
        resolve(token)
      },
      fail: () => resolve(null),
    })
  })
}

/** 发起请求；401 时静默刷新 token 并重试一次 */
export async function request<T>(options: RequestOptions): Promise<T> {
  try {
    return await doRequest<T>(options)
  } catch (error) {
    if (error instanceof ApiError && error.status === 401 && !options._retry) {
      const refreshing = uni.getStorageSync(REFRESH_DONE_KEY)
      let token: string | null = null
      if (!refreshing) {
        uni.setStorageSync(REFRESH_DONE_KEY, '1')
        try {
          token = await refreshToken()
        } finally {
          uni.removeStorageSync(REFRESH_DONE_KEY)
        }
      } else {
        for (let i = 0; i < 20 && !getToken(); i++) {
          await new Promise((r) => setTimeout(r, 50))
        }
        token = getToken()
      }
      if (token) return request<T>({ ...options, _retry: true })
    }
    throw error
  }
}

export const http = {
  get<T>(url: string, data?: Record<string, unknown>) {
    return request<T>({ url, method: 'GET', data })
  },
  /** 保留完整 { data, meta } 信封，用于带 pagination 的列表接口 */
  getRaw<T>(url: string, data?: Record<string, unknown>) {
    return request<T>({ url, method: 'GET', data, raw: true })
  },
  post<T>(url: string, data?: Record<string, unknown>) {
    return request<T>({ url, method: 'POST', data })
  },
  patch<T>(url: string, data?: Record<string, unknown>) {
    return request<T>({ url, method: 'PATCH', data })
  },
  delete<T>(url: string, data?: Record<string, unknown>) {
    return request<T>({ url, method: 'DELETE', data })
  },
}
