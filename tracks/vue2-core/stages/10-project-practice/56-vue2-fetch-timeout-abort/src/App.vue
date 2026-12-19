<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-10.2 · fetch、超时与 AbortController</p>
      <h1>fetch、超时与 AbortController</h1>
      <p class="hint">
        通过 <code>src/api/requestJson.js</code> 发起请求，观察成功、HTTP 404 与超时中止三种结果。
      </p>
      <div class="actions">
        <button type="button" :disabled="loading" @click="run('fast')">快速请求（成功）</button>
        <button type="button" :disabled="loading" @click="run('notFound')">404 响应</button>
        <button type="button" :disabled="loading" @click="run('slow')">慢请求（超时 300ms）</button>
      </div>
      <p class="value">状态：<strong>{{ status }}</strong></p>
      <p class="muted summary">结果：{{ summary }}</p>
    </section>
  </main>
</template>

<script>
import { requestJson } from './api/requestJson'
import { fastFetch, notFoundFetch, slowFetch } from './api/mockTransport'

export default {
  name: 'FetchTimeoutAbortExercise',
  data() {
    return {
      loading: false,
      status: '空闲',
      summary: '点击按钮发起请求',
    }
  },
  methods: {
    async run(kind) {
      const configs = {
        fast: { fetchImpl: fastFetch, timeout: 1000 },
        notFound: { fetchImpl: notFoundFetch, timeout: 1000 },
        slow: { fetchImpl: slowFetch, timeout: 300 },
      }
      const config = configs[kind]
      const startedAt = Date.now()
      this.loading = true
      this.status = '请求中…'
      this.summary = '等待结果'
      try {
        const result = await requestJson('/api/demo', {
          ...config,
          method: kind === 'fast' ? 'POST' : 'GET',
          body: kind === 'fast' ? { name: 'vue2' } : undefined,
        })
        this.status = `成功 ${result.status}（${Date.now() - startedAt} ms）`
        this.summary = JSON.stringify(result.data)
      } catch (error) {
        this.status = `失败：${error.name || 'Error'}（${Date.now() - startedAt} ms）`
        this.summary = error.message
      } finally {
        this.loading = false
      }
    },
  },
}
</script>

<style scoped>
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
}

.summary {
  word-break: break-all;
}
</style>
