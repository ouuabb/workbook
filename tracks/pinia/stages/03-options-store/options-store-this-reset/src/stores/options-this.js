import { defineStore } from 'pinia'

// TODO（PINIA-3.2）：补全 Options Store
// 1. state：{ count: 0 }
// 2. getters：
//    - double(state)：返回 state.count * 2
//    - quadruple()：用 this.double * 2 访问另一个 getter
// 3. actions：
//    - add(n)：this.count += n
//    - increment()：this.add(1)
//    - addTwice()：调用两次 this.increment()
export const useOptionsThisStore = defineStore('options-this', {
  state: () => ({}),
  getters: {},
  actions: {},
})
