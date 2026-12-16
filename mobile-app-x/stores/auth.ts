import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { authApi, getToken, setToken } from '../services';
import type { AuthSession, User } from '../services/types';

const USER_KEY = 'yj_user';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const loggedIn = ref(false);

  const isLoggedIn = computed(() => loggedIn.value || Boolean(getToken()));

  function applySession(session: AuthSession): void {
    setToken(session.accessToken);
    user.value = session.user;
    uni.setStorageSync(USER_KEY, JSON.stringify(session.user));
    loggedIn.value = true;
  }

  function restoreFromStorage(): void {
    setToken(getToken());
    const raw = uni.getStorageSync(USER_KEY);
    if (raw) {
      try { user.value = JSON.parse(raw); } catch { user.value = null; }
    }
    loggedIn.value = Boolean(getToken());
  }

  async function login(email: string, password: string): Promise<void> {
    applySession(await authApi.login(email, password));
  }

  async function register(name: string, email: string, password: string): Promise<void> {
    applySession(await authApi.register(name, email, password));
  }

  async function logout(): Promise<void> {
    await authApi.logout();
    setToken(null);
    user.value = null;
    loggedIn.value = false;
    uni.removeStorageSync(USER_KEY);
  }

  /** 校验登录态，未登录跳转登录页 */
  function requireLogin(): boolean {
    if (isLoggedIn.value) return true;
    uni.navigateTo({ url: '/pages/login/login' });
    return false;
  }

  return { user, loggedIn, isLoggedIn, applySession, restoreFromStorage, login, register, logout, requireLogin };
});
