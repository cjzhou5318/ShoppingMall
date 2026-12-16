import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { cartApi } from '../services';
import type { CartPayload, CartLine } from '../services/types';

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartLine[]>([]);
  const total = ref(0);
  const count = ref(0);
  const loading = ref(false);

  const isEmpty = computed(() => items.value.length === 0);

  function apply(payload: CartPayload): void {
    items.value = payload.data;
    total.value = payload.meta.total;
    count.value = payload.meta.count;
  }

  async function fetch(): Promise<void> {
    loading.value = true;
    try { apply(await cartApi.list()); }
    finally { loading.value = false; }
  }

  async function add(productId: number, quantity = 1): Promise<void> {
    apply(await cartApi.add(productId, quantity));
  }

  async function update(id: number, quantity: number): Promise<void> {
    apply(await cartApi.update(id, quantity));
  }

  async function remove(id: number): Promise<void> {
    apply(await cartApi.remove(id));
  }

  function clear(): void {
    items.value = [];
    total.value = 0;
    count.value = 0;
  }

  return { items, total, count, loading, isEmpty, fetch, add, update, remove, clear };
});
