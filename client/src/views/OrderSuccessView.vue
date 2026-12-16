<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
</script>

<template>
  <div class="page-section shop-container">
    <div class="surface result-card">
      <el-result icon="success" title="下单成功" sub-title="感谢你的信任，我们会尽快为你发货">
        <template #extra>
          <div class="order-meta">
            <div>订单号：<strong>{{ route.query.orderNo }}</strong></div>
            <div>支付金额：<strong class="price">¥{{ Number(route.query.total || 0).toFixed(2) }}</strong></div>
          </div>
          <div class="actions">
            <el-button type="primary" @click="router.push({ name: 'orders' })">查看我的订单</el-button>
            <el-button @click="router.push({ name: 'home' })">继续购物</el-button>
          </div>
        </template>
      </el-result>
    </div>
  </div>
</template>

<style scoped>
.result-card {
  padding: 40px 20px;
}

.order-meta {
  margin-bottom: 24px;
  font-size: 14px;
  line-height: 2;
}

.actions {
  display: flex;
  justify-content: center;
  gap: 12px;
}
</style>
