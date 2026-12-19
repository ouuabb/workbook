<template>
  <main class="page">
    <header>
      <p class="eyebrow">ROUTER3-6.2 · scrollBehavior 细节与 keep-alive/过渡下的滚动问题</p>
      <h1>scrollBehavior 细节与 keep-alive/过渡下的滚动问题</h1>
      <nav>
        <router-link to="/">首页</router-link>
        <router-link to="/long">长页面</router-link>
        <router-link :to="{ path: '/', hash: '#part-2' }">首页锚点 #part-2</router-link>
      </nav>
    </header>
    <section class="panel">
      <p>当前路径：<code>{{ $route.fullPath }}</code></p>
      <p class="hint">页面故意留有较高内容，方便滚动测试。</p>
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
