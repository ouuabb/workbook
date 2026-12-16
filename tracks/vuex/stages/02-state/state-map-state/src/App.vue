<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUEX-2.1 · state 与 mapState</p>
      <h1>state 与 mapState</h1>
    </header>
    <section class="panel">
      <p>根 state.appName：{{ appName }}</p>
      <p>模块 state.cart.items：{{ items }}</p>
      <p>mapState 对象形式派生 itemCount：{{ itemCount }}</p>
      <button @click="addItem">往购物车添加商品</button>
    </section>
  </main>
</template>

<script>
import { mapState } from 'vuex'

export default {
  name: 'App',
  computed: {
    // TODO: 用 mapState 数组形式映射根 state 的 appName
    // TODO: 用 mapState('cart', ['items']) 映射模块 state 的 items
    // TODO: 用 mapState('cart', { itemCount: (state) => state.items.length }) 映射 itemCount
  },
  methods: {
    addItem() {
      this.$store.commit('cart/ADD_ITEM', '商品-' + Date.now())
    },
  },
}
</script>

<style scoped>
.page { max-width: 640px; margin: 2rem auto; font-family: system-ui, sans-serif; line-height: 1.6; }
.eyebrow { color: #666; margin: 0; }
.panel { background: #f6f8fa; padding: 0.75rem 1rem; border-radius: 6px; }
button { margin-right: 0.5rem; }
</style>
