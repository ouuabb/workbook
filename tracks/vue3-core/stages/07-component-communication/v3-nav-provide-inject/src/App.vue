<script setup>
import { provide, ref } from 'vue'
import Grandchild from './Grandchild.vue'

// TODO：声明 theme = ref('light')
// TODO：实现 toggleTheme()，在 light 与 dark 之间切换
// TODO：用 provide 提供 theme 与 toggleTheme
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-7.4 · provide / inject</p>
      <h1>跨层级通信：provide/inject 与事件总线</h1>
      <Grandchild />
    </section>
  </main>
</template>
