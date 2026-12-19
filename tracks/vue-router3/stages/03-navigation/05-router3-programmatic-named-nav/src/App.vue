<script>
export default {
  name: 'App',
  methods: {
    openDetail() {
      // TODO: 使用 this.$router.push 跳到命名路由 collection-detail，
      // params 传 collectionId: 'c1'，query 传 tab: 'info'。
    },
    replaceDetail() {
      // TODO: 使用 this.$router.replace 跳到命名路由 collection-detail，
      // params 传 collectionId: 'c2'。
    },
  },
}
</script>

<template>
  <main class="page">
    <header>
      <p class="eyebrow">ROUTER3-3.1 · 编程式导航与命名路由</p>
      <h1>编程式导航与命名路由</h1>
      <nav>
        <router-link to="/">首页</router-link>
        <button type="button" @click="openDetail">用 push 打开 c1</button>
        <button type="button" @click="replaceDetail">用 replace 打开 c2</button>
      </nav>
    </header>
    <section class="panel">
      <p>当前路径：<code>{{ $route.fullPath }}</code></p>
      <p class="hint">打开详情后可用浏览器后退观察 push 与 replace 的差异。</p>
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
