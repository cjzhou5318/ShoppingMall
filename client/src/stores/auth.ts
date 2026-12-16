import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { authApi } from '../api';
import { setAccessToken } from '../api/client';
import type { AuthSession, Credentials, RegisterPayload, User } from '../types';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const token = ref<string | null>(null);
  const initializing = ref(false);
  const isLoggedIn = computed(() => Boolean(token.value));

  function applyToken(accessToken: string): void {
    token.value = accessToken;
    setAccessToken(accessToken);
  }

  function applySession(session: AuthSession): void {
    applyToken(session.accessToken);
    user.value = session.user;
  }

  function clear(): void {
    user.value = null;
    token.value = null;
    setAccessToken(null);
  }

  async function login(credentials: Credentials): Promise<void> {
    applySession(await authApi.login(credentials));
  }

  async function register(payload: RegisterPayload): Promise<void> {
    applySession(await authApi.register(payload));
  }

  async function logout(): Promise<void> {
    try {
      await authApi.logout();
    } finally {
      clear();
    }
  }

  /** 用 httpOnly cookie 中的 refresh token 静默恢复会话 */
  async function restore(): Promise<void> {
    initializing.value = true;
    try {
      const accessToken = await authApi.refresh();
      applyToken(accessToken);
      user.value = await authApi.me();
    } catch {
      clear();
    } finally {
      initializing.value = false;
    }
  }

  return {
    user,
    token,
    initializing,
    isLoggedIn,
    login,
    register,
    logout,
    restore,
    clear,
    applyToken,
  };
});
