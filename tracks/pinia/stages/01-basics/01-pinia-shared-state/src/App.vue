<script setup>
import CounterPanel from './components/CounterPanel.vue'
import SummaryPanel from './components/SummaryPanel.vue'
</script>

<template>
  <main class="page">
    <p class="eyebrow">PINIA-1.1 · Pinia 是什么</p>
    <h1>两个组件共享同一份 Pinia 状态</h1>
    <p>两块面板都调用 <code>useCounterStore()</code>。补齐 store 后，点击“加一”，两处会同步变化。</p>
    <div class="panels">
      <CounterPanel />
      <SummaryPanel />
    </div>
  </main>
</template>

<style scoped>
.page { max-width: 760px; margin: 2rem auto; font-family: system-ui, sans-serif; line-height: 1.6; }
.eyebrow { color: #666; margin: 0; }
.panels { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem; margin-top: 1rem; }
</style>
