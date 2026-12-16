<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <main class="page">
    <header>
      <p class="eyebrow">ROUTER4-2.3 · 命名视图与 meta</p>
      <h1>命名视图、插槽与 meta 合并</h1>
      <nav>
        <RouterLink to="/">首页</RouterLink>
        <RouterLink to="/layout">命名视图 /layout</RouterLink>
        <RouterLink to="/dashboard/profile">meta 合并</RouterLink>
      </nav>
    </header>
    <section class="panel">
      <p>route.meta.title：<code>{{ route.meta.title ?? '无' }}</code></p>
      <p>route.meta.requiresAuth：<code>{{ String(route.meta.requiresAuth ?? '无') }}</code></p>
      <p>matched 各记录 meta.title：<code>{{ route.matched.map((r) => r.meta.title ?? '无').join(' → ') || '无' }}</code></p>
    </section>
    <div class="layout">
      <RouterView />
      <RouterView name="sidebar" />
    </div>
  </main>
</template>

<style scoped>
.page { max-width: 720px; margin: 2rem auto; font-family: system-ui, sans-serif; line-height: 1.6; }
.eyebrow { color: #666; margin: 0; }
nav a { margin-right: 0.8rem; }
nav .router-link-active { font-weight: 700; }
.panel { background: #f6f8fa; padding: 0.75rem 1rem; border-radius: 6px; }
.layout { display: flex; gap: 1.5rem; align-items: flex-start; }
.layout > :first-child { flex: 1; }
</style>
