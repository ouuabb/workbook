<script setup>
import { ref } from 'vue'
import SizeProbe from './components/SizeProbe.vue'

const size = ref('sm')
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-7.3.4 · $attrs 与响应式</p>
      <h1>attrs 变化时的两种读取结果</h1>
      <p class="hint">
        模板重渲染时能读到新的 attrs；但把它放进 computed，并不会自动建立响应式依赖。
      </p>
      <SizeProbe :size="size" />
      <div class="row">
        <button type="button" @click="size = size === 'sm' ? 'lg' : 'sm'">切换 size（当前：{{ size }}）</button>
      </div>
      <p class="small">先完成任务 1 观察差异，再完成任务 3 看 computed 恢复响应。</p>
    </section>
  </main>
</template>
