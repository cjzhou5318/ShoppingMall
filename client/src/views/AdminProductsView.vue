<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import {
  ElMessage,
  ElMessageBox,
  type FormInstance,
  type FormRules,
} from 'element-plus';
import { ApiError } from '../api/client';
import { adminProductsApi } from '../api';
import type { AdminProductInput, Product } from '../types';

const rows = ref<Product[]>([]);
const categories = ref<string[]>([]);
const loading = ref(false);
const keyword = ref('');
const categoryFilter = ref('');
const page = ref(1);
const pageSize = 10;
const total = ref(0);

const dialogVisible = ref(false);
const dialogTitle = ref('新增商品');
const editingId = ref<number | null>(null);
const saving = ref(false);
const formRef = ref<FormInstance>();
const form = reactive<AdminProductInput>({
  name: '',
  category: '',
  price: 0,
  stock: 0,
  description: '',
  imageUrl: '',
  isActive: true,
});

const rules: FormRules = {
  name: [
    { required: true, message: '请输入商品名称', trigger: 'blur' },
    { max: 160, message: '名称不能超过 160 个字符', trigger: 'blur' },
  ],
  category: [{ required: true, message: '请输入分类', trigger: 'blur' }],
  price: [
    { required: true, message: '请输入价格', trigger: 'blur' },
    { type: 'number', min: 0.01, message: '价格必须大于 0', trigger: 'blur' },
  ],
  stock: [
    { required: true, message: '请输入库存', trigger: 'blur' },
    { type: 'number', min: 0, message: '库存不能为负数', trigger: 'blur' },
  ],
};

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

