<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app';
import { useCartStore } from '../../stores/cart';
import { useAuthStore } from '../../stores/auth';
import { gradient, symbol, money } from '../../utils/visual';
import type { CartLine } from '../../api/types';
import { ApiError } from '../../api/request';

const cart = useCartStore();
const auth = useAuthStore();

async function changeQty(line: CartLine, delta: number): Promise<void> {
  const next = line.quantity + delta;
  if (next < 1) return;
  if (next > line.stock) {
    uni.showToast({ title: '库存不足', icon: 'none' });
    return;
  }
  try { await cart.update(line.id, next); }
  catch (e) { uni.showToast({ title: e instanceof ApiError ? e.detail : '更新失败', icon: 'none' }); }
}

async function remove(line: CartLine): Promise<void> {
  const res = await new Promise<boolean>((resolve) => {
    uni.showModal({
      title: '移除商品',
      content: `确定移除「${line.name}」吗？`,
      success: (r) => resolve(r.confirm),
      fail: () => resolve(false),
    });
  });
  if (!res) return;
  try {
    await cart.remove(line.id);
    uni.showToast({ title: '已移除', icon: 'success' });
  } catch { uni.showToast({ title: '移除失败', icon: 'none' }); }
}

function checkout(): void {
  if (!auth.requireLogin()) return;
  if (cart.isEmpty) {
    uni.showToast({ title: '购物车为空', icon: 'none' });
    return;
  }
  uni.navigateTo({ url: '/pages/checkout/checkout' });
}

function goHome(): void {
  uni.switchTab({ url: '/pages/index/index' });
}

onShow(() => {
  if (auth.isLoggedIn) void cart.fetch();
});
</script>

<template>
  <view class="page cart-page" :class="{ 'has-bar': !cart.isEmpty }">
    <view class="page-head row-between">
      <text class="title-lg">购物车</text>
      <text v-if="!cart.isEmpty" class="text-sm muted">{{ cart.count }} 件商品</text>
    </view>

    <template v-if="!cart.isEmpty">
      <view class="cart-list">
        <view v-for="line in cart.items" :key="line.id" class="surface line">
          <view class="cover" :style="{ background: gradient(line.productId) }">
            <text>{{ symbol(line.productId) }}</text>
          </view>
          <view class="line-main">
            <view class="line-top row-between">
              <text class="line-name ellipsis">{{ line.name }}</text>
              <text class="remove" @click="remove(line)">删除</text>
            </view>
            <text class="text-xs muted">库存 {{ line.stock }}</text>
            <view class="line-bottom row-between">
              <view class="price"><text class="price-symbol">¥</text>{{ money(line.price) }}</view>
              <view class="stepper">
                <view class="step-btn" @click="changeQty(line, -1)">−</view>
                <text class="step-val">{{ line.quantity }}</text>
                <view class="step-btn" @click="changeQty(line, 1)">＋</view>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="bottom-bar checkout-bar">
        <view class="checkout-total">
          <text class="text-xs muted">合计</text>
          <view class="price"><text class="price-symbol">¥</text>{{ money(cart.total) }}</view>
        </view>
        <view class="btn btn-primary checkout-btn" @click="checkout">去结算 ({{ cart.count }})</view>
      </view>
    </template>

    <view v-else-if="!cart.loading" class="state">
      <view class="state-icon">购</view>
      <text>购物车还是空的</text>
      <text class="text-sm muted">去挑几件心仪好物吧</text>
      <view class="btn btn-primary" style="padding: 0 48rpx; margin-top: 12rpx" @click="goHome">去逛逛</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.cart-page { padding-top: 24rpx; }
.cart-page.has-bar { padding-bottom: 200rpx; }
.page-head { margin-bottom: 24rpx; }
.cart-list { display: flex; flex-direction: column; gap: 16rpx; }
.line { display: flex; gap: 20rpx; padding: 20rpx; }
.cover {
  width: 160rpx; height: 160rpx; border-radius: 14rpx; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 56rpx; font-weight: 800;
}
.line-main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.line-name { font-size: 28rpx; font-weight: 700; max-width: 380rpx; }
.remove { font-size: 24rpx; color: var(--muted); }
.line-bottom { margin-top: auto; padding-top: 12rpx; }
.line-bottom .price { font-size: 30rpx; }
.stepper { display: flex; align-items: center; gap: 18rpx; }
.step-btn {
  width: 48rpx; height: 48rpx; border-radius: 50%; background: #f4f5f7;
  display: flex; align-items: center; justify-content: center; font-size: 30rpx;
}
.step-val { font-size: 27rpx; font-weight: 700; min-width: 36rpx; text-align: center; }
.checkout-bar { display: flex; align-items: center; gap: 24rpx; }
.checkout-total { display: flex; flex-direction: column; }
.checkout-total .price { font-size: 36rpx; }
.checkout-btn { flex: 1; height: 88rpx; }
</style>
