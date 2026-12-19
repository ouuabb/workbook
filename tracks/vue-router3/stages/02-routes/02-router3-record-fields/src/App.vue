<template>
  <main class="page">
    <header>
      <p class="eyebrow">ROUTER3-1.2 · Vue Router 3 路由记录字段全解</p>
      <h1>Vue Router 3 路由记录字段全解</h1>
      <nav>
        <router-link to="/">首页</router-link>
        <router-link to="/profile/7">资料 7</router-link>
        <router-link to="/legacy">别名 /legacy</router-link>
        <router-link to="/old">重定向 /old</router-link>
      </nav>
    </header>
    <section class="panel">
      <p>当前路径：<code>{{ $route.fullPath }}</code></p>
      <p>$route.meta.title：<code>{{ $route.meta.title || '（未设置）' }}</code></p>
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