function formatDate(value: string): string {
  return new Date(value).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function showError(error: unknown, fallback: string): void {
  ElMessage.error(error instanceof ApiError ? error.message : fallback);
}

async function load(): Promise<void> {
  loading.value = true;
  try {
    const result = await adminProductsApi.list({
      q: keyword.value || undefined,
      category: categoryFilter.value || undefined,
      page: page.value,
      limit: pageSize,
    });
    rows.value = result.data;
    total.value = result.meta.pagination.total;
    const existing = Array.from(
      new Set([...categories.value, ...result.data.map((item) => item.category)]),
    );
    categories.value = existing.sort();
  } catch (error) {
    showError(error, '商品列表加载失败');
  } finally {
    loading.value = false;
  }
}

function handleSearch(): void {
  page.value = 1;
  void load();
}

function resetFilter(): void {
  keyword.value = '';
  categoryFilter.value = '';
  page.value = 1;
  void load();
}

function openCreate(): void {
  editingId.value = null;
  dialogTitle.value = '新增商品';
  Object.assign(form, {
    name: '',
    category: '',
    price: 0,
    stock: 0,
    description: '',
    imageUrl: '',
    isActive: true,
  });
  dialogVisible.value = true;
}

function openEdit(row: Product): void {
  editingId.value = row.id;
  dialogTitle.value = '编辑商品';
  Object.assign(form, {
    name: row.name,
    category: row.category,
    price: row.price,
    stock: row.stock,
    description: row.description ?? '',
    imageUrl: row.imageUrl ?? '',
    isActive: row.isActive,
  });
  dialogVisible.value = true;
}

async function submit(): Promise<void> {
  const valid = await formRef.value?.validate().catch(() => false);
  if (!valid) return;

  saving.value = true;
  try {
    const payload: AdminProductInput = {
      ...form,
      description: form.description || null,
      imageUrl: form.imageUrl || null,
    };
    if (editingId.value !== null) {
      await adminProductsApi.update(editingId.value, payload);
      ElMessage.success('商品已更新');
    } else {
      await adminProductsApi.create(payload);
      ElMessage.success('商品已创建');
    }
    dialogVisible.value = false;
    await load();
  } catch (error) {
    showError(error, '保存失败');
  } finally {
    saving.value = false;
  }
}

async function toggleActive(row: Product): Promise<void> {
  try {
    await adminProductsApi.update(row.id, { isActive: !row.isActive });
    ElMessage.success(row.isActive ? '商品已下架' : '商品已上架');
    await load();
  } catch (error) {
    showError(error, '操作失败');
  }
}

async function remove(row: Product): Promise<void> {
  try {
    await ElMessageBox.confirm(
      `确认删除「${row.name}」？删除后不可恢复，购物车中的该商品也会移除。`,
      '删除确认',
      { type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消' },
    );
    await adminProductsApi.remove(row.id);
    ElMessage.success('商品已删除');
    await load();
  } catch (error) {
    if (error !== 'cancel') showError(error, '删除失败');
  }
}

onMounted(load);
</script>

<template>
  <div class="page-section shop-container">
    <div class="page-head">
      <div>
        <h2 class="section-title">商品管理</h2>
        <p class="muted">共 {{ total }} 个商品（含已下架）</p>
      </div>
      <el-button type="primary" @click="openCreate">+ 新增商品</el-button>
    </div>

    <div class="filter-bar surface">
      <el-input
        v-model="keyword"
        placeholder="搜索商品名称或描述"
        clearable
        class="filter-input"
        @keyup.enter="handleSearch"
      />
      <el-select
        v-model="categoryFilter"
        placeholder="全部分类"
        clearable
        class="filter-select"
      >
        <el-option v-for="item in categories" :key="item" :label="item" :value="item" />
      </el-select>
      <el-button type="primary" @click="handleSearch">查询</el-button>
      <el-button @click="resetFilter">重置</el-button>
    </div>

    <div v-loading="loading" class="surface table-card">
      <el-table :data="rows" border stripe>
        <el-table-column prop="id" label="ID" width="70" align="center" />
        <el-table-column label="商品" min-width="240">
          <template #default="{ row }">
            <div class="product-cell">
              <div class="thumb" :style="{ background: gradient(row.id) }">
                {{ row.name.slice(0, 1) }}
              </div>
              <div>
                <div class="product-name">{{ row.name }}</div>
                <div class="product-desc">{{ row.description || '暂无描述' }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="category" label="分类" width="120" />
        <el-table-column label="价格" width="110">
          <template #default="{ row }">
            <span class="price">¥{{ Number(row.price).toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="stock" label="库存" width="80" align="center" />
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.isActive ? 'success' : 'info'" effect="plain">
              {{ row.isActive ? '上架中' : '已下架' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="165">
          <template #default="{ row }">
            <span class="muted">{{ formatDate(row.createdAt) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="230" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button link :type="row.isActive ? 'warning' : 'success'" @click="toggleActive(row)">
              {{ row.isActive ? '下架' : '上架' }}
            </el-button>
            <el-button link type="danger" @click="remove(row)">删除</el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="没有符合条件的商品" />
        </template>
      </el-table>

      <div class="pagination-wrap">
        <el-pagination
          background
          layout="total, prev, pager, next"
          :total="total"
          :page-size="pageSize"
          :current-page="page"
          @current-change="(value: number) => { page = value; void load(); }"
        />
      </div>
    </div>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="560px">
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
        <el-form-item label="商品名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入商品名称" />
        </el-form-item>
        <el-form-item label="分类" prop="category">
          <el-input v-model="form.category" placeholder="如：数码电子" />
        </el-form-item>
        <div class="form-row">
          <el-form-item label="价格（元）" prop="price">
            <el-input-number v-model="form.price" :min="0.01" :precision="2" :step="10" />
          </el-form-item>
          <el-form-item label="库存" prop="stock">
            <el-input-number v-model="form.stock" :min="0" :step="1" />
          </el-form-item>
        </div>
        <el-form-item label="商品描述">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="简单介绍商品卖点" />
        </el-form-item>
        <el-form-item label="图片地址（可选）">
          <el-input v-model="form.imageUrl" placeholder="留空则使用渐变占位图" />
        </el-form-item>
        <el-form-item label="上架状态">
          <el-switch v-model="form.isActive" active-text="上架" inactive-text="下架" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.page-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}

.page-head .section-title {
  margin-bottom: 4px;
}

.page-head p {
  margin: 0;
  font-size: 13px;
}

.filter-bar {
  display: flex;
  gap: 12px;
  padding: 16px 20px;
  margin-bottom: 18px;
}

.filter-input {
  max-width: 320px;
}

.filter-select {
  width: 180px;
}

.table-card {
  padding: 12px;
}

.product-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.thumb {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  border-radius: 8px;
  color: #fff;
  font-weight: 700;
}

.product-name {
  font-weight: 600;
}

.product-desc {
  max-width: 240px;
  margin-top: 4px;
  color: var(--shop-muted);
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pagination-wrap {
  display: flex;
  justify-content: flex-end;
  padding: 16px 8px 4px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
</style>
