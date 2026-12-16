<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { ApiError } from '../api/client';
import { useCartStore } from '../stores/cart';
import type { CartLine } from '../types';

const router = useRouter();
const cart = useCartStore();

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

function showError(error: unknown, fallback: string): void {
  ElMessage.error(error instanceof ApiError ? error.message : fallback);
}

async function onQuantityChange(line: CartLine, value: unknown): Promise<void> {
  const quantity = Number(value);
  if (!quantity || quantity === line.quantity) return;
  try {
    await cart.update(line.id, quantity);
  } catch (error) {
    showError(error, '更新数量失败');
    await cart.fetch();
  }
}

async function remove(line: CartLine): Promise<void> {
  try {
    await cart.remove(line.id);
    ElMessage.success('已从购物车移除');
  } catch (error) {
    showError(error, '移除失败');
  }
}

onMounted(() => void cart.fetch());
</script>

<template>
  <div v-loading="cart.loading" class="page-section shop-container">
    <h2 class="section-title">我的购物车 <span class="muted">（{{ cart.count }} 件）</span></h2>

    <div v-if="cart.items.length" class="cart-layout">
      <div class="cart-lines surface">
        <div v-for="line in cart.items" :key="line.id" class="cart-line">
          <router-link :to="{ name: 'product-detail', params: { id: line.productId } }">
            <div class="cart-cover" :style="{ background: gradient(line.productId) }">
              {{ line.name.slice(0, 1) }}
            </div>
          </router-link>

          <div class="line-info">
            <router-link class="line-name" :to="{ name: 'product-detail', params: { id: line.productId } }">
              {{ line.name }}
            </router-link>
            <div class="muted line-stock">库存 {{ line.stock }} 件</div>
          </div>

          <div class="price line-price">¥{{ line.price.toFixed(2) }}</div>

          <el-input-number
            :model-value="line.quantity"
            :min="1"
            :max="Math.max(line.stock, 1)"
            size="small"
            @change="(value: number | undefined) => onQuantityChange(line, value ?? 1)"
          />

          <div class="price line-subtotal">¥{{ line.subtotal.toFixed(2) }}</div>

          <el-button text type="danger" @click="remove(line)">删除</el-button>
        </div>
      </div>

      <aside class="cart-summary surface">
        <h3>订单小结</h3>
        <div class="summary-row">
          <span class="muted">商品件数</span>
          <span>{{ cart.count }}</span>
        </div>
        <div class="summary-row">
          <span class="muted">运费</span>
          <span>免费</span>
        </div>
        <div class="summary-total">
          <span>合计</span>
          <span class="price">¥{{ cart.total.toFixed(2) }}</span>
        </div>
        <el-button type="primary" size="large" class="checkout-btn" @click="router.push({ name: 'checkout' })">
          去结算
        </el-button>
      </aside>
    </div>

    <el-card v-else class="empty-card surface" shadow="never">
      <el-empty description="购物车还是空的，去挑几件好物吧">
        <el-button type="primary" @click="router.push({ name: 'home' })">去逛逛</el-button>
      </el-empty>
    </el-card>
  </div>
</template>

<style scoped>
.cart-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 20px;
  align-items: start;
}

.cart-lines {
  padding: 8px 20px;
}

.cart-line {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr) 90px 120px 100px 50px;
  align-items: center;
  gap: 16px;
  padding: 18px 0;
  border-bottom: 1px solid #f0f1f3;
}

.cart-line:last-child {
  border-bottom: none;
}

.cart-cover {
  display: grid;
  place-items: center;
  width: 72px;
  height: 72px;
  border-radius: 10px;
  color: #fff;
  font-size: 26px;
  font-weight: 800;
}

.line-name {
  display: block;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.line-stock {
  font-size: 12px;
  margin-top: 6px;
}

.line-subtotal {
  font-size: 16px;
}

.cart-summary {
  padding: 22px;
  position: sticky;
  top: 90px;
}

.cart-summary h3 {
  margin: 0 0 20px;
  font-size: 17px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 14px;
  font-size: 14px;
}

.summary-total {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding: 16px 0;
  margin-top: 8px;
  border-top: 1px solid #eef0f3;
  font-weight: 600;
}

.summary-total .price {
  font-size: 24px;
}

.checkout-btn {
  width: 100%;
  margin-top: 10px;
}

.empty-card {
  padding: 40px;
}

@media (max-width: 900px) {
  .cart-layout {
    grid-template-columns: 1fr;
  }
  .cart-line {
    grid-template-columns: 60px minmax(0, 1fr) 80px;
    gap: 10px;
  }
  .cart-cover {
    width: 60px;
    height: 60px;
  }
  .line-price,
  .line-subtotal {
    display: none;
  }
}
</style>
