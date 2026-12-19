<script>
import { request } from './mockApi.js'

export default {
  name: 'App',
  data() {
    return {
      loading: false,
      result: '暂无结果',
      seq: 0
    }
  },
  beforeDestroy() {
    // TODO：如果 this.controller 仍存在，调用 this.controller.abort() 取消未完成的请求。
  },
  methods: {
    async run(label, delay) {
      // TODO：
      // 1. 若 this.controller 已存在，先调用 abort() 取消上一次请求；
      // 2. 创建新的 AbortController 存到 this.controller，用 const seq = ++this.seq 记录本次序号；
      // 3. await request(label, delay, controller.signal)；
      // 4. 只有 seq === this.seq 时才更新 result / loading；
      // 5. 捕获 AbortError 时忽略，最终在最新请求结束时关闭 loading。
      void label
      void delay
    }
  }
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-5.5 · 请求竞态</p>
      <h1>取消请求与竞态处理</h1>
      <p class="hint">连续点击两个按钮，后发起的快请求不应被先发起的慢请求覆盖。</p>
      <div class="row">
        <button @click="run('慢请求', 1200)">慢请求（1200ms）</button>
        <button @click="run('快请求', 300)">快请求（300ms）</button>
      </div>
      <p class="value">{{ loading ? '加载中…' : result }}</p>
    </section>
  </main>
</template>
