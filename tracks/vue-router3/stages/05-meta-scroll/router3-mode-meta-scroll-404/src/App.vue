<template>
  <main class="page">
    <header>
      <p class="eyebrow">ROUTER3-5.1 · mode、meta、scroll 与 404</p>
      <h1>mode、meta、scroll 与 404</h1>
      <nav>
        <router-link to="/">首页</router-link>
        <router-link to="/guide">指南</router-link>
        <router-link to="/missing">访问不存在地址</router-link>
      </nav>
    </header>
    <section class="panel">
      <p>当前路径：<code>{{ $route.fullPath }}</code></p>
      <p>当前 meta.title：<code>{{ $route.meta.title || '（未匹配）' }}</code></p>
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
