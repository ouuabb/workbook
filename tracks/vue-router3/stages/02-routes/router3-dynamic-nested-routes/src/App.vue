<template>
  <main class="page">
    <header>
      <p class="eyebrow">ROUTER3-2.1 · 动态路由与嵌套路由</p>
      <h1>动态路由与嵌套路由</h1>
      <nav>
        <router-link to="/">首页</router-link>
        <router-link to="/users/1">用户 1</router-link>
        <router-link to="/users/2">用户 2</router-link>
        <router-link to="/users/1/posts">用户 1 帖子</router-link>
      </nav>
    </header>
    <section class="panel">
      <p>当前路径：<code>{{ $route.fullPath }}</code></p>
      <p>当前 name：<code>{{ $route.name || '未匹配' }}</code></p>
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
