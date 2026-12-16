<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import type { Order } from '../types';
import { ordersApi } from '../api';

const router = useRouter();
const orders = ref<Order[]>([]);
const loading = ref(false);

const STATUS_LABEL: Record<string, string> = {
  pending: '待处理',
  confirmed: '已确认',
  shipped: '已发货',
  delivered: '已完成',
  cancelled: '已取消',
};

function statusLabel(status: string): string {
  return STATUS_LABEL[status] ?? status;
}

function formatDate(value: string): string {
  return new Date(value).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

async function load(): Promise<void> {
  loading.value = true;
  try {
    orders.value = await ordersApi.list();
  } catch {
    ElMessage.error('订单加载失败');
  } finally {
    loading.value = false;
  }
}

onMounted(load);
</script>

<template>
  <div v-loading="loading" class="page-section shop-container">
    <h2 class="section-title">我的订单</h2>

    <div v-if="orders.length" class="order-list">
      <div v-for="order in orders" :key="order.id" class="surface order-card">
        <div class="order-head">
          <div>
            <span class="muted">订单号</span>
            <strong>{{ order.orderNo }}</strong>
          </div>
          <div>
            <span class="muted">下单时间</span>
            <span>{{ formatDate(order.createdAt) }}</span>
          </div>
          <el-tag type="warning" effect="plain">{{ statusLabel(order.status) }}</el-tag>
        </div>

        <div class="order-body">
          <div v-for="item in order.items" :key="item.id" class="order-item">
            <div class="item-thumb">{{ item.productName.slice(0, 1) }}</div>
            <div class="item-name">{{ item.productName }}</div>
            <div class="muted">× {{ item.quantity }}</div>
            <div class="price">¥{{ item.unitPrice.toFixed(2) }}</div>
          </div>
        </div>

        <div class="order-foot">
          <span v-if="order.receiverName" class="muted">收货人：{{ order.receiverName }}</span>
          <span>共 {{ order.items.length }} 种商品</span>
          <span>实付 <strong class="price">¥{{ order.total.toFixed(2) }}</strong></span>
        </div>
      </div>
    </div>

    <el-card v-else class="surface empty-card" shadow="never">
      <el-empty description="还没有订单，去挑些好物吧">
        <el-button type="primary" @click="router.push({ name: 'home' })">去逛逛</el-button>
      </el-empty>
    </el-card>
  </div>
</template>

<style scoped>
.order-list {
  display: grid;
  gap: 16px;
}

.order-card {
  padding: 20px 24px;
}

.order-head {
  display: flex;
  align-items: center;
  gap: 24px;
  padding-bottom: 14px;
  border-bottom: 1px solid #eef0f3;
  font-size: 13px;
}

.order-head .muted {
  margin-right: 8px;
}

.order-head .el-tag {
  margin-left: auto;
}

.order-body {
  padding: 14px 0;
}

.order-item {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr) 60px 90px;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
  font-size: 14px;
}

.item-thumb {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 8px;
  background: linear-gradient(135deg, #f857a6, #ff5858);
  color: #fff;
  font-weight: 700;
}

.item-name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.order-foot {
  display: flex;
  gap: 24px;
  align-items: center;
  padding-top: 14px;
  border-top: 1px solid #eef0f3;
  font-size: 13px;
}

.order-foot span:last-child {
  margin-left: auto;
}

.empty-card {
  padding: 40px;
}

@media (max-width: 700px) {
  .order-head {
    flex-wrap: wrap;
    gap: 8px 16px;
  }
}
</style>
