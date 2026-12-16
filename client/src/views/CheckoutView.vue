<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
import { ApiError } from '../api/client';
import { ordersApi } from '../api';
import { useCartStore } from '../stores/cart';
import type { CheckoutPayload } from '../types';

const router = useRouter();
const cart = useCartStore();

const formRef = ref<FormInstance>();
const loading = ref(false);
const form = reactive<CheckoutPayload>({
  receiverName: '',
  phone: '',
  address: '',
});

const rules: FormRules = {
  receiverName: [{ required: true, message: '请输入收货人', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1\d{10}$/, message: '请输入 11 位手机号', trigger: 'blur' },
  ],
  address: [{ required: true, message: '请输入收货地址', trigger: 'blur' }],
};

async function submit(): Promise<void> {
  const valid = await formRef.value?.validate().catch(() => false);
  if (!valid) return;
  if (!cart.items.length) {
    ElMessage.warning('购物车为空');
    return;
  }

  loading.value = true;
  try {
    const order = await ordersApi.checkout(form);
    cart.clear();
    ElMessage.success('下单成功');
    await router.push({
      name: 'order-success',
      query: { orderNo: order.orderNo, total: String(order.total) },
    });
  } catch (error) {
    ElMessage.error(error instanceof ApiError ? error.message : '下单失败');
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="page-section shop-container">
    <h2 class="section-title">确认订单</h2>

    <div class="checkout-layout">
      <div class="surface address-card">
        <h3>收货信息</h3>
        <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
          <el-form-item label="收货人" prop="receiverName">
            <el-input v-model="form.receiverName" placeholder="请输入姓名" />
          </el-form-item>
          <el-form-item label="手机号" prop="phone">
            <el-input v-model="form.phone" placeholder="请输入手机号" />
          </el-form-item>
          <el-form-item label="收货地址" prop="address">
            <el-input v-model="form.address" type="textarea" :rows="3" placeholder="省 / 市 / 区 / 详细地址" />
          </el-form-item>
        </el-form>
      </div>

      <aside class="surface order-card">
        <h3>订单明细</h3>
        <div v-for="line in cart.items" :key="line.id" class="order-line">
          <span class="line-name">{{ line.name }}</span>
          <span class="muted">× {{ line.quantity }}</span>
          <span class="price">¥{{ line.subtotal.toFixed(2) }}</span>
        </div>
        <div class="order-total">
          <span>应付总额</span>
          <span class="price">¥{{ cart.total.toFixed(2) }}</span>
        </div>
        <el-button
          type="primary"
          size="large"
          class="submit-btn"
          :loading="loading"
          @click="submit"
        >
          提交订单
        </el-button>
        <p class="muted tip">演示项目不会产生真实支付</p>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.checkout-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 20px;
  align-items: start;
}

.address-card,
.order-card {
  padding: 26px;
}

.address-card h3,
.order-card h3 {
  margin: 0 0 22px;
  font-size: 17px;
}

.order-line {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 60px 90px;
  gap: 8px;
  align-items: center;
  margin-bottom: 14px;
  font-size: 14px;
}

.line-name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.order-total {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding-top: 18px;
  margin-top: 8px;
  border-top: 1px solid #eef0f3;
  font-weight: 600;
}

.order-total .price {
  font-size: 24px;
}

.submit-btn {
  width: 100%;
  margin-top: 20px;
}

.tip {
  margin: 12px 0 0;
  text-align: center;
  font-size: 12px;
}

@media (max-width: 860px) {
  .checkout-layout {
    grid-template-columns: 1fr;
  }
}
</style>
