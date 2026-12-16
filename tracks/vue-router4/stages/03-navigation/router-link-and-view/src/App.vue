<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <main class="page">
    <header>
      <p class="eyebrow">ROUTER4-3.2 · RouterLink 与 RouterView</p>
      <h1>RouterLink 与 RouterView 组件 API</h1>
      <nav>
        <RouterLink to="/">首页</RouterLink>
        <RouterLink to="/about">关于</RouterLink>
      </nav>
      <p class="custom">
        <RouterLink to="/about" custom v-slot="{ href, navigate, isActive }">
          <!-- TODO: 把下面占位 span 换成真正的 <a>，使用 href 与 navigate，并显示 isActive 状态 -->
          <span>自定义链接（TODO）</span>
        </RouterLink>
      </p>
    </header>
    <section class="panel">
      <p>当前路径：<code>{{ route.fullPath }}</code></p>
      <p>当前 name：<code>{{ route.name ?? '未匹配' }}</code></p>
    </section>
    <!-- TODO: 改成 RouterView 的 v-slot 写法，通过 <component :is="Component" /> 渲染 -->
    <RouterView />
  </main>
</template>

<style scoped>
.page { max-width: 680px; margin: 2rem auto; font-family: system-ui, sans-serif; line-height: 1.6; }
.eyebrow { color: #666; margin: 0; }
nav a { margin-right: 1rem; }
nav .router-link-active { font-weight: 700; }
.custom a { color: #0b5cad; }
.panel { background: #f6f8fa; padding: 0.75rem 1rem; border-radius: 6px; }
</style>
