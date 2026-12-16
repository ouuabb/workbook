<script setup>
import NormalCounter from './NormalCounter.vue'
import ScriptCounter from './ScriptCounter.vue'
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-1.2.2 · 两种 setup 写法</p>
      <h1>script setup 与 setup 的区别</h1>
      <p class="hint">
        两个组件的能力完全一样，只是暴露给模板的方式不同。
      </p>
    </section>
    <NormalCounter />
    <ScriptCounter />
  </main>
</template>
