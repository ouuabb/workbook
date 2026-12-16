<script setup>
import { useRoute } from 'vue-router'
import { loggedIn } from './router'

const route = useRoute()
</script>

<template>
  <main class="page">
    <header>
      <p class="eyebrow">ROUTER4-4.2 · 守卫参数</p>
      <h1>守卫参数 to/from/next 全解</h1>
      <p>
        登录状态：<strong>{{ loggedIn ? '已登录' : '未登录' }}</strong>
        <button @click="loggedIn = !loggedIn">切换登录状态</button>
      </p>
      <nav>
        <RouterLink to="/">首页</RouterLink>
        <RouterLink to="/secret">机密页 /secret</RouterLink>
        <RouterLink to="/login">登录页</RouterLink>
      </nav>
    </header>
    <section class="panel">
      <p>当前路径：<code>{{ route.fullPath }}</code></p>
      <p>当前 name：<code>{{ route.name ?? '未匹配' }}</code></p>
    </section>
    <RouterView />
  </main>
</template>

<style scoped>
.page { max-width: 680px; margin: 2rem auto; font-family: system-ui, sans-serif; line-height: 1.6; }
.eyebrow { color: #666; margin: 0; }
nav a { margin-right: 1rem; }
nav .router-link-active { font-weight: 700; }
button { margin-left: 0.5rem; }
.panel { background: #f6f8fa; padding: 0.75rem 1rem; border-radius: 6px; }
.hint { color: #777; }
</style>
