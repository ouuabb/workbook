<script setup>
import { useCartStore } from './stores/cart'
import { useCheckoutStore } from './stores/checkout'

const cart = useCartStore()
const checkout = useCheckoutStore()

function checkoutNow() {
  checkout.placeOrder?.()
}
</script>

<template>
  <main>
    <p>PINIA-6.1 · Pinia 插件与跨 store</p>
    <h1>在 checkout store 中调用 cart store</h1>
    <p>购物车：{{ cart.itemCount }} 件</p>
    <p>最近订单：{{ checkout.lastOrder ? checkout.lastOrder.itemCount + ' 件' : '无' }}</p>
    <button @click="cart.addItem()">加购</button>
    <button @click="checkoutNow">结算</button>
    <p>提示：结算 action 内的跨 store 调用会同时触发插件记录的日志（可看浏览器控制台）。</p>
  </main>
</template>
