import { defineStore } from 'pinia'

// 这个 store 已经写好，只专注插件如何扩展它
export const useCounterStore = defineStore('persist-counter', {
  state: () => ({ count: 0 }),
  actions: {
    increment() {
      this.count += 1
    },
  },
})
