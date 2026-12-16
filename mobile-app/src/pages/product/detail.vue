<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { productsApi } from '../../api';
import { useCartStore } from '../../stores/cart';
import { useAuthStore } from '../../stores/auth';
import type { Product } from '../../api/types';
import { gradient, symbol, money } from '../../utils/visual';
import { ApiError } from '../../api/request';

const cart = useCartStore();
const auth = useAuthStore();

const product = ref<Product | null>(null);
const quantity = ref(1);
const loading = ref(true);

async function load(id: number): Promise<void> {
  loading.value = true;
  try { product.value = await productsApi.detail(id); }
  catch { uni.showToast({ title: '商品不存在', icon: 'none' }); }
  finally { loading.value = false; }
}

async function addToCart(buyNow = false): Promise<void> {
  if (!auth.requireLogin()) return;
  if (!product.value) return;
  try {
    await cart.add(product.value.id, quantity.value);
    uni.showToast({ title: '已加入购物车', icon: 'success' });
    if (buyNow) setTimeout(() => uni.navigateTo({ url: '/pages/checkout/checkout' }), 400);
  } catch (e) {
    uni.showToast({ title: e instanceof ApiError ? e.detail : '加入失败', icon: 'none' });
  }
}

function onLoadHandler(options: { id?: string }): void {
  void load(Number(options.id));
}
onLoad(onLoadHandler);
</script>

<template>
  <view class="page detail">
    <view v-if="loading" class="skeleton" style="height: 700rpx; border-radius: 24rpx"></view>

    <template v-else-if="product">
      <!-- 大封面 -->
      <view class="cover-wrap surface">
        <view class="cover-big" :style="{ background: gradient(product.id) }">
          <text class="cover-symbol">{{ symbol(product.id) }}</text>
        </view>
        <view class="cover-badges">
          <text class="tag tag-brand">正品保障</text>
          <text class="tag tag-plain">{{ product.category }}</text>
        </view>
      </view>

      <!-- 价格与标题 -->
      <view class="surface price-card">
        <view class="price-row row">
          <text class="price-symbol">¥</text>
          <text class="price-int">{{ money(product.price).split('.')[0] }}</text>
          <text class="price-dec">.{{ money(product.price).split('.')[1] }}</text>
          <text class="stock-tag">库存 {{ product.stock }}</text>
        </view>
        <view class="title-lg name">{{ product.name }}</view>
        <view class="desc">{{ product.description || '精选好物，品质之选。' }}</view>
      </view>

      <!-- 服务保障 -->
      <view class="surface service-card">
        <view class="service-row"><text class="service-k">配送</text><text>全国包邮 · 预计 2-3 天送达</text></view>
        <view class="service-row"><text class="service-k">服务</text><text>7 天无理由退换 · 正品保障 · 安全下单</text></view>
        <view class="service-row">
          <text class="service-k">数量</text>
          <view class="stepper">
            <view class="step-btn" @click="quantity = Math.max(1, quantity - 1)">−</view>
            <text class="step-val">{{ quantity }}</text>
            <view class="step-btn" @click="quantity = Math.min(Math.max(product.stock, 1), quantity + 1)">＋</view>
          </view>
        </view>
      </view>

      <!-- 详情说明 -->
      <view class="surface intro-card">
        <view class="title-md intro-title">商品详情</view>
        <view class="intro-line">· 严选品质，源头直供，放心购买</view>
        <view class="intro-line">· 下单后 48 小时内闪电发货</view>
        <view class="intro-line">· 支持 7 天无理由退换，售后无忧</view>
      </view>
    </template>

    <!-- 底部购买栏 -->
    <view v-if="product" class="bottom-bar buy-bar">
      <view class="buy-info">
        <text class="text-xs muted">合计</text>
        <view class="price"><text class="price-symbol">¥</text>{{ money(product.price * quantity) }}</view>
      </view>
      <view class="buy-actions">
        <view class="btn btn-outline" @click="addToCart(false)">加入购物车</view>
        <view class="btn btn-primary" :class="{ 'is-disabled': product.stock === 0 }" @click="addToCart(true)">
          立即购买
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.detail { padding-bottom: 180rpx; }
.cover-wrap { position: relative; overflow: hidden; border-radius: 24rpx; }
.cover-big { height: 560rpx; display: flex; align-items: center; justify-content: center; }
.cover-symbol { font-size: 180rpx; color: #fff; text-shadow: 0 10rpx 40rpx rgba(0,0,0,0.18); }
.cover-badges { position: absolute; left: 24rpx; bottom: 24rpx; display: flex; gap: 12rpx; }
.price-card { padding: 28rpx; margin-top: 20rpx; }
.price-row { align-items: baseline; gap: 4rpx; }
.stock-tag { margin-left: auto; font-size: 22rpx; color: var(--muted); }
.name { margin-top: 16rpx; line-height: 1.4; }
.desc { margin-top: 14rpx; font-size: 26rpx; color: var(--ink-2); line-height: 1.6; }
.service-card { padding: 12rpx 28rpx; margin-top: 20rpx; }
.service-row { padding: 22rpx 0; display: flex; align-items: center; gap: 24rpx; font-size: 26rpx; border-bottom: 2rpx solid var(--line); }
.service-row:last-child { border-bottom: 0; }
.service-k { color: var(--muted); width: 72rpx; flex-shrink: 0; }
.stepper { display: flex; align-items: center; gap: 24rpx; margin-left: auto; }
.step-btn {
  width: 52rpx; height: 52rpx; border-radius: 50%; background: #f4f5f7;
  display: flex; align-items: center; justify-content: center; font-size: 32rpx; color: var(--ink);
}
.step-val { font-size: 28rpx; font-weight: 700; min-width: 40rpx; text-align: center; }
.intro-card { padding: 28rpx; margin-top: 20rpx; }
.intro-title { margin-bottom: 20rpx; }
.intro-line { font-size: 26rpx; color: var(--ink-2); line-height: 2; }
.buy-bar { display: flex; align-items: center; gap: 20rpx; }
.buy-info { display: flex; flex-direction: column; min-width: 150rpx; }
.buy-info .price { font-size: 32rpx; }
.buy-actions { display: flex; gap: 12rpx; flex: 1; }
.buy-actions .btn { flex: 1; height: 80rpx; font-size: 26rpx; }
</style>
