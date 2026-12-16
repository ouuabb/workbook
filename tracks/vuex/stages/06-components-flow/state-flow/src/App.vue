<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUEX-6.2 · 完整状态流</p>
      <h1>项目状态流</h1>
    </header>
    <section class="panel">
      <p>状态流：组件 dispatch → action commit → mutation → state → getter → 视图</p>
      <p>请求总数（getter total）：{{ total }}</p>
      <button @click="add">新增请求（dispatch createRequest）</button>
      <ul>
        <li v-for="item in list" :key="item.id">
          {{ item.method }} {{ item.url }} - {{ formatTime(item.createdAt) }}
        </li>
      </ul>
    </section>
  </main>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import { formatTime } from './utils/format'

export default {
  name: 'App',
  computed: {
    ...mapGetters('requests', ['total']),
    ...mapGetters('requests', { list: 'all' }),
  },
  methods: {
    ...mapActions('requests', { create: 'createRequest' }),
    formatTime,
    add() {
      this.create({ method: 'GET', url: 'https://example.com/api/' + (this.total + 1) })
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
