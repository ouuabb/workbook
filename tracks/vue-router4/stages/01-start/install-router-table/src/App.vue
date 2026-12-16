<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <main class="page">
    <header>
      <p class="eyebrow">ROUTER4-1.1 · 路由表</p>
      <h1>安装 Vue Router 与路由表</h1>
      <nav>
        <RouterLink to="/">首页</RouterLink>
        <RouterLink to="/about">关于</RouterLink>
      </nav>
    </header>
    <section class="panel">
      <p>当前路径：<code>{{ route.fullPath }}</code></p>
      <p>匹配记录 name：<code>{{ route.name ?? '未匹配' }}</code></p>
      <p>matched.length：<code>{{ route.matched.length }}</code></p>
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
