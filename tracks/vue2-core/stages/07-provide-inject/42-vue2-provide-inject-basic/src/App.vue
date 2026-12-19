<script>
import ChildLayout from './ChildLayout.vue'

export default {
  name: 'App',
  components: { ChildLayout },
  provide() {
    return {
      appMeta: {
        name: 'Vue2 Console',
        version: '2.0.0'
      }
    }
  }
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-7.1 · provide / inject</p>
      <h1>provide / inject 跨层注入</h1>
      <p class="hint">App 提供 appMeta，中间布局组件不转交 props，孙组件直接 inject。</p>
      <ChildLayout />
    </section>
  </main>
</template>
