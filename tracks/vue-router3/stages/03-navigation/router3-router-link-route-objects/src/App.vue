<template>
  <main class="page">
    <header>
      <p class="eyebrow">ROUTER3-3.2 · RouterLink 与 $router/$route 对象</p>
      <h1>RouterLink 与 $router/$route 对象</h1>
      <nav>
        <router-link to="/">首页</router-link>
        <router-link :to="{ name: 'collection-detail', params: { collectionId: 'c1' }, query: { tab: 'info' } }">
          集合详情
        </router-link>
        <router-link v-slot="{ href, navigate, isActive }" :to="{ name: 'home' }" custom>
          <!-- TODO: 用作用域插槽渲染 <a>，绑定 href 与点击 navigate，并在 isActive 时加上 on 类名 -->
          <span class="hint">自定义链接（TODO）</span>
        </router-link>
        <button type="button" @click="$router.push('/collections/c2')">$router.push 到 c2</button>
      </nav>
    </header>
    <section class="panel">
      <p>当前路径：<code>{{ $route.fullPath }}</code></p>
      <p>params：<code>{{ JSON.stringify($route.params) }}</code></p>
      <p>query：<code>{{ JSON.stringify($route.query) }}</code></p>
      <p>matched.length：<code>{{ $route.matched.length }}</code></p>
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
