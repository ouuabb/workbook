import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

// TODO（PINIA-2.2）：补全 Setup Store 并观察边界
// 1. 用 ref(0) 定义 count
// 2. 用 computed(() => count.value * 2) 定义 double
// 3. 定义普通字符串常量 const label = 'setup-boundary'（不是 ref，观察它不在 $state 中）
// 4. 定义 increment 与 resetCount（手动把 count 设回 0，Setup Store 没有内置 $reset）
// 5. 返回 { count, double, label, increment, resetCount }
export const useBoundaryStore = defineStore('boundary', () => {
  return {}
})
