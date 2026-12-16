<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <main class="page">
    <header>
      <p class="eyebrow">ROUTER4-2.1 · 动态与嵌套路由</p>
      <h1>动态路由与嵌套路由</h1>
      <nav>
        <RouterLink to="/">首页</RouterLink>
        <RouterLink to="/users/1">用户 1</RouterLink>
        <RouterLink to="/users/1/posts">用户 1 帖子</RouterLink>
        <RouterLink to="/users/2/posts">用户 2 帖子</RouterLink>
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
nav a { margin-right: 0.8rem; }
nav .router-link-active { font-weight: 700; }
.panel { background: #f6f8fa; padding: 0.75rem 1rem; border-radius: 6px; }
.nested { border-left: 3px solid #999; padding-left: 1rem; margin-top: 0.75rem; }
.hint { color: #777; }
</style>
