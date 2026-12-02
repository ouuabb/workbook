import { defineStore } from 'pinia'

// 练习 Pinia 用的最小 store；学完可以自己改字段。
export const useCounterStore = defineStore('counter', {
  state: () => ({ count: 0 }),
  actions: {
    increment() {
      this.count += 1
    }
  }
})
