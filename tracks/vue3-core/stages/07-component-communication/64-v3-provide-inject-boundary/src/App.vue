<script setup>
import ThemeProvider from './components/ThemeProvider.vue'
import ChildPanel from './components/ChildPanel.vue'
import OrphanPanel from './components/OrphanPanel.vue'
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-7.4.1 · provide/inject 边界</p>
      <h1>注入只在祖先链上生效</h1>
      <p class="hint">
        祖先提供键值，后代按同一个 key 注入；不在组件树上的兄弟组件拿不到这份提供。
      </p>
      <ThemeProvider>
        <ChildPanel />
      </ThemeProvider>
      <OrphanPanel />
    </section>
  </main>
</template>
