<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUEX-4.1 · mutations 与 actions</p>
      <h1>mutations 与 actions</h1>
    </header>
    <section class="panel">
      <p>count：{{ count }}</p>
      <p>异步状态：{{ status }}</p>
      <button @click="increment(1)">同步 +1（mapMutations）</button>
      <button @click="runAsync">异步 +2（mapActions）</button>
    </section>
  </main>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex'

export default {
  name: 'App',
  data() {
    return {
      status: '空闲',
    }
  },
  computed: {
    ...mapState(['count']),
  },
  methods: {
    ...mapMutations(['increment']),
    ...mapActions(['incrementAsync']),
    async runAsync() {
      this.status = '等待中…'
      await this.incrementAsync(2)
      this.status = '已完成'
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
