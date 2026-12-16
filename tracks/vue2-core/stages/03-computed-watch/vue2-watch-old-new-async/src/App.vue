<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUE2-3.10 · 新旧值、异步与批处理</p>
      <h1>watch 的新旧值、异步与批处理</h1>
    </header>
    <section class="panel">
      <p><input v-model.number="timeout" type="number" min="0" /></p>
      <p>preview：{{ preview }}</p>
      <p id="preview-text">{{ preview }}</p>
      <p>回调内读到的 DOM：{{ domInWatch || '（暂无）' }} · $nextTick 后读到的 DOM：{{ domAfterTick || '（暂无）' }}</p>
      <p>回调共 {{ changes.length }} 条：{{ changes.join(' | ') || '（暂无）' }}</p>
      <button @click="applyPreset">应用预设（同轮赋两次值）（TODO 2）</button>
    </section>
  </main>
</template>

<script>
export default {
  name: 'App',
  data() {
    return {
      timeout: 30000,
      preview: 30000,
      changes: [],
      domInWatch: '',
      domAfterTick: ''
    }
  },
  watch: {
    timeout(next, previous) {
      // TODO 1：同步 preview、记录新旧值、读取 DOM 并用 $nextTick 再读一次
    }
  },
  methods: {
    applyPreset() {
      // TODO 2：同一轮连续赋值 25000 与 26000
    }
  }
}
</script>
