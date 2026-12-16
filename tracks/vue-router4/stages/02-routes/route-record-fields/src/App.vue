<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <main class="page">
    <header>
      <p class="eyebrow">ROUTER4-2.2 · 路由记录字段</p>
      <h1>路由记录字段全解</h1>
      <nav>
        <RouterLink to="/">首页</RouterLink>
        <RouterLink to="/old">旧地址 /old</RouterLink>
        <RouterLink to="/go">跳转 /go</RouterLink>
        <RouterLink to="/user/7">用户 7</RouterLink>
      </nav>
    </header>
    <section class="panel">
      <p>当前路径：<code>{{ route.fullPath }}</code></p>
      <p>name：<code>{{ route.name ?? '未匹配' }}</code></p>
      <p>params.id：<code>{{ route.params.id ?? '无' }}</code></p>
    </section>
    <RouterView />
  </main>
</template>

<style scoped>
.page { max-width: 680px; margin: 2rem auto; font-family: system-ui, sans-serif; line-height: 1.6; }
.eyebrow { color: #666; margin: 0; }
nav a { margin-right: 0.8rem; }
nav .router-link-active { font-weight: 700; }
.panel { background: #f6f8fa; padding: 0.75rem 1rem; border-radius: 6px; }
</style>
