<script setup>
import InfoPanel from './components/InfoPanel.vue'
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-7.1.5 · 默认值与必填</p>
      <h1>哪些 props 必须有，哪些可以省</h1>
      <p class="hint">
        必填项缺失会得到开发警告；对象和数组的默认值要写成工厂函数，避免实例之间共享。
      </p>
      <InfoPanel title="完整传参" tone="accent" :rows="['第一行', '第二行']" dense />
      <InfoPanel tone="accent" :rows="['漏传 title 的实例']" />
      <InfoPanel title="使用默认值" />
      <p class="small">重点看第二个实例的控制台警告，以及第三个实例的默认值。</p>
    </section>
  </main>
</template>
