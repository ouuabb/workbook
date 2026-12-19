import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

// TODO（PINIA-2.1）：补全 Setup Store
// 1. 用 ref(0) 定义 state：count
// 2. 用 computed(() => count.value * 2) 定义 getter：double
// 3. 定义 action：increment（count + 1）、decrement（count - 1）、reset（count 回到 0）
// 4. 返回 { count, double, increment, decrement, reset }
export const useCounterStore = defineStore('counter', () => {
  return {}
})
