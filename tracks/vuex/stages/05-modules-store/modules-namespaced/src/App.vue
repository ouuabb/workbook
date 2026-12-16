<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUEX-5.1 · modules 与 namespaced</p>
      <h1>modules 与 namespaced</h1>
    </header>
    <section class="panel">
      <p>根 getter totalItems：{{ totalItems }}</p>
      <p>cart 模块 getter count：{{ cartCount }}</p>
      <p>cart 模块 state.items：{{ items }}</p>
      <button @click="add('商品-' + (cartCount + 1))">调用 cart/addItem</button>
    </section>
  </main>
</template>

<script>
import { mapState, mapGetters, mapActions } from 'vuex'

export default {
  name: 'App',
  computed: {
    ...mapState('cart', ['items']),
    ...mapGetters(['totalItems']),
    ...mapGetters('cart', { cartCount: 'count' }),
  },
  methods: {
    ...mapActions('cart', { add: 'addItem' }),
  },
}
</script>

<style scoped>
.page { max-width: 640px; margin: 2rem auto; font-family: system-ui, sans-serif; line-height: 1.6; }
.eyebrow { color: #666; margin: 0; }
.panel { background: #f6f8fa; padding: 0.75rem 1rem; border-radius: 6px; }
button { margin-right: 0.5rem; }
</style>
