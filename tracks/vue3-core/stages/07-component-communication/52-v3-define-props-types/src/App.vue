<script setup>
import TypedPanel from './components/TypedPanel.vue'
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-7.1.3 · defineProps 类型声明</p>
      <h1>用 TypeScript 描述 props</h1>
      <p class="hint">
        类型声明让编辑器知道 props 的形状；默认值仍由 <code>withDefaults</code> 在运行时提供。
      </p>
      <TypedPanel title="完整传参" tone="accent" :rows="['第一行', '第二行']" />
      <TypedPanel title="只传标题" />
      <p class="small">第二个实例没有传 tone 和 rows，应看到默认值。</p>
    </section>
  </main>
</template>
