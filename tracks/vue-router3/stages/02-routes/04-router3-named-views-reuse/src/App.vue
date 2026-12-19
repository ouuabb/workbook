<template>
  <main class="page">
    <header>
      <p class="eyebrow">ROUTER3-2.2 · 命名视图、嵌套 RouterView 与组件复用</p>
      <h1>命名视图、嵌套 RouterView 与组件复用</h1>
      <nav>
        <router-link to="/">首页</router-link>
        <router-link to="/layout">三出口布局</router-link>
        <router-link to="/settings/general">设置 / 通用</router-link>
      </nav>
    </header>
    <section class="panel">
      <p>当前路径：<code>{{ $route.fullPath }}</code></p>
    </section>
    <router-view name="sidebar" />
    <router-view />
    <router-view name="footer" />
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
