<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <main class="page">
    <header>
      <p class="eyebrow">ROUTER4-5.1 · meta 与 404</p>
      <h1>meta、scrollBehavior 与 404</h1>
      <nav>
        <RouterLink to="/">首页</RouterLink>
        <RouterLink to="/guide">指南</RouterLink>
        <RouterLink to="/nope/123">不存在的地址</RouterLink>
      </nav>
    </header>
    <section class="panel">
      <p>当前路径：<code>{{ route.fullPath }}</code></p>
      <p>当前 name：<code>{{ route.name ?? '未匹配' }}</code></p>
      <p>meta.title：<code>{{ route.meta.title ?? '无' }}</code></p>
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
