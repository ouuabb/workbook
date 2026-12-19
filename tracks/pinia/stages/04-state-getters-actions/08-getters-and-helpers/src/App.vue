<script>
import { mapActions, mapState } from 'pinia'
import { useOrdersStore } from './stores/orders'

export default {
  computed: {
    // 用 Options API helper 把 getter 映射到组件
    ...mapState(useOrdersStore, ['totalAmount', 'paidAmount', 'paidOrders', 'byStatus']),
    pendingCount() {
      return (this.byStatus?.('pending') || []).length
    },
    paidCount() {
      return (this.paidOrders || []).length
    },
  },
  methods: {
    ...mapActions(useOrdersStore, ['addOrder']),
    addPending() {
      this.addOrder({ status: 'pending', amount: 10 })
    },
    addPaid() {
      this.addOrder({ status: 'paid', amount: 20 })
    },
  },
}
</script>

<template>
  <main>
    <p>PINIA-4.2 · getters 与 helpers</p>
    <h1>getters 与 Options API helpers</h1>
    <p>总额：{{ totalAmount }}，已支付：{{ paidAmount }}</p>
    <p>已支付笔数：{{ paidCount }}，待支付笔数：{{ pendingCount }}</p>
    <button @click="addPending">新增待支付订单（+10）</button>
    <button @click="addPaid">新增已支付订单（+20）</button>
  </main>
</template>
