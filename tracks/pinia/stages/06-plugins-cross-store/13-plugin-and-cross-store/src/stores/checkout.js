import { defineStore } from 'pinia'
import { useCartStore } from './cart'

export const useCheckoutStore = defineStore('checkout', {
  state: () => ({ lastOrder: null }),
  actions: {
    placeOrder() {
      // TODO（PINIA-6.1）：在 action 内懒调用另一个 store
      // 1. const cart = useCartStore()
      // 2. const itemCount = cart.itemCount；为 0 时直接 return null
      // 3. this.lastOrder = { itemCount, createdAt: Date.now() } 并先保存返回值
      // 4. 调用 cart.clear() 清空购物车（不要直接改 cart.items）
      // 5. return this.lastOrder
    },
  },
})
