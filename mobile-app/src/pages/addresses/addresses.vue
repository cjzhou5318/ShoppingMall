<script setup lang="ts">
import { ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { addressesApi } from '../../api';
import type { Address } from '../../api/types';
import { ApiError } from '../../api/request';

const list = ref<Address[]>([]);
const loading = ref(true);

async function load(): Promise<void> {
  loading.value = true;
  try { list.value = await addressesApi.list(); }
  catch { uni.showToast({ title: '地址加载失败', icon: 'none' }); }
  finally { loading.value = false; }
}

function add(): void {
  uni.navigateTo({ url: '/pages/address-edit/address-edit' });
}

function edit(a: Address): void {
  uni.navigateTo({ url: `/pages/address-edit/address-edit?id=${a.id}` });
}

async function setDefault(a: Address): Promise<void> {
  if (a.isDefault) return;
  try {
    await addressesApi.setDefault(a.id);
    uni.showToast({ title: '已设为默认', icon: 'success' });
    await load();
  } catch (e) {
    uni.showToast({ title: e instanceof ApiError ? e.detail : '操作失败', icon: 'none' });
  }
}

async function remove(a: Address): Promise<void> {
  const ok = await new Promise<boolean>((resolve) => {
    uni.showModal({
      title: '删除地址',
      content: `确定删除「${a.receiverName}」的收货地址吗？`,
      success: (r) => resolve(r.confirm),
      fail: () => resolve(false),
    });
  });
  if (!ok) return;
  try {
    await addressesApi.remove(a.id);
    uni.showToast({ title: '已删除', icon: 'success' });
    await load();
  } catch { uni.showToast({ title: '删除失败', icon: 'none' }); }
}

onShow(() => { void load(); });
</script>

<template>
  <view class="page addresses-page">
    <view class="page-head row-between">
      <text class="title-lg">收货地址</text>
      <text class="text-sm muted">{{ list.length }} 个地址</text>
    </view>

    <view v-if="loading" class="loading-list">
      <view v-for="i in 2" :key="i" class="skeleton" style="height: 200rpx; margin-bottom: 20rpx"></view>
    </view>

    <view v-else-if="list.length" class="address-list">
      <view v-for="a in list" :key="a.id" class="surface address-card">
        <view class="address-main" @click="edit(a)">
          <view class="row gap-m">
            <text class="name">{{ a.receiverName }}</text>
            <text class="text-sm muted">{{ a.phone }}</text>
            <text v-if="a.isDefault" class="tag tag-brand">默认</text>
          </view>
          <view class="detail">{{ a.region }} {{ a.detailAddress }}</view>
        </view>
        <view class="address-actions row">
          <view v-if="!a.isDefault" class="action" @click="setDefault(a)">设为默认</view>
          <view class="action" @click="edit(a)">编辑</view>
          <view class="action danger" @click="remove(a)">删除</view>
        </view>
      </view>
    </view>

    <view v-else class="state">
      <view class="state-icon">址</view>
      <text>还没有收货地址</text>
      <text class="text-sm muted">添加一个地址，下单更快捷</text>
    </view>

    <view class="bottom-bar">
      <view class="btn btn-primary btn-block" @click="add">新增收货地址</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.addresses-page { padding-top: 24rpx; padding-bottom: 200rpx; }
.page-head { margin-bottom: 24rpx; }
.address-list { display: flex; flex-direction: column; gap: 20rpx; }
.address-card { padding: 24rpx 28rpx; }
.address-main { padding-bottom: 18rpx; }
.name { font-size: 30rpx; font-weight: 700; }
.detail { margin-top: 12rpx; color: var(--ink-2); font-size: 26rpx; line-height: 1.5; }
.address-actions { justify-content: flex-end; gap: 12rpx; padding-top: 16rpx; border-top: 2rpx solid var(--line); }
.action { font-size: 24rpx; color: var(--ink-2); padding: 8rpx 20rpx; border-radius: 100rpx; background: #f6f7f9; }
.action.danger { color: var(--brand); background: var(--brand-soft); }
</style>
