<script setup lang="ts">
import { computed } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { useAuthStore } from '../../stores/auth';
import { useCartStore } from '../../stores/cart';

const auth = useAuthStore();
const cart = useCartStore();

const displayName = computed(() => auth.user?.name ?? '未登录');
const displayEmail = computed(() => auth.user?.email ?? '登录后享受更多服务');

function navigate(url: string, needAuth = true): void {
  if (needAuth && !auth.isLoggedIn) {
    uni.navigateTo({ url: '/pages/login/login' });
    return;
  }
  uni.navigateTo({ url });
}

function goCart(): void {
  uni.switchTab({ url: '/pages/cart/cart' });
}

function goLogin(): void {
  uni.navigateTo({ url: '/pages/login/login' });
}

function logout(): void {
  uni.showModal({
    title: '退出登录',
    content: '确定要退出当前账号吗？',
    success: async (res) => {
      if (!res.confirm) return;
      await auth.logout();
      cart.clear();
      uni.showToast({ title: '已退出登录', icon: 'success' });
    },
  });
}

onShow(() => {
  if (auth.isLoggedIn) void cart.fetch();
});
</script>

<template>
  <view class="page profile-page">
    <!-- 用户头部 -->
    <view class="profile-hero">
      <view class="hero-glow"></view>
      <view class="user-row row" @click="!auth.isLoggedIn && goLogin()">
        <view class="avatar">{{ displayName.slice(0, 1) }}</view>
        <view class="user-meta">
          <view class="user-name">{{ displayName }}</view>
          <view class="user-email">{{ displayEmail }}</view>
        </view>
        <text v-if="auth.user?.role === 'admin'" class="admin-tag">管理员</text>
        <text v-else class="arrow">›</text>
      </view>
      <view class="stats row">
        <view class="stat" @click="navigate('/pages/orders/orders')">
          <text class="stat-num">{{ cart.count }}</text>
          <text class="stat-label">购物车</text>
        </view>
        <view class="stat" @click="navigate('/pages/orders/orders')">
          <text class="stat-label">我的订单</text>
          <text class="stat-label">></text>
        </view>
      </view>
    </view>

    <!-- 功能入口 -->
    <view class="surface entry-card">
      <view class="entry" @click="navigate('/pages/orders/orders')">
        <view class="entry-icon icon-order"><text>单</text></view>
        <text class="entry-label">我的订单</text>
        <text class="arrow">›</text>
      </view>
      <view class="entry" @click="navigate('/pages/addresses/addresses')">
        <view class="entry-icon icon-addr"><text>址</text></view>
        <text class="entry-label">地址管理</text>
        <text class="arrow">›</text>
      </view>
      <view class="entry" @click="goCart">
        <view class="entry-icon icon-cart"><text>购</text></view>
        <text class="entry-label">购物车</text>
        <text class="arrow">›</text>
      </view>
      <view class="entry" @click="navigate('/pages/register/register', false)">
        <view class="entry-icon icon-user"><text>册</text></view>
        <text class="entry-label">注册新账号</text>
        <text class="arrow">›</text>
      </view>
    </view>

    <view v-if="auth.isLoggedIn" class="btn btn-outline btn-block logout" @click="logout">退出登录</view>
    <view class="version">云集优选 · 全栈演示 v1.0</view>
  </view>
</template>

<style scoped lang="scss">
.profile-page { padding-top: 0; }
.profile-hero {
  position: relative; overflow: hidden;
  margin: 0 -24rpx 24rpx; padding: 56rpx 40rpx 40rpx;
  background: linear-gradient(140deg, #2b1414, #8a251e 60%, #e1251b);
  border-radius: 0 0 44rpx 44rpx; color: #fff;
}
.hero-glow { position: absolute; width: 300rpx; height: 300rpx; border-radius: 50%; background: #ff7a45; filter: blur(60rpx); opacity: 0.3; top: -120rpx; right: -60rpx; }
.user-row, .stats { position: relative; z-index: 1; }
.avatar {
  width: 108rpx; height: 108rpx; border-radius: 50%; flex-shrink: 0;
  background: rgba(255,255,255,0.2); border: 4rpx solid rgba(255,255,255,0.4);
  display: flex; align-items: center; justify-content: center;
  font-size: 48rpx; font-weight: 800; margin-right: 24rpx;
}
.user-meta { flex: 1; min-width: 0; }
.user-name { font-size: 36rpx; font-weight: 800; }
.user-email { font-size: 23rpx; opacity: 0.75; margin-top: 6rpx; }
.admin-tag { font-size: 20rpx; padding: 6rpx 16rpx; border-radius: 100rpx; background: rgba(255,255,255,0.2); }
.arrow { font-size: 44rpx; opacity: 0.6; }
.stats { margin-top: 40rpx; }
.stat { display: flex; flex-direction: column; gap: 6rpx; margin-right: 80rpx; }
.stat-num { font-size: 40rpx; font-weight: 800; }
.stat-label { font-size: 22rpx; opacity: 0.8; }
.entry-card { padding: 8rpx 28rpx; }
.entry { display: flex; align-items: center; gap: 20rpx; padding: 28rpx 0; border-bottom: 2rpx solid var(--line); }
.entry:last-child { border-bottom: 0; }
.entry-icon {
  width: 64rpx; height: 64rpx; border-radius: 18rpx; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  font-size: 28rpx; font-weight: 800;
}
.icon-order { background: #fff1f0; color: var(--brand); }
.icon-addr { background: #e8f4ff; color: #2b7fff; }
.icon-cart { background: #fff4e5; color: #d97706; }
.icon-user { background: #eafaf0; color: var(--success); }
.entry-label { flex: 1; font-size: 28rpx; font-weight: 600; }
.logout { margin-top: 32rpx; height: 88rpx; }
.version { text-align: center; font-size: 20rpx; color: var(--muted); margin-top: 32rpx; }
</style>
