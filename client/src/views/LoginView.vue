<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
import { ApiError } from '../api/client';
import { useAuthStore } from '../stores/auth';
import { useCartStore } from '../stores/cart';
import type { Credentials } from '../types';

const router = useRouter();
const route = useRoute();
const auth = useAuthStore();
const cart = useCartStore();

const formRef = ref<FormInstance>();
const loading = ref(false);
const form = reactive<Credentials>({
  email: 'buyer@shop.local',
  password: 'shop123456',
});

const rules: FormRules = {
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '邮箱格式不正确', trigger: 'blur' },
  ],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
};

async function submit(): Promise<void> {
  const valid = await formRef.value?.validate().catch(() => false);
  if (!valid) return;

  loading.value = true;
  try {
    await auth.login(form);
    await cart.fetch();
    ElMessage.success(`欢迎回来，${auth.user?.name}`);
    const redirect = route.query.redirect;
    router.push(typeof redirect === 'string' ? redirect : { name: 'home' });
  } catch (error) {
    ElMessage.error(error instanceof ApiError ? error.message : '登录失败');
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="auth-page">
    <el-card class="auth-card surface" shadow="never">
      <h1 class="auth-title">欢迎回来</h1>
      <p class="auth-subtitle">登录后即可下单并管理你的订单</p>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        @keyup.enter="submit"
      >
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" placeholder="请输入邮箱" size="large" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            show-password
            size="large"
          />
        </el-form-item>
        <el-button
          type="primary"
          size="large"
          class="submit-btn"
          :loading="loading"
          @click="submit"
        >
          登录
        </el-button>
      </el-form>

      <el-alert
        class="demo-tip"
        type="info"
        :closable="false"
        title="演示账号：buyer@shop.local / shop123456（管理员：admin@shop.local）"
      />

      <div class="auth-footer">
        还没有账号？<router-link :to="{ name: 'register' }">立即注册</router-link>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.submit-btn {
  width: 100%;
  margin-top: 6px;
}
.demo-tip {
  margin-top: 20px;
  border-radius: 8px;
}
</style>
