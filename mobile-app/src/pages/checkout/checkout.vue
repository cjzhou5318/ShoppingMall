<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { addressesApi, ordersApi } from '../../api';
import { useCartStore } from '../../stores/cart';
import type { Address } from '../../api/types';
import { gradient, symbol, money } from '../../utils/visual';
import { ApiError } from '../../api/request';

const cart = useCartStore();

const addresses = ref<Address[]>([]);
const selected = ref<Address | null>(null);
const loading = ref(false);
const submitting = ref(false);

async function load(): Promise<void> {
  try {
    addresses.value = await addressesApi.list();
    selected.value = addresses.value.find((a) => a.isDefault) ?? addresses.value[0] ?? null;
  } catch { /* 忽略，允许手动填写 */ }
}

function chooseAddress(): void {
  if (!addresses.value.length) {
    uni.navigateTo({ url: '/pages/address-edit/address-edit' });
    return;
  }
  const items = addresses.value.map((a) => `${a.receiverName} ${a.phone}\n${a.region} ${a.detailAddress}${a.isDefault ? '（默认）' : ''}`);
  uni.showActionSheet({
    itemList: items,
    success: (res) => { selected.value = addresses.value[res.tapIndex]; },
    fail: () => {},
  });
}

async function submit(): Promise<void> {
  if (!selected.value) {
    uni.showToast({ title: '请先选择或添加收货地址', icon: 'none' });
    return;
  }
  if (cart.isEmpty) {
    uni.showToast({ title: '购物车为空', icon: 'none' });
    return;
  }
  submitting.value = true;
  try {
    const order = await ordersApi.checkout({
      receiverName: selected.value.receiverName,
      phone: selected.value.phone,
      address: `${selected.value.region} ${selected.value.detailAddress}`,
    });
    cart.clear();
    uni.showToast({ title: '下单成功', icon: 'success' });
    setTimeout(() => {
      uni.redirectTo({
        url: `/pages/order-success/order-success?orderNo=${order.orderNo}&total=${order.total}`,
      });
    }, 500);
  } catch (e) {
    uni.showToast({ title: e instanceof ApiError ? e.detail : '下单失败', icon: 'none' });
  } finally {
    submitting.value = false;
  }
}

onLoad(() => { void load(); });
</script>

<template>
  <view class="page checkout-page">
    <view class="page-head"><text class="title-lg">确认订单</text></view>

    <!-- 收货地址 -->
    <view class="surface address-card" @click="chooseAddress">
      <view v-if="selected" class="address-fill">
        <view class="row gap-m">
          <text class="title-md">{{ selected.receiverName }}</text>
          <text class="text-sm muted">{{ selected.phone }}</text>
          <text v-if="selected.isDefault" class="tag tag-brand">默认</text>
        </view>
        <view class="address-detail">{{ selected.region }} {{ selected.detailAddress }}</view>
      </view>
      <view v-else class="address-empty">
        <text class="title-md">请选择收货地址</text>
        <text class="text-xs muted">点击添加或选择地址</text>
      </view>
      <text class="chevron">›</text>
    </view>

    <!-- 商品清单 -->
    <view class="surface goods-card">
      <view class="card-title">商品清单 <text class="text-xs muted">共 {{ cart.count }} 件</text></view>
      <view v-for="line in cart.items" :key="line.id" class="goods-line">
        <view class="thumb" :style="{ background: gradient(line.productId) }">{{ symbol(line.productId) }}</view>
        <view class="goods-info">
          <text class="goods-name ellipsis">{{ line.name }}</text>
          <text class="text-xs muted">× {{ line.quantity }}</text>
        </view>
        <view class="price">¥{{ money(line.subtotal) }}</view>
      </view>
    </view>

    <!-- 金额明细 -->
    <view class="surface amount-card">
      <view class="amount-row"><text>商品金额</text><text>¥{{ money(cart.total) }}</text></view>
      <view class="amount-row"><text>运费</text><text class="free">免运费</text></view>
      <view class="amount-row total"><text>应付总额</text><view class="price">¥{{ money(cart.total) }}</view></view>
    </view>

    <view class="tip">演示项目不会产生真实支付，提交即完成下单</view>

    <!-- 底部提交 -->
    <view class="bottom-bar submit-bar">
      <view class="submit-total">
        <text class="text-xs muted">应付</text>
        <view class="price"><text class="price-symbol">¥</text>{{ money(cart.total) }}</view>
      </view>
      <view
        class="btn btn-primary submit-btn"
        :class="{ 'is-disabled': submitting }"
        @click="submit"
      >
        {{ submitting ? '提交中...' : '提交订单' }}
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.checkout-page { padding-top: 24rpx; padding-bottom: 200rpx; }
.page-head { margin-bottom: 24rpx; }
.address-card { padding: 28rpx; display: flex; align-items: center; position: relative; margin-bottom: 20rpx; }
.address-fill, .address-empty { flex: 1; min-width: 0; }
.address-detail { margin-top: 12rpx; color: var(--ink-2); font-size: 26rpx; }
.address-empty { display: flex; flex-direction: column; gap: 8rpx; }
.chevron { font-size: 48rpx; color: var(--muted); margin-left: 16rpx; }
.goods-card { padding: 28rpx; margin-bottom: 20rpx; }
.card-title { font-size: 30rpx; font-weight: 700; margin-bottom: 20rpx; }
.card-title .text-xs { font-weight: 400; margin-left: 12rpx; }
.goods-line { display: flex; align-items: center; gap: 18rpx; padding: 16rpx 0; border-bottom: 2rpx solid var(--line); }
.goods-line:last-child { border-bottom: 0; }
.thumb {
  width: 100rpx; height: 100rpx; border-radius: 12rpx; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 40rpx; font-weight: 800;
}
.goods-info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8rpx; }
.goods-name { font-size: 27rpx; font-weight: 600; }
.goods-line .price { font-size: 28rpx; }
.amount-card { padding: 12rpx 28rpx; margin-bottom: 24rpx; }
.amount-row { display: flex; justify-content: space-between; padding: 18rpx 0; font-size: 27rpx; color: var(--ink-2); }
.free { color: var(--success); }
.amount-row.total { border-top: 2rpx solid var(--line); align-items: baseline; color: var(--ink); font-weight: 700; }
.amount-row.total .price { font-size: 36rpx; }
.tip { text-align: center; font-size: 22rpx; color: var(--muted); }
.submit-bar { display: flex; align-items: center; gap: 24rpx; }
.submit-total { display: flex; flex-direction: column; }
.submit-total .price { font-size: 36rpx; }
.submit-btn { flex: 1; height: 88rpx; }
</style>
