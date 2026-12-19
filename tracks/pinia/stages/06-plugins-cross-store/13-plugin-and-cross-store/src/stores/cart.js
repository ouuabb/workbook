import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

// 购物车 store 已经写好；结算逻辑在 checkout store 的 TODO 中
export const useCartStore = defineStore('cart', () => {
  const items = ref([])
  const itemCount = computed(() => items.value.length)

  function addItem() {
    items.value.push({ id: items.value.length + 1 })
  }

  function clear() {
    items.value = []
  }

  return { items, itemCount, addItem, clear }
})
