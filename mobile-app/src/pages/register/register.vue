<script setup lang="ts">
import { ref } from 'vue';
import { useAuthStore } from '../../stores/auth';
import { useCartStore } from '../../stores/cart';
import { ApiError } from '../../api/request';

const auth = useAuthStore();
const cart = useCartStore();

const name = ref('');
const email = ref('');
const password = ref('');
const loading = ref(false);

async function submit(): Promise<void> {
  if (!name.value || !email.value || !password.value) {
    uni.showToast({ title: '请填写完整信息', icon: 'none' });
    return;
  }
  if (password.value.length < 6) {
    uni.showToast({ title: '密码至少 6 位', icon: 'none' });
    return;
  }
  loading.value = true;
  try {
    await auth.register(name.value, email.value, password.value);
    await cart.fetch();
    uni.showToast({ title: '注册成功', icon: 'success' });
    setTimeout(() => uni.switchTab({ url: '/pages/profile/profile' }), 500);
  } catch (e) {
    uni.showToast({ title: e instanceof ApiError ? e.detail : '注册失败', icon: 'none' });
  } finally {
    loading.value = false;
  }
}

function goLogin(): void {
  uni.navigateBack();
}
</script>

<template>
  <view class="page auth-page">
    <view class="auth-hero">
      <view class="auth-mark">集</view>
      <view class="title-lg">创建账号</view>
      <view class="auth-sub">加入云集优选，开启品质生活</view>
    </view>

    <view class="surface form-card">
      <view class="field">
        <text class="field-label">昵称</text>
        <input v-model="name" class="field-input" placeholder="请输入昵称" />
      </view>
      <view class="field">
        <text class="field-label">邮箱</text>
        <input v-model="email" class="field-input" placeholder="请输入邮箱" />
      </view>
      <view class="field">
        <text class="field-label">密码</text>
        <input v-model="password" class="field-input" placeholder="至少 6 位" :password="true" />
      </view>
      <view class="btn btn-primary btn-block submit" :class="{ 'is-disabled': loading }" @click="submit">
        {{ loading ? '注册中...' : '注册' }}
      </view>
    </view>

    <view class="auth-foot" @click="goLogin">
      已有账号？<text class="link">去登录</text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.auth-page { padding: 80rpx 40rpx 60rpx; min-height: 100vh; }
.auth-hero { text-align: center; margin-bottom: 56rpx; }
.auth-mark {
  width: 110rpx; height: 110rpx; margin: 0 auto 28rpx; border-radius: 32rpx;
  background: linear-gradient(140deg, #f0736b, #e1251b); color: #fff;
  display: flex; align-items: center; justify-content: center;
  font-size: 54rpx; font-weight: 800; box-shadow: var(--shadow-brand);
}
.auth-sub { margin-top: 12rpx; color: var(--muted); font-size: 26rpx; }
.form-card { padding: 40rpx 32rpx; }
.field { margin-bottom: 32rpx; }
.field-label { display: block; font-size: 26rpx; font-weight: 600; margin-bottom: 14rpx; }
.field-input {
  width: 100%; height: 88rpx; padding: 0 24rpx; background: #f7f8fa;
  border-radius: 16rpx; font-size: 28rpx; border: 2rpx solid transparent;
}
.submit { margin-top: 8rpx; height: 92rpx; }
.auth-foot { text-align: center; margin-top: 40rpx; font-size: 27rpx; color: var(--muted); }
.link { color: var(--brand); font-weight: 700; }
</style>
