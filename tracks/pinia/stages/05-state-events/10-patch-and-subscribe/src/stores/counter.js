import { defineStore } from 'pinia'

// 这个 store 已经写好，只专注在组件里调用 $patch 与 $subscribe
export const useCounterStore = defineStore('patch-counter', {
  state: () => ({ count: 0, step: 1 }),
})
