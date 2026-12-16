<script setup lang="ts">
import { ref } from 'vue';
import { useAuthStore } from '../../stores/auth';
import { useCartStore } from '../../stores/cart';
import { ApiError } from '../../api/request';

const auth = useAuthStore();
const cart = useCartStore();

const email = ref('buyer@shop.local');
const password = ref('shop123456');
const loading = ref(false);

async function submit(): Promise<void> {
  if (!email.value || !password.value) {
    uni.showToast({ title: '请填写邮箱和密码', icon: 'none' });
    return;
  }
  loading.value = true;
  try {
    await auth.login(email.value, password.value);
    await cart.fetch();
    uni.showToast({ title: `欢迎回来，${auth.user?.name}`, icon: 'success' });
    setTimeout(() => uni.switchTab({ url: '/pages/profile/profile' }), 500);
  } catch (e) {
    uni.showToast({ title: e instanceof ApiError ? e.detail : '登录失败', icon: 'none' });
  } finally {
    loading.value = false;
  }
}

function goRegister(): void {
  uni.navigateTo({ url: '/pages/register/register' });
}
</script>

<template>
  <view class="page auth-page">
    <view class="auth-hero">
      <view class="auth-mark">集</view>
      <view class="title-lg">欢迎回来</view>
      <view class="auth-sub">登录后即可下单、管理订单与收货地址</view>
    </view>

    <view class="surface form-card">
      <view class="field">
        <text class="field-label">邮箱</text>
        <input v-model="email" class="field-input" placeholder="请输入邮箱" type="text" />
      </view>
      <view class="field">
        <text class="field-label">密码</text>
        <input v-model="password" class="field-input" placeholder="请输入密码" :password="true" />
      </view>
      <view class="btn btn-primary btn-block submit" :class="{ 'is-disabled': loading }" @click="submit">
        {{ loading ? '登录中...' : '登录' }}
      </view>
      <view class="demo-tip">
        <text class="text-xs">演示账号 buyer@shop.local / shop123456</text>
        <text class="text-xs">管理员 admin@shop.local（同密码）</text>
      </view>
    </view>

    <view class="auth-foot" @click="goRegister">
      还没有账号？<text class="link">立即注册</text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.auth-page { padding: 80rpx 40rpx 60rpx; min-height: 100vh; }
.auth-hero { text-align: center; margin-bottom: 60rpx; }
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
.demo-tip {
  margin-top: 28rpx; padding: 20rpx 24rpx; background: var(--brand-soft);
  border-radius: 14rpx; display: flex; flex-direction: column; gap: 8rpx; color: var(--brand);
}
.auth-foot { text-align: center; margin-top: 40rpx; font-size: 27rpx; color: var(--muted); }
.link { color: var(--brand); font-weight: 700; }
</style>
