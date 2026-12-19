<script>
import ResultPanel from './ResultPanel.vue'

export default {
  name: 'App',
  components: { ResultPanel },
  data() {
    const result = Array.from({ length: 20 }, (_, index) => '结果行 ' + (index + 1)).join('\n')
    return {
      result,
      lastAction: '暂无'
    }
  },
  methods: {
    refreshPanel() {
      // TODO：调用 this.$refs.panel.refresh()，并记录 lastAction。
    },
    scrollPanel() {
      // TODO：调用 this.$refs.panel.scrollToTop()，并记录 lastAction。
    }
  }
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-6.2 · ref 组件实例</p>
      <h1>ref 获取组件实例</h1>
      <p class="hint">给子组件加 ref，$refs.panel 就是子组件实例。</p>
      <div class="row">
        <button @click="refreshPanel">刷新结果</button>
        <button @click="scrollPanel">回到顶部</button>
      </div>
      <ResultPanel ref="panel" :result="result" />
      <p class="value">最后一次操作：{{ lastAction }}</p>
    </section>
  </main>
</template>
