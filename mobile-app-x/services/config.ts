/**
 * API 地址配置
 * - WEB（H5）：走相对路径 /api，由 manifest.json 的 web.devServer.proxy 代理到后端
 * - APP / 小程序：需填后端可达的绝对地址（真机调试请改为局域网 IP，如 http://192.168.x.x:3000/api）
 */

// #ifdef WEB
export const API_BASE = '/api'
// #endif

// #ifndef WEB
export const API_BASE = 'http://192.168.11.105:3000/api'
// #endif

export const TOKEN_KEY = 'yj_token'
export const REFRESH_DONE_KEY = 'yj_refresh_done'
export const USER_KEY = 'yj_user'
