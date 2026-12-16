<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import {
  ArrowDown,
  House,
  Search,
  Setting,
  ShoppingCart,
  Tickets,
  User,
} from '@element-plus/icons-vue';
import { useAuthStore } from '../stores/auth';
import { useCartStore } from '../stores/cart';

const router = useRouter();
const route = useRoute();
const auth = useAuthStore();
const cart = useCartStore();
const keyword = ref('');

const activeRoute = computed(() => route.name);

function handleSearch(): void {
  router.push({ name: 'home', query: keyword.value ? { q: keyword.value } : {} });
}

async function handleCommand(command: string): Promise<void> {
  if (command === 'orders') {
    router.push({ name: 'orders' });
    return;
  }
  if (command === 'admin-products') {
    router.push({ name: 'admin-products' });
    return;
  }
  if (command === 'logout') {
    await auth.logout();
    cart.clear();
    ElMessage.success('已退出登录');
    router.push({ name: 'home' });
  }
}

onMounted(() => {
  if (auth.isLoggedIn) void cart.fetch();
  const initialKeyword = route.query.q;
  if (typeof initialKeyword === 'string') keyword.value = initialKeyword;
});
</script>

<template>
  <el-container class="app-shell">
    <el-header class="site-header">
      <div class="shop-container header-inner">
        <div class="brand" @click="router.push({ name: 'home' })">
          <span class="brand-mark">集</span>
          <span class="brand-text">云集优选</span>
        </div>

        <div class="header-search">
          <el-input
            v-model="keyword"
            placeholder="搜索心仪好物"
            clearable
            @keyup.enter="handleSearch"
          >
            <template #append>
              <el-button :icon="Search" @click="handleSearch">搜索</el-button>
            </template>
          </el-input>
        </div>

        <nav class="header-nav">
          <el-button text :icon="House" :type="activeRoute === 'home' ? 'primary' : undefined" @click="router.push({ name: 'home' })">
            首页
          </el-button>
          <el-badge :value="cart.count" :hidden="!cart.count">
            <el-button text :icon="ShoppingCart" :type="activeRoute === 'cart' ? 'primary' : undefined" @click="router.push({ name: 'cart' })">
              购物车
            </el-button>
          </el-badge>

          <template v-if="auth.isLoggedIn">
            <el-dropdown @command="handleCommand">
              <span class="user-trigger">
                <el-icon><User /></el-icon>
                {{ auth.user?.name }}
                <el-icon><ArrowDown /></el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="orders" :icon="Tickets">我的订单</el-dropdown-item>
                  <el-dropdown-item v-if="auth.user?.role === 'admin'" command="admin-products" :icon="Setting">
                    商品管理
                  </el-dropdown-item>
                  <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
          <template v-else>
            <el-button text @click="router.push({ name: 'login' })">登录</el-button>
            <el-button type="primary" @click="router.push({ name: 'register' })">注册</el-button>
          </template>
        </nav>
      </div>
    </el-header>

    <el-main class="site-main">
      <router-view />
    </el-main>

    <el-footer class="site-footer">
      <div class="shop-container">云集优选 · 全栈演示项目 · NestJS + Vue 3 + MySQL</div>
    </el-footer>
  </el-container>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
}

.site-header {
  height: 68px;
  padding: 0;
  background: #fff;
  border-bottom: 1px solid #eceef1;
  position: sticky;
  top: 0;
  z-index: 20;
}

.header-inner {
  height: 100%;
  display: flex;
  align-items: center;
  gap: 28px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  flex-shrink: 0;
}

.brand-mark {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: var(--el-color-primary);
  color: #fff;
  font-weight: 800;
}

.brand-text {
  font-size: 19px;
  font-weight: 800;
  white-space: nowrap;
}

.header-search {
  flex: 1;
  max-width: 420px;
}

.header-nav {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.user-trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  padding: 8px 10px;
  font-size: 14px;
}

.site-main {
  padding: 0;
}

.site-footer {
  height: 70px;
  display: grid;
  place-items: center;
  color: var(--shop-muted);
  font-size: 13px;
  border-top: 1px solid #eceef1;
  background: #fff;
}
</style>
