<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';

const orderNo = ref('');
const total = ref('0.00');

onLoad((options) => {
  orderNo.value = options?.orderNo ?? '';
  total.value = Number(options?.total ?? 0).toFixed(2);
});

function goOrders(): void {
  uni.navigateTo({ url: '/pages/orders/orders' });
}
function goHome(): void {
  uni.switchTab({ url: '/pages/index/index' });
}
</script>

<template>
  <view class="page success-page">
    <view class="success-icon">
      <view class="check"></view>
    </view>
    <view class="title-lg success-title">下单成功</view>
    <view class="success-sub">感谢你的信任，我们会尽快为你发货</view>

    <view class="surface order-meta">
      <view class="meta-row"><text>订单号</text><text class="meta-val">{{ orderNo }}</text></view>
      <view class="meta-row"><text>支付金额</text><view class="price">¥{{ total }}</view></view>
    </view>

    <view class="actions">
      <view class="btn btn-primary btn-block" @click="goOrders">查看我的订单</view>
      <view class="btn btn-outline btn-block" @click="goHome">继续购物</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.success-page { padding: 120rpx 40rpx 60rpx; display: flex; flex-direction: column; align-items: center; }
.success-icon {
  width: 180rpx; height: 180rpx; border-radius: 50%;
  background: linear-gradient(140deg, #52d6a0, #16a34a);
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 20rpx 50rpx rgba(22,163,74,0.28);
}
.check {
  width: 50rpx; height: 90rpx; border-right: 10rpx solid #fff; border-bottom: 10rpx solid #fff;
  transform: rotate(45deg) translate(-8rpx, -8rpx);
}
.success-title { margin-top: 44rpx; }
.success-sub { margin-top: 12rpx; color: var(--muted); font-size: 26rpx; }
.order-meta { width: 100%; padding: 16rpx 28rpx; margin-top: 60rpx; }
.meta-row { display: flex; justify-content: space-between; align-items: baseline; padding: 20rpx 0; font-size: 27rpx; border-bottom: 2rpx solid var(--line); }
.meta-row:last-child { border-bottom: 0; }
.meta-val { font-weight: 700; }
.actions { width: 100%; margin-top: 48rpx; display: flex; flex-direction: column; gap: 20rpx; }
</style>
