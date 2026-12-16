<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { productsApi } from '../../api';
import ProductCard from '../../components/product-card.vue';
import { useCartStore } from '../../stores/cart';
import { useAuthStore } from '../../stores/auth';
import type { Product } from '../../api/types';
import { ApiError } from '../../api/request';

const cart = useCartStore();
const auth = useAuthStore();

const categories = ref<string[]>([]);
const active = ref('');
const products = ref<Product[]>([]);
const loading = ref(false);

async function loadCategories(): Promise<void> {
  try {
    categories.value = await productsApi.categories();
    if (categories.value.length && !active.value) active.value = categories.value[0];
    await loadProducts();
  } catch { /* 分类加载失败留空态 */ }
}

async function loadProducts(): Promise<void> {
  loading.value = true;
  try {
    const res = await productsApi.list({ category: active.value, limit: 50 });
    products.value = res.data;
  } catch { products.value = []; }
  finally { loading.value = false; }
}

function select(c: string): void {
  active.value = c;
  void loadProducts();
}

async function addToCart(p: Product): Promise<void> {
  if (!auth.requireLogin()) return;
  try {
    await cart.add(p.id, 1);
    uni.showToast({ title: '已加入购物车', icon: 'success' });
  } catch (e) {
    uni.showToast({ title: e instanceof ApiError ? e.detail : '加入失败', icon: 'none' });
  }
}

onLoad(loadCategories);
</script>

<template>
  <view class="category-page">
    <scroll-view class="side" scroll-y>
      <view
        v-for="c in categories"
        :key="c"
        class="side-item"
        :class="{ active: c === active }"
        @click="select(c)"
      >
        {{ c }}
      </view>
    </scroll-view>

    <scroll-view class="main" scroll-y>
      <view class="main-head">
        <text class="title-md">{{ active }}</text>
        <text class="text-xs muted">{{ products.length }} 件商品</text>
      </view>
      <view v-if="loading" class="product-list">
        <view v-for="i in 3" :key="i" class="skeleton" style="height: 220rpx"></view>
      </view>
      <view v-else-if="products.length" class="product-list">
        <ProductCard
          v-for="p in products"
          :key="p.id"
          :product="p"
          layout="row"
          @add="addToCart"
        />
      </view>
      <view v-else class="state">
        <text>该分类暂无商品</text>
      </view>
    </scroll-view>
  </view>
</template>

<style scoped lang="scss">
.category-page { display: flex; height: 100vh; background: var(--surface); }
.side {
  width: 180rpx; flex-shrink: 0; background: #f4f5f7; height: 100%;
}
.side-item {
  padding: 32rpx 16rpx; text-align: center; font-size: 26rpx; color: var(--ink-2);
  position: relative;
}
.side-item.active {
  background: var(--surface); color: var(--brand); font-weight: 700;
}
.side-item.active::before {
  content: ''; position: absolute; left: 0; top: 30%; height: 40%;
  width: 8rpx; border-radius: 8rpx; background: var(--brand);
}
.main { flex: 1; height: 100%; padding: 0 20rpx 40rpx; }
.main-head { padding: 28rpx 8rpx 20rpx; display: flex; align-items: baseline; gap: 16rpx; }
.product-list { display: flex; flex-direction: column; gap: 16rpx; }
</style>
