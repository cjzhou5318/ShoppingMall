<script setup lang="ts">
import { reactive, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { addressesApi } from '../../api';
import type { AddressInput } from '../../api/types';
import { ApiError } from '../../api/request';

const editingId = ref<number | null>(null);
const saving = ref(false);
const form = reactive<AddressInput>({
  receiverName: '',
  phone: '',
  region: '',
  detailAddress: '',
  isDefault: false,
});

onLoad(async (options) => {
  const id = options?.id ? Number(options.id) : null;
  if (id) {
    editingId.value = id;
    try {
      const list = await addressesApi.list();
      const found = list.find((a) => a.id === id);
      if (found) Object.assign(form, {
        receiverName: found.receiverName,
        phone: found.phone,
        region: found.region,
        detailAddress: found.detailAddress,
        isDefault: found.isDefault,
      });
    } catch { uni.showToast({ title: '地址加载失败', icon: 'none' }); }
  }
});

async function submit(): Promise<void> {
  if (!form.receiverName.trim()) { uni.showToast({ title: '请输入收货人', icon: 'none' }); return; }
  if (!/^1[3-9]\d{9}$/.test(form.phone)) { uni.showToast({ title: '手机号格式不正确', icon: 'none' }); return; }
  if (!form.region.trim()) { uni.showToast({ title: '请输入省 / 市 / 区', icon: 'none' }); return; }
  if (!form.detailAddress.trim()) { uni.showToast({ title: '请输入详细地址', icon: 'none' }); return; }

  saving.value = true;
  try {
    if (editingId.value === null) await addressesApi.create(form);
    else await addressesApi.update(editingId.value, form);
    uni.showToast({ title: '保存成功', icon: 'success' });
    setTimeout(() => uni.navigateBack(), 500);
  } catch (e) {
    uni.showToast({ title: e instanceof ApiError ? e.detail : '保存失败', icon: 'none' });
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <view class="page edit-page">
    <view class="surface form-card">
      <view class="field">
        <text class="field-label">收货人</text>
        <input v-model="form.receiverName" class="field-input" placeholder="请输入姓名" />
      </view>
      <view class="field">
        <text class="field-label">手机号</text>
        <input v-model="form.phone" class="field-input" placeholder="11 位手机号" type="number" />
      </view>
      <view class="field">
        <text class="field-label">省 / 市 / 区</text>
        <input v-model="form.region" class="field-input" placeholder="如：北京市 朝阳区" />
      </view>
      <view class="field">
        <text class="field-label">详细地址</text>
        <textarea v-model="form.detailAddress" class="field-textarea" placeholder="街道、门牌号、楼层等" :maxlength="200" />
      </view>
      <view class="switch-row row-between">
        <text>设为默认地址</text>
        <switch :checked="form.isDefault" color="#e1251b" @change="form.isDefault = $event.detail.value" />
      </view>
    </view>

    <view class="bottom-bar">
      <view class="btn btn-primary btn-block" :class="{ 'is-disabled': saving }" @click="submit">
        {{ saving ? '保存中...' : '保存地址' }}
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.edit-page { padding-top: 24rpx; padding-bottom: 200rpx; }
.form-card { padding: 12rpx 32rpx 32rpx; }
.field { padding: 24rpx 0; border-bottom: 2rpx solid var(--line); }
.field-label { display: block; font-size: 26rpx; font-weight: 600; margin-bottom: 14rpx; }
.field-input {
  width: 100%; height: 72rpx; font-size: 28rpx; color: var(--ink);
}
.field-textarea { width: 100%; min-height: 140rpx; font-size: 28rpx; color: var(--ink); }
.switch-row { padding: 28rpx 0 8rpx; font-size: 28rpx; }
</style>
