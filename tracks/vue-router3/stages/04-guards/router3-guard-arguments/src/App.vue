<template>
  <main class="page">
    <header>
      <p class="eyebrow">ROUTER3-4.2 · 守卫参数 to/from/next 全解</p>
      <h1>守卫参数 to/from/next 全解</h1>
      <nav>
        <router-link to="/">首页</router-link>
        <router-link to="/private?allow=1">允许进入</router-link>
        <router-link to="/private?allow=0">拒绝并重定向</router-link>
        <router-link to="/private">无参数访问</router-link>
      </nav>
    </header>
    <section class="panel">
      <p>当前路径：<code>{{ $route.fullPath }}</code></p>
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
