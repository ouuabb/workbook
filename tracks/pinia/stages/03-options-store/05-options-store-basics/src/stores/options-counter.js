import { defineStore } from 'pinia'

// TODO（PINIA-3.1）：补全 Options Store 的三个区块
// 1. state：{ count: 0 }
// 2. getters：double(state) 返回 state.count * 2
// 3. actions：increment(amount = 1)，让 this.count 增加 amount
export const useOptionsCounterStore = defineStore('options-counter', {
  state: () => ({}),
  getters: {},
  actions: {},
})
