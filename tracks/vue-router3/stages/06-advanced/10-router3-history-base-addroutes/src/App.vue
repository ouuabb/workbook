<script>
import ReportsView from './views/ReportsView.vue'
import NotFoundView from './views/NotFoundView.vue'

export default {
  name: 'App',
  data() {
    return { reportsLoaded: false }
  },
  methods: {
    loadReports() {
      // TODO: 调用 this.$router.addRoutes([...]) 追加 /reports（name: 'reports', component: ReportsView）
      // 以及放在最后的 { path: '*', name: 'not-found', component: NotFoundView }，
      // 然后设置 this.reportsLoaded = true。
    },
  },
}
</script>

<template>
  <main class="page">
    <header>
      <p class="eyebrow">ROUTER3-5.2 · history 模式部署、base、404、addRoutes 与动态路由</p>
      <h1>history 模式部署、base、404、addRoutes 与动态路由</h1>
      <nav>
        <router-link to="/">首页</router-link>
        <router-link v-if="reportsLoaded" to="/reports">报表</router-link>
        <button type="button" @click="loadReports">加载报表路由</button>
      </nav>
    </header>
    <section class="panel">
      <p>当前路径：<code>{{ $route.fullPath }}</code></p>
      <p>报表路由已加载：<code>{{ reportsLoaded }}</code></p>
      <p class="hint">history 模式部署到服务器时还需要把所有未知路径回退到 index.html。</p>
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
