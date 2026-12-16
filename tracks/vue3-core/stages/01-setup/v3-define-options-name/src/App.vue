<script setup>
import BaseButton from './BaseButton.vue'
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-1.2.3 · defineOptions</p>
      <h1>组件名与 defineOptions</h1>
      <p class="hint">
        父组件传下来的 <code>title</code> 和 <code>aria-label</code> 应该出现在按钮上。
      </p>
      <BaseButton title="透传标题" aria-label="透传按钮">点我</BaseButton>
    </section>
  </main>
</template>
