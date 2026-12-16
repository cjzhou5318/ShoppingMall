<script setup lang="ts">
import { onLaunch, onShow } from '@dcloudio/uni-app';
import { useAuthStore } from './stores/auth';
import { useCartStore } from './stores/cart';

onLaunch(() => {
  // 应用启动：从本地缓存恢复会话
  const auth = useAuthStore();
  auth.restoreFromStorage();
});

onShow(() => {
  const auth = useAuthStore();
  const cart = useCartStore();
  if (auth.isLoggedIn) void cart.fetch();
});
</script>

<template>
  <slot />
</template>
