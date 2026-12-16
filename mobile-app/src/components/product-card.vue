<script setup lang="ts">
import { gradient, symbol, money } from '../utils/visual';
import type { Product } from '../api/types';

const props = defineProps<{ product: Product; layout?: 'grid' | 'row' }>();
const emit = defineEmits<{ (e: 'add', product: Product): void }>();

function open(): void {
  uni.navigateTo({ url: `/pages/product/detail?id=${props.product.id}` });
}
function add(): void {
  emit('add', props.product);
}
</script>

<template>
  <view class="card surface" :class="layout === 'row' ? 'is-row' : 'is-grid'" @click="open">
    <view class="cover" :style="{ background: gradient(product.id) }">
      <text class="cover-symbol">{{ symbol(product.id) }}</text>
      <text v-if="product.stock <= 0" class="sold-out">已售罄</text>
    </view>
    <view class="info">
      <text class="name clamp-2">{{ product.name }}</text>
      <view class="meta row-between">
        <view class="price">
          <text class="price-symbol">¥</text>
          <text class="price-int">{{ money(product.price).split('.')[0] }}</text>
          <text class="price-dec">.{{ money(product.price).split('.')[1] }}</text>
        </view>
        <text class="stock">库存 {{ product.stock }}</text>
      </view>
      <view class="card-foot row-between">
        <text class="tag tag-plain">{{ product.category }}</text>
        <view class="add-btn" @click.stop="add">
          <text>加入</text>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.card { overflow: hidden; }
.is-grid { display: flex; flex-direction: column; }
.is-row { display: flex; gap: 20rpx; padding: 16rpx; }
.cover {
  position: relative;
  width: 100%;
  height: 260rpx;
  border-radius: 0;
}
.is-row .cover { width: 200rpx; height: 200rpx; border-radius: 12rpx; flex-shrink: 0; }
.cover-symbol { font-size: 84rpx; text-shadow: 0 4rpx 20rpx rgba(0,0,0,0.15); }
.is-row .cover-symbol { font-size: 72rpx; }
.sold-out {
  position: absolute; right: 12rpx; top: 12rpx;
  background: rgba(0,0,0,0.6); color: #fff;
  font-size: 20rpx; padding: 4rpx 12rpx; border-radius: 100rpx;
}
.info { padding: 18rpx 18rpx 20rpx; display: flex; flex-direction: column; gap: 12rpx; flex: 1; min-width: 0; }
.is-row .info { padding: 4rpx 0; }
.name { font-size: 28rpx; font-weight: 700; color: var(--ink); line-height: 1.4; min-height: 78rpx; }
.is-row .name { min-height: auto; }
.meta { align-items: baseline; }
.stock { font-size: 20rpx; color: var(--muted); }
.card-foot { margin-top: 4rpx; }
.add-btn {
  padding: 8rpx 22rpx; border-radius: 100rpx;
  background: var(--brand-soft); color: var(--brand);
  font-size: 22rpx; font-weight: 700;
}
.add-btn:active { transform: scale(0.94); }
</style>
