<script setup>
import { ref } from 'vue'
import TickerPanel from './TickerPanel.vue'

const show = ref(true)
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-9.1.2 · 调用时机</p>
      <h1>hooks 的调用时机</h1>
      <p class="hint">
        观察控制台：修复后隐藏面板时不再出现 onUnmounted 警告，并会打印清理日志。
      </p>
      <TickerPanel v-if="show" />
      <button type="button" @click="show = !show">
        {{ show ? '隐藏面板' : '显示面板' }}
      </button>
    </section>
  </main>
</template>
