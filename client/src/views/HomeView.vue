<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import { ApiError } from '../api/client';
import { productsApi } from '../api';
import { useCartStore } from '../stores/cart';
import type { Product } from '../types';

const route = useRoute();
const cart = useCartStore();

const products = ref<Product[]>([]);
const categories = ref<string[]>([]);
const loading = ref(false);
const total = ref(0);
const page = ref(1);
const pageSize = 12;
const activeCategory = ref('');
const keyword = ref('');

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
    const [result, cats] = await Promise.all([
      productsApi.list({
        page: page.value,
        limit: pageSize,
        category: activeCategory.value || undefined,
        q: keyword.value || undefined,
      }),
      productsApi.categories(),
    ]);
    products.value = result.data;
    total.value = result.meta.pagination.total;
    categories.value = cats;
  } catch {
    ElMessage.error('商品加载失败，请稍后重试');
  } finally {
    loading.value = false;
  }
}

function selectCategory(category: string): void {
  activeCategory.value = category;
  page.value = 1;
  void load();
}

function onPageChange(next: number): void {
  page.value = next;
  void load();
  window.scrollTo({ top: 300, behavior: 'smooth' });
}

async function addToCart(product: Product): Promise<void> {
  try {
    await cart.add(product.id, 1);
    ElMessage.success(`已将「${product.name}」加入购物车`);
  } catch (error) {
    ElMessage.error(error instanceof ApiError ? error.message : '加入购物车失败');
  }
}

watch(
  () => route.query.q,
  (value) => {
    keyword.value = typeof value === 'string' ? value : '';
    page.value = 1;
    void load();
  },
);

onMounted(load);
</script>

<template>
  <div class="page-section shop-container">
    <section class="hero">
      <div class="hero-content">
        <span class="hero-tag">NEW SEASON · 2026</span>
        <h1>品质生活，一站优选</h1>
        <p>数码、服饰、家居、生鲜 —— 精选好物，放心下单。</p>
        <el-button type="primary" round size="large" @click="onPageChange(1)">
          开始逛逛
        </el-button>
      </div>
      <div class="hero-art">
        <div class="art-card art-card--one">精选</div>
        <div class="art-card art-card--two">优选</div>
        <div class="art-card art-card--three">好价</div>
      </div>
    </section>

    <section class="filter-bar surface">
      <div class="filter-label">分类</div>
      <el-button
        round
        :type="activeCategory === '' ? 'primary' : undefined"
        @click="selectCategory('')"
      >
        全部商品
      </el-button>
      <el-button
        v-for="category in categories"
        :key="category"
        round
        :type="activeCategory === category ? 'primary' : undefined"
        @click="selectCategory(category)"
      >
        {{ category }}
      </el-button>
      <span v-if="keyword" class="filter-keyword">搜索：{{ keyword }}</span>
    </section>

    <div v-loading="loading" class="product-grid">
      <el-card
        v-for="product in products"
        :key="product.id"
        shadow="hover"
        class="product-card"
      >
        <router-link :to="{ name: 'product-detail', params: { id: product.id } }">
          <div class="product-cover" :style="{ background: gradient(product.id) }">
            {{ product.name.slice(0, 1) }}
          </div>
        </router-link>
        <div class="product-body">
          <router-link
            class="product-name"
            :to="{ name: 'product-detail', params: { id: product.id } }"
          >
            {{ product.name }}
          </router-link>
          <p class="product-desc">{{ product.description }}</p>
          <div class="product-meta">
            <span class="price">¥{{ product.price.toFixed(2) }}</span>
            <span class="muted">库存 {{ product.stock }}</span>
          </div>
          <el-button
            type="primary"
            plain
            class="add-btn"
            @click="addToCart(product)"
          >
            加入购物车
          </el-button>
        </div>
      </el-card>

      <el-empty v-if="!loading && products.length === 0" description="没有找到相关商品" />
    </div>

    <div v-if="total > pageSize" class="pagination-wrap">
      <el-pagination
        background
        layout="prev, pager, next"
        :total="total"
        :page-size="pageSize"
        :current-page="page"
        @current-change="onPageChange"
      />
    </div>
  </div>
</template>

<style scoped>
.hero {
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 270px;
  padding: 44px 56px;
  border-radius: 20px;
  background: linear-gradient(120deg, #2b1a1a 0%, #7a231d 55%, #c23a2c 100%);
  color: #fff;
  margin-bottom: 22px;
}

.hero-tag {
  font-size: 12px;
  letter-spacing: 3px;
  opacity: 0.8;
}

.hero h1 {
  margin: 14px 0 10px;
  font-size: 38px;
  letter-spacing: 1px;
}

.hero p {
  margin: 0 0 24px;
  opacity: 0.85;
}

.hero-art {
  position: relative;
  width: 300px;
  height: 190px;
  flex-shrink: 0;
}

.art-card {
  position: absolute;
  display: grid;
  place-items: center;
  width: 130px;
  height: 130px;
  border-radius: 26px;
  font-size: 22px;
  font-weight: 800;
  color: rgba(255, 255, 255, 0.92);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.22);
  transform: rotate(-8deg);
}

.art-card--one {
  left: 10px;
  top: 20px;
  background: linear-gradient(135deg, #f857a6, #ff5858);
}

.art-card--two {
  left: 110px;
  top: 0;
  background: linear-gradient(135deg, #667eea, #764ba2);
  transform: rotate(9deg);
}

.art-card--three {
  left: 160px;
  top: 70px;
  background: linear-gradient(135deg, #11998e, #38ef7d);
  transform: rotate(-4deg);
}

.filter-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 16px 20px;
  margin-bottom: 22px;
}

.filter-label {
  font-weight: 700;
  margin-right: 4px;
}

.filter-keyword {
  margin-left: auto;
  color: var(--shop-muted);
  font-size: 13px;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
  min-height: 200px;
}

.product-card :deep(.el-card__body) {
  padding: 12px;
}

.product-body {
  padding: 10px 4px 2px;
}

.product-name {
  display: block;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.4;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.product-desc {
  height: 38px;
  margin: 8px 0 10px;
  font-size: 12px;
  line-height: 1.6;
  color: var(--shop-muted);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-meta {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  font-size: 13px;
  margin-bottom: 12px;
}

.add-btn {
  width: 100%;
}

.pagination-wrap {
  display: flex;
  justify-content: center;
  margin-top: 30px;
}

@media (max-width: 1000px) {
  .product-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .hero-art {
    display: none;
  }
}

@media (max-width: 700px) {
  .product-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .hero {
    padding: 30px 24px;
  }
  .hero h1 {
    font-size: 28px;
  }
}
</style>
