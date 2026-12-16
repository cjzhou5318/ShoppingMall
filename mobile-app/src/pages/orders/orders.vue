<script setup lang="ts">
import { ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { ordersApi } from '../../api';
import type { Order } from '../../api/types';
import { gradient, symbol, statusLabel, formatDate, money } from '../../utils/visual';

const orders = ref<Order[]>([]);
const loading = ref(true);

async function load(): Promise<void> {
  loading.value = true;
  try { orders.value = await ordersApi.list(); }
  finally { loading.value = false; }
}

function goHome(): void {
  uni.switchTab({ url: '/pages/index/index' });
}

onShow(() => { void load(); });
</script>

<template>
  <view class="page orders-page">
    <view class="page-head"><text class="title-lg">我的订单</text></view>

    <view v-if="loading" class="loading-list">
      <view v-for="i in 2" :key="i" class="skeleton" style="height: 300rpx; margin-bottom: 20rpx"></view>
    </view>

    <view v-else-if="orders.length" class="order-list">
      <view v-for="order in orders" :key="order.id" class="surface order-card">
        <view class="order-head row-between">
          <view class="col gap-s">
            <text class="text-xs muted">{{ formatDate(order.createdAt) }}</text>
            <text class="order-no">{{ order.orderNo }}</text>
          </view>
          <text class="tag tag-brand">{{ statusLabel(order.status) }}</text>
        </view>
        <view class="order-body">
          <view v-for="item in order.items" :key="item.id" class="order-item">
            <view class="thumb" :style="{ background: gradient(item.productId ?? 0) }">{{ symbol(item.productId ?? 0) }}</view>
            <view class="item-info">
              <text class="item-name ellipsis">{{ item.productName }}</text>
              <text class="text-xs muted">× {{ item.quantity }}</text>
            </view>
            <view class="price">¥{{ money(item.unitPrice) }}</view>
          </view>
        </view>
        <view class="order-foot row-between">
          <text class="text-xs muted">共 {{ order.items.length }} 种商品</text>
          <view class="row gap-s"><text class="text-xs">实付</text><view class="price">¥{{ money(order.total) }}</view></view>
        </view>
      </view>
    </view>

    <view v-else class="state">
      <view class="state-icon">单</view>
      <text>还没有订单</text>
      <text class="text-sm muted">去挑些好物，开启第一单吧</text>
      <view class="btn btn-primary" style="padding: 0 48rpx; margin-top: 12rpx" @click="goHome">去逛逛</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.orders-page { padding-top: 24rpx; }
.page-head { margin-bottom: 24rpx; }
.order-list { display: flex; flex-direction: column; gap: 20rpx; }
.order-card { padding: 24rpx; }
.order-head { padding-bottom: 20rpx; border-bottom: 2rpx solid var(--line); align-items: flex-start; }
.order-no { font-size: 24rpx; font-weight: 600; }
.order-body { padding: 12rpx 0; }
.order-item { display: flex; align-items: center; gap: 16rpx; padding: 12rpx 0; }
.thumb {
  width: 88rpx; height: 88rpx; border-radius: 12rpx; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 36rpx; font-weight: 800;
}
.item-info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6rpx; }
.item-name { font-size: 27rpx; font-weight: 600; }
.order-foot { padding-top: 18rpx; border-top: 2rpx solid var(--line); }
.order-foot .price { font-size: 30rpx; }
</style>
