import { defineStore } from 'pinia'

export const useOrdersStore = defineStore('orders', {
  state: () => ({
    orders: [
      { id: 1, status: 'paid', amount: 100 },
      { id: 2, status: 'pending', amount: 50 },
      { id: 3, status: 'paid', amount: 80 },
    ],
  }),
  getters: {
    // TODO（PINIA-4.2）：补全四个 getter
    // 1. totalAmount：用箭头函数，求所有订单 amount 之和
    // 2. paidOrders：用普通函数和 this.orders，筛出 status === 'paid' 的订单
    // 3. paidAmount：访问 this.paidOrders，求已支付订单金额之和
    // 4. byStatus：返回函数 (status) => state.orders.filter(...)
  },
  actions: {
    // 已写好，用于观察 getter 随 state 变化
    addOrder(order) {
      this.orders.push({
        id: this.orders.length + 1,
        status: order.status,
        amount: order.amount,
      })
    },
  },
})
