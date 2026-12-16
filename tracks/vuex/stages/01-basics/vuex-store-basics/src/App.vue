<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUEX-1.1 · 核心概念</p>
      <h1>Vuex 是什么</h1>
    </header>
    <section class="panel">
      <p>count：{{ count }}</p>
      <p>double（getter）：{{ double }}</p>
      <button @click="increment(1)">同步 +1（mutation）</button>
      <button @click="incrementAsync(1)">异步 +1（action）</button>
    </section>
  </main>
</template>

<script>
import { mapState, mapGetters, mapMutations, mapActions } from 'vuex'

export default {
  name: 'App',
  computed: {
    ...mapState(['count']),
    ...mapGetters(['double']),
  },
  methods: {
    ...mapMutations(['increment']),
    ...mapActions(['incrementAsync']),
  },
}
</script>

<style scoped>
.page { max-width: 640px; margin: 2rem auto; font-family: system-ui, sans-serif; line-height: 1.6; }
.eyebrow { color: #666; margin: 0; }
.panel { background: #f6f8fa; padding: 0.75rem 1rem; border-radius: 6px; }
button { margin-right: 0.5rem; }
</style>
