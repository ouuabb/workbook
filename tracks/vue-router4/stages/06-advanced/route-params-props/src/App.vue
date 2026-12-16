<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <main class="page">
    <header>
      <p class="eyebrow">ROUTER4-6.1 · 路由传参</p>
      <h1>路由传参：params、query、props</h1>
      <nav>
        <RouterLink to="/">首页</RouterLink>
        <RouterLink to="/items/1">条目 1</RouterLink>
        <RouterLink to="/items/2">条目 2</RouterLink>
        <RouterLink to="/items/1?tab=detail">条目 1 + query</RouterLink>
      </nav>
    </header>
    <section class="panel">
      <p>当前路径：<code>{{ route.fullPath }}</code></p>
      <p>route.params：<code>{{ JSON.stringify(route.params) }}</code></p>
      <p>route.query：<code>{{ JSON.stringify(route.query) }}</code></p>
    </section>
    <RouterView />
  </main>
</template>

<style scoped>
.page { max-width: 680px; margin: 2rem auto; font-family: system-ui, sans-serif; line-height: 1.6; }
.eyebrow { color: #666; margin: 0; }
nav a { margin-right: 1rem; }
nav .router-link-active { font-weight: 700; }
.panel { background: #f6f8fa; padding: 0.75rem 1rem; border-radius: 6px; }
</style>
