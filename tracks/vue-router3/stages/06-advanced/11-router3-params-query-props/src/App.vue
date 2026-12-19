<template>
  <main class="page">
    <header>
      <p class="eyebrow">ROUTER3-6.1 · 传参 params、query 与 props</p>
      <h1>传参 params、query 与 props</h1>
      <nav>
        <router-link to="/">首页</router-link>
        <router-link to="/collections/c1/requests/r2?from=list">请求详情 c1 / r2</router-link>
        <router-link to="/collections/c9/requests/r8?from=mail">请求详情 c9 / r8</router-link>
      </nav>
    </header>
    <section class="panel">
      <p>当前路径：<code>{{ $route.fullPath }}</code></p>
      <p>query.from 原始值：<code>{{ typeof $route.query.from === 'undefined' ? '（无）' : $route.query.from }}</code></p>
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
