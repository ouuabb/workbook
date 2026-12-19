<script setup>
import ResultPanel from './components/ResultPanel.vue'
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-8.1.3 · 作用域插槽</p>
      <h1>子组件把内部数据交给插槽</h1>
      <p class="hint">
        子组件在 <code>&lt;slot&gt;</code> 上绑定属性，父组件通过插槽作用域解构拿到这些值。
      </p>
      <ResultPanel>
        <template #meta="{ duration, size }">
          <p class="value">
            父级渲染：耗时 <strong>{{ duration }}</strong> ms，大小 <strong>{{ size }}</strong> KB
          </p>
        </template>
      </ResultPanel>
      <p class="small">先完成 ResultPanel 里的插槽，再点“重新计算”。</p>
    </section>
  </main>
</template>
