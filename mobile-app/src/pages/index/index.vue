<script setup lang="ts">
import { ref } from 'vue';
import { onLoad, onPullDownRefresh, onReachBottom } from '@dcloudio/uni-app';
import { productsApi } from '../../api';
import { useCartStore } from '../../stores/cart';
import { useAuthStore } from '../../stores/auth';
import ProductCard from '../../components/product-card.vue';
import type { Product } from '../../api/types';
import { ApiError } from '../../api/request';

const cart = useCartStore();
const auth = useAuthStore();

const products = ref<Product[]>([]);
const categories = ref<string[]>([]);
const activeCategory = ref('');
const keyword = ref('');
const page = ref(1);
const total = ref(0);
const loading = ref(false);
const error = ref(false);
const pageSize = 10;

async function load(reset = false): Promise<void> {
  if (loading.value) return;
  if (reset) { page.value = 1; products.value = []; }
  loading.value = true;
  error.value = false;
  try {
    const [res, cats] = await Promise.all([
      productsApi.list({
        page: page.value,
        limit: pageSize,
        category: activeCategory.value || undefined,
        q: keyword.value || undefined,
      }),
      productsApi.categories(),
    ]);
    products.value = reset ? res.data : [...products.value, ...res.data];
    total.value = res.meta.pagination.total;
    categories.value = cats;
  } catch {
    error.value = true;
  } finally {
    loading.value = false;
  }
}

function selectCategory(c: string): void {
  activeCategory.value = c;
  void load(true);
}

function onSearch(): void {
  void load(true);
}

