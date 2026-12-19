<script>
import ResultPanel from './ResultPanel.vue'

export default {
  name: 'App',
  components: { ResultPanel },
  data() {
    return {
      lines: []
    }
  },
  methods: {
    append() {
      const start = this.lines.length
      this.lines = this.lines.concat(Array.from({ length: 12 }, (_, i) => '日志第 ' + (start + i + 1) + ' 行'))
    },
    clear() {
      this.lines = []
    }
  }
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-5.3 · updated</p>
      <h1>updated 与避免更新循环</h1>
      <p class="hint">updated 在组件重新渲染后触发；在这里修改响应式状态要格外小心，否则会再次触发更新。</p>
      <div class="row">
        <button @click="append">追加多行</button>
        <button @click="clear">清空</button>
      </div>
      <ResultPanel :result="lines.join('\n')" />
    </section>
  </main>
</template>
