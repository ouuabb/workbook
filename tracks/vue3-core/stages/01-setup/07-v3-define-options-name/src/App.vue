<script setup>
import BaseButton from './ButtonBase.vue'
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-1.2.3 · defineOptions</p>
      <h1>组件名与 defineOptions</h1>
      <p class="hint">
        组件名默认来自文件名；用 <code>defineOptions</code> 声明 <code>name</code> 后，Vue DevTools 里应显示 <code>BaseButton</code>。
      </p>
      <BaseButton>点我</BaseButton>
    </section>
  </main>
</template>
