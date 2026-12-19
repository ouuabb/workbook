<script setup>
import { useRoute } from 'vue-router'
import { guardLog } from './router'

const route = useRoute()
</script>

<template>
  <main class="page">
    <header>
      <p class="eyebrow">ROUTER4-4.1 · 三类守卫</p>
      <h1>三类路由守卫</h1>
      <nav>
        <RouterLink to="/">首页</RouterLink>
        <RouterLink to="/about">关于</RouterLink>
      </nav>
    </header>
    <section class="panel">
      <p>当前路径：<code>{{ route.fullPath }}</code></p>
      <h2>守卫日志</h2>
      <ol>
        <li v-for="(item, index) in guardLog" :key="index">{{ item }}</li>
      </ol>
      <p v-if="guardLog.length === 0" class="hint">还没有记录：点击导航触发守卫。</p>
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
.hint { color: #777; }
</style>
