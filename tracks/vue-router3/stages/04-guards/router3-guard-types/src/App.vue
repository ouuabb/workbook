<script>
import { guardLog } from './guardLog'

export default {
  name: 'App',
  data() {
    return { log: guardLog }
  },
}
</script>

<template>
  <main class="page">
    <header>
      <p class="eyebrow">ROUTER3-4.1 · 三类守卫</p>
      <h1>三类守卫</h1>
      <nav>
        <router-link to="/">首页</router-link>
        <router-link to="/guarded">受保护页面</router-link>
      </nav>
    </header>
    <section class="panel">
      <p>当前路径：<code>{{ $route.fullPath }}</code></p>
      <p class="hint">守卫执行日志：</p>
      <ol>
        <li v-for="(item, index) in log" :key="index"><code>{{ item }}</code></li>
      </ol>
    </section>
    <router-view />
  </main>
</template>

<style scoped>
.page { max-width: 680px; margin: 2rem auto; font-family: system-ui, sans-serif; line-height: 1.6; }
.eyebrow { color: #666; margin: 0; }
nav a, nav button { margin-right: 0.8rem; }
nav .router-link-active { font-weight: 700; }
.panel { background: #f6f8fa; padding: 0.75rem 1rem; border-radius: 6px; }
.hint { color: #777; }
</style>