function clearSearch(): void {
  keyword.value = '';
  void load(true);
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

function goCart(): void {
  if (!auth.requireLogin()) return;
  uni.switchTab({ url: '/pages/cart/cart' });
}

onLoad(() => { void load(true); });
onPullDownRefresh(async () => {
  await load(true);
  uni.stopPullDownRefresh();
});
onReachBottom(() => {
  if (products.value.length < total.value) {
    page.value += 1;
    void load(false);
  }
});
</script>

<template>
  <view class="page home">
    <!-- 品牌头图 -->
    <view class="hero">
      <view class="hero-bg">
        <view class="glow glow-1"></view>
        <view class="glow glow-2"></view>
      </view>
      <view class="hero-top row-between">
        <view class="brand">
          <view class="brand-mark">集</view>
          <view>
            <view class="brand-name">云集优选</view>
            <view class="brand-slogan">好物 · 好价 · 好生活</view>
          </view>
        </view>
        <view class="cart-fab" @click="goCart">
          <text>购物车</text>
          <view v-if="cart.count" class="cart-badge">{{ cart.count }}</view>
        </view>
      </view>
      <view class="search-box" @click="onSearch">
        <view class="search-icon"></view>
        <input
          v-model="keyword"
          class="search-input"
          placeholder="搜索心仪好物"
          placeholder-class="search-ph"
          confirm-type="search"
          @confirm="onSearch"
        />
        <text v-if="keyword" class="search-clear" @click.stop="clearSearch">×</text>
        <text v-else class="search-btn" @click.stop="onSearch">搜索</text>
      </view>
      <view class="hero-tags row">
        <text class="hero-tag">正品保障</text>
        <text class="hero-tag">全国包邮</text>
        <text class="hero-tag">7 天无理由</text>
      </view>
    </view>

    <!-- 分类横滑 -->
    <scroll-view class="category-scroll" scroll-x :show-scrollbar="false">
      <view class="category-list">
        <view
          v-for="c in ['全部', ...categories]"
          :key="c"
          class="category-pill"
          :class="{ active: (c === '全部' && !activeCategory) || c === activeCategory }"
          @click="selectCategory(c === '全部' ? '' : c)"
        >
          {{ c }}
        </view>
      </view>
    </scroll-view>

    <!-- 区块标题 -->
    <view class="section-head row-between">
      <view class="row gap-s">
        <view class="section-bar"></view>
        <text class="title-md">{{ keyword ? '搜索结果' : activeCategory || '为你精选' }}</text>
      </view>
      <text class="text-xs muted">共 {{ total }} 件</text>
    </view>

    <!-- 商品双列 -->
    <view v-if="products.length" class="product-grid">
      <ProductCard
        v-for="p in products"
        :key="p.id"
        :product="p"
        @add="addToCart"
      />
    </view>

    <!-- 骨架屏 -->
    <view v-else-if="loading && !products.length" class="product-grid">
      <view v-for="i in 4" :key="i" class="skeleton-card">
        <view class="skeleton" style="height: 260rpx"></view>
        <view class="skeleton" style="height: 28rpx; margin: 18rpx 18rpx 0"></view>
        <view class="skeleton" style="height: 28rpx; width: 50%; margin: 12rpx 18rpx 0"></view>
      </view>
    </view>

    <!-- 错误态 -->
    <view v-else-if="error" class="state">
      <view class="state-icon">!</view>
      <text>商品加载失败</text>
      <view class="btn btn-ghost" style="padding: 0 40rpx" @click="load(true)">重试</view>
    </view>

    <!-- 空态 -->
    <view v-else class="state">
      <view class="state-icon">∅</view>
      <text>没有找到相关商品</text>
    </view>

    <view v-if="loading && products.length" class="loading-more">加载中...</view>
    <view v-else-if="products.length && products.length >= total" class="loading-more">— 已经到底啦 —</view>
  </view>
</template>

<style scoped lang="scss">
.home { padding: 0 0 40rpx; }
.hero {
  position: relative;
  overflow: hidden;
  padding: 36rpx 28rpx 30rpx;
  background: linear-gradient(140deg, #2b1414 0%, #8a251e 55%, #e1251b 100%);
  border-radius: 0 0 40rpx 40rpx;
  color: #fff;
}
.hero-bg { position: absolute; inset: 0; }
.glow { position: absolute; border-radius: 50%; filter: blur(40rpx); opacity: 0.45; }
.glow-1 { width: 320rpx; height: 320rpx; background: #ff7a45; top: -120rpx; right: -80rpx; }
.glow-2 { width: 260rpx; height: 260rpx; background: #ffd166; bottom: -140rpx; left: -60rpx; opacity: 0.25; }
.hero-top, .search-box, .hero-tags { position: relative; z-index: 1; }
.brand-mark {
  width: 64rpx; height: 64rpx; border-radius: 18rpx;
  background: rgba(255,255,255,0.18); border: 2rpx solid rgba(255,255,255,0.35);
  display: flex; align-items: center; justify-content: center;
  font-size: 34rpx; font-weight: 800; margin-right: 16rpx;
}
.brand-name { font-size: 32rpx; font-weight: 800; letter-spacing: 2rpx; }
.brand-slogan { font-size: 20rpx; opacity: 0.75; margin-top: 2rpx; }
.cart-fab {
  position: relative; padding: 12rpx 24rpx; border-radius: 100rpx;
  background: rgba(255,255,255,0.16); border: 2rpx solid rgba(255,255,255,0.28);
  font-size: 24rpx;
}
.cart-badge {
  position: absolute; top: -8rpx; right: -8rpx;
  min-width: 32rpx; height: 32rpx; padding: 0 8rpx;
  border-radius: 100rpx; background: #fff; color: var(--brand);
  font-size: 20rpx; font-weight: 800;
  display: flex; align-items: center; justify-content: center;
}
.search-box {
  margin-top: 32rpx; height: 84rpx; border-radius: 42rpx;
  background: #fff; display: flex; align-items: center;
  padding: 0 12rpx 0 28rpx; box-shadow: 0 12rpx 30rpx rgba(0,0,0,0.12);
}
.search-icon {
  width: 26rpx; height: 26rpx; margin-right: 16rpx; flex-shrink: 0;
  border: 4rpx solid #b5b9bf; border-radius: 50%; position: relative;
}
.search-icon::after {
  content: ''; position: absolute; right: -10rpx; bottom: -4rpx;
  width: 16rpx; height: 4rpx; background: #b5b9bf; border-radius: 4rpx;
  transform: rotate(45deg);
}
.search-input { flex: 1; font-size: 27rpx; color: var(--ink); height: 84rpx; }
.search-ph { color: #b5b9bf; }
.search-clear { font-size: 40rpx; color: var(--muted); padding: 0 16rpx; }
.search-btn {
  padding: 16rpx 32rpx; border-radius: 42rpx; background: var(--brand);
  color: #fff; font-size: 26rpx; font-weight: 700;
}
.hero-tags { margin-top: 24rpx; gap: 28rpx; }
.hero-tag { font-size: 21rpx; opacity: 0.85; }
.hero-tag::before { content: '✓ '; color: #ffd166; }

.category-scroll { margin: 28rpx 0 8rpx; white-space: nowrap; }
.category-list { display: inline-flex; gap: 16rpx; padding: 0 24rpx; }
.category-pill {
  padding: 14rpx 30rpx; border-radius: 100rpx; background: #fff;
  color: var(--ink-2); font-size: 26rpx; box-shadow: var(--shadow);
}
.category-pill.active { background: var(--brand); color: #fff; font-weight: 700; }

.section-head { padding: 24rpx 24rpx 18rpx; }
.section-bar { width: 8rpx; height: 34rpx; border-radius: 8rpx; background: var(--brand); }
.product-grid {
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18rpx; padding: 0 24rpx;
}
.skeleton-card { background: #fff; border-radius: 20rpx; overflow: hidden; }
.loading-more { text-align: center; color: var(--muted); font-size: 22rpx; padding: 30rpx 0; }
</style>
