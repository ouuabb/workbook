import { defineStore } from 'pinia'

// 这个 store 已经写好，只专注组件里如何取出 state 与 getter
export const useCounterStore = defineStore('refs-counter', {
  state: () => ({ count: 0 }),
  getters: {
    double: (state) => state.count * 2,
  },
  actions: {
    increment() {
      this.count += 1
    },
  },
})
