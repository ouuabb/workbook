<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUEX-3.2 · modules 与动态模块</p>
      <h1>modules、namespaced 与动态模块</h1>
    </header>
    <section class="panel">
      <p>根 state.message：{{ $store.state.message }}</p>
      <p>counter 模块是否已注册：{{ isRegistered ? '是' : '否' }}</p>
      <p>counter.count：{{ count }}</p>
      <p>counter/double：{{ double }}</p>
      <button @click="register">registerModule('counter')</button>
      <button @click="unregister">unregisterModule('counter')</button>
      <button :disabled="!isRegistered" @click="increment(1)">counter/increment +1</button>
    </section>
  </main>
</template>

<script>
import counterModule from './store/modules/counter'

export default {
  name: 'App',
  computed: {
    isRegistered() {
      return Boolean(this.$store.state.counter)
    },
    count() {
      return this.$store.state.counter ? this.$store.state.counter.count : '未注册'
    },
    double() {
      return this.$store.state.counter ? this.$store.getters['counter/double'] : '未注册'
    },
  },
  methods: {
    register() {
      // TODO: 使用 this.$store.registerModule('counter', counterModule) 动态注册模块
    },
    unregister() {
      // TODO: 使用 this.$store.unregisterModule('counter') 移除动态模块
    },
    increment(payload) {
      this.$store.commit('counter/increment', payload)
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
