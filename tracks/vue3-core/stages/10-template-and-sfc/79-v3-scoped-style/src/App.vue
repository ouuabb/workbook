<script setup>
import ChildPanel from './ChildPanel.vue'
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-10.2.2 · scoped 样式</p>
      <h1>scoped 样式</h1>
      <p class="hint">
        父组件里的 <code>.tag</code> 样式目前是全局的，会污染子组件的标签。
      </p>
      <span class="tag">父组件标签</span>
      <ChildPanel />
    </section>
  </main>
</template>

<style>
/* TODO：给这个 style 加上 scoped，让 .tag 只影响父组件自己的元素 */
.tag {
  color: crimson;
}
</style>
