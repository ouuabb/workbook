<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
const locationHash = window.location.hash || '（空）'
</script>

<template>
  <main class="page">
    <header>
      <p class="eyebrow">ROUTER4-1.2 · history 模式</p>
      <h1>createRouter 与 history 模式</h1>
      <nav>
        <RouterLink to="/">首页</RouterLink>
        <RouterLink to="/guide">指南</RouterLink>
      </nav>
    </header>
    <section class="panel">
      <p>route.fullPath：<code>{{ route.fullPath }}</code></p>
      <p>location.hash：<code>{{ locationHash }}</code></p>
    </section>
    <RouterView />
  </main>
</template>

<style scoped>
.page { max-width: 640px; margin: 2rem auto; font-family: system-ui, sans-serif; line-height: 1.6; }
.eyebrow { color: #666; margin: 0; }
nav a { margin-right: 1rem; }
nav .router-link-active { font-weight: 700; }
.panel { background: #f6f8fa; padding: 0.75rem 1rem; border-radius: 6px; }
</style>
