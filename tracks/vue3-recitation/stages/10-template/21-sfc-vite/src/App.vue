<script setup>
import Badge from './Badge.vue'

const message = '单文件组件练习'
const envNote = import.meta.env.VITE_DEMO_NOTE
const hiddenEnv = import.meta.env.HIDDEN_DEMO
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3R-10.2 · 单文件组件与 Vite</p>
      <h1 class="title">{{ message }}</h1>
      <p class="value global-mark">这段文字由 :global() 定义样式</p>
      <Badge label="具名 Badge">
        <span class="slot-text">插槽里的文字</span>
      </Badge>
      <div class="child-box">
        <Badge label="穿透 Badge">
          <span class="slot-text">另一个插槽文字</span>
        </Badge>
      </div>
      <p class="value">插件注入的 $appName：<strong>{{ $appName }}</strong></p>
      <p class="value">VITE_DEMO_NOTE：<strong>{{ envNote ?? 'undefined' }}</strong></p>
      <p class="value">HIDDEN_DEMO：<strong>{{ hiddenEnv ?? 'undefined' }}</strong></p>
    </section>
  </main>
</template>

<style scoped>
/* TODO 3：写 .title 样式（字号 26px、颜色 #111827），用 .child-box :deep(.badge)
   穿透给子组件内部 .badge 加 1px solid #dc2626 边框，用 :global(.global-mark)
   给全局文字背景设为 #fef3c7 */
</style>
