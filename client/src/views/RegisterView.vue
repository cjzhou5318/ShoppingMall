<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
import { ApiError } from '../api/client';
import { useAuthStore } from '../stores/auth';
import { useCartStore } from '../stores/cart';
import type { RegisterPayload } from '../types';

const router = useRouter();
const auth = useAuthStore();
const cart = useCartStore();

const formRef = ref<FormInstance>();
const loading = ref(false);
const form = reactive<RegisterPayload>({
  name: '',
  email: '',
  password: '',
});

const rules: FormRules = {
  name: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 2, max: 60, message: '昵称长度 2-60 个字符', trigger: 'blur' },
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '邮箱格式不正确', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 8, max: 72, message: '密码至少 8 位', trigger: 'blur' },
  ],
};

async function submit(): Promise<void> {
  const valid = await formRef.value?.validate().catch(() => false);
  if (!valid) return;

  loading.value = true;
  try {
    await auth.register(form);
    await cart.fetch();
    ElMessage.success('注册成功，欢迎加入云集优选');
    router.push({ name: 'home' });
  } catch (error) {
    ElMessage.error(error instanceof ApiError ? error.message : '注册失败');
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="auth-page">
    <el-card class="auth-card surface" shadow="never">
      <h1 class="auth-title">创建账号</h1>
      <p class="auth-subtitle">几秒钟完成注册，开启品质生活</p>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        @keyup.enter="submit"
      >
        <el-form-item label="昵称" prop="name">
          <el-input v-model="form.name" placeholder="怎么称呼你" size="large" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" placeholder="请输入邮箱" size="large" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="至少 8 位"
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
          注册并登录
        </el-button>
      </el-form>

      <div class="auth-footer">
        已有账号？<router-link :to="{ name: 'login' }">去登录</router-link>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.submit-btn {
  width: 100%;
  margin-top: 6px;
}
</style>
