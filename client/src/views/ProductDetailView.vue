<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { ApiError } from '../api/client';
import { productsApi } from '../api';
import { useCartStore } from '../stores/cart';
import type { Product } from '../types';

const props = defineProps<{ id: string }>();

const router = useRouter();
const cart = useCartStore();
const product = ref<Product | null>(null);
const loading = ref(false);
const quantity = ref(1);

const GRADIENTS = [
  'linear-gradient(135deg,#f857a6,#ff5858)',
  'linear-gradient(135deg,#667eea,#764ba2)',
  'linear-gradient(135deg,#11998e,#38ef7d)',
  'linear-gradient(135deg,#f7971e,#ffd200)',
  'linear-gradient(135deg,#2193b0,#6dd5ed)',
  'linear-gradient(135deg,#8e2de2,#4a00e0)',
];

function gradient(id: number): string {
  return GRADIENTS[id % GRADIENTS.length];
}

async function load(): Promise<void> {
  loading.value = true;
  try {
    product.value = await productsApi.detail(Number(props.id));
  } catch {
    ElMessage.error('商品不存在或已下架');
  } finally {
    loading.value = false;
  }
}

async function addToCart(thenCheckout = false): Promise<void> {
  if (!product.value) return;
  try {
    await cart.add(product.value.id, quantity.value);
    ElMessage.success('已加入购物车');
    if (thenCheckout) await router.push({ name: 'checkout' });
  } catch (error) {
    ElMessage.error(error instanceof ApiError ? error.message : '加入购物车失败');
  }
}

onMounted(load);
</script>

<template>
  <div v-loading="loading" class="page-section shop-container">
    <el-breadcrumb separator="/" class="breadcrumb">
      <el-breadcrumb-item :to="{ name: 'home' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item v-if="product">{{ product.category }}</el-breadcrumb-item>
      <el-breadcrumb-item v-if="product">{{ product.name }}</el-breadcrumb-item>
    </el-breadcrumb>

    <div v-if="product" class="detail-grid surface">
      <div class="product-cover product-cover--detail" :style="{ background: gradient(product.id) }">
        {{ product.name.slice(0, 1) }}
      </div>

      <div class="detail-info">
        <div class="detail-tags">
          <el-tag type="danger" effect="dark" size="small">正品保障</el-tag>
          <el-tag size="small">{{ product.category }}</el-tag>
        </div>
        <h1>{{ product.name }}</h1>
        <div class="detail-price price">¥{{ product.price.toFixed(2) }}</div>
        <p class="detail-desc">{{ product.description }}</p>

        <div class="detail-row">
          <span class="muted">配送</span>
          <span>全国包邮 · 预计 2-3 天送达</span>
        </div>
        <div class="detail-row">
          <span class="muted">库存</span>
          <span>{{ product.stock > 0 ? `${product.stock} 件可售` : '暂时售罄' }}</span>
        </div>

        <div class="detail-row quantity-row">
          <span class="muted">数量</span>
          <el-input-number v-model="quantity" :min="1" :max="Math.max(product.stock, 1)" size="large" />
        </div>

        <div class="detail-actions">
          <el-button type="primary" size="large" :disabled="product.stock === 0" @click="addToCart(false)">
            加入购物车
          </el-button>
          <el-button size="large" :disabled="product.stock === 0" @click="addToCart(true)">
            立即购买
          </el-button>
        </div>

        <div class="assurance">
          <span>✓ 7 天无理由退换</span>
          <span>✓ 正品保障</span>
          <span>✓ 安全支付</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.breadcrumb {
  margin-bottom: 18px;
}

.detail-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 42px;
  padding: 32px;
}

.detail-info h1 {
  margin: 16px 0 14px;
  font-size: 28px;
}

.detail-tags {
  display: flex;
  gap: 8px;
}

.detail-price {
  font-size: 36px;
  line-height: 1.2;
  padding-bottom: 20px;
  border-bottom: 1px solid #eef0f3;
}

.detail-desc {
  margin: 20px 0 26px;
  font-size: 15px;
  line-height: 1.8;
  color: #4b5563;
}

.detail-row {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 16px;
  font-size: 14px;
}

.detail-row .muted {
  min-width: 42px;
}

.quantity-row {
  margin: 24px 0 28px;
}

.detail-actions {
  display: flex;
  gap: 12px;
}

.detail-actions .el-button {
  flex: 1;
}

.assurance {
  display: flex;
  gap: 18px;
  margin-top: 26px;
  padding-top: 20px;
  border-top: 1px solid #eef0f3;
  color: var(--shop-muted);
  font-size: 13px;
}

@media (max-width: 860px) {
  .detail-grid {
    grid-template-columns: 1fr;
    padding: 18px;
    gap: 24px;
  }
}
</style>
